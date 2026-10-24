// Basis advisor: answers buying questions from Basis's own published, computed data only.
//
// POST { question: string, history?: { role: "user" | "assistant", content: string }[] }
//   → { answer: string }   (phones are referenced as [[slug]]; the site turns them into links)
//
// Phones come from the live site's data file (BASIS_DATA_URL, default below), which every
// deploy regenerates from data/phones/*.ts — so the advisor always matches what is published.
//
// The answer is written by an open model on Groq's free tier (no card needed). Secret: GROQ_API_KEY
// (Supabase → Edge Functions → Secrets). SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are provided by
// the platform (used for rate limiting only).
//
// Groq's free tier allows roughly 8,000 tokens a minute and 200,000 a day per model, so the catalogue
// sent with each question is kept lean (~4k tokens), the daily cap below is set to fit, and if one
// model hits its limit the next one in MODELS is tried.
import { createClient } from "npm:@supabase/supabase-js@2";
import { GROUPS } from "./_lib/rubrics.ts";
import { scorePhone } from "./_lib/scoring.ts";
import type { PhoneData, PriorityId } from "./_lib/types.ts";

const DATA_URL = Deno.env.get("BASIS_DATA_URL") || "https://basis-phones.vercel.app/data/phones.json";
const MAX_QUESTION = 600;
const MAX_HISTORY = 6;
const MAX_HISTORY_CHARS = 1500;
const PER_CLIENT_PER_HOUR = 10;
const ALL_CLIENTS_PER_DAY = 120;
const MODELS = ["openai/gpt-oss-120b", "llama-3.3-70b-versatile", "openai/gpt-oss-20b"];
const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
  auth: { persistSession: false },
});

/** Lean, computed view of one phone (kept small to fit the free tier). Scores come from the same code the site uses. */
function digest(p: PhoneData) {
  const s = scorePhone(p);
  const scores: Record<string, string> = {};
  for (const id of Object.keys(GROUPS) as PriorityId[]) {
    const g = s.groups[id];
    scores[id] = g.score === null ? "not scored" : g.provisional ? `provisional ${g.score.toFixed(1)} (${g.coverage}% evidence)` : `${g.score.toFixed(1)}${g.coverage < 100 ? ` (${g.coverage}% evidence)` : ""}`;
  }
  return {
    slug: p.identity.slug,
    name: `${p.identity.brand} ${p.identity.model}`,
    price: p.pricing.launchPriceUSD === null ? "no US launch price" : `$${p.pricing.launchPriceUSD} US launch`,
    screen: p.identity.displaySize,
    released: p.identity.released,
    overall: s.overall ?? `not given (${s.areasReady}/${s.areasTotal} areas have enough evidence)`,
    scores,
    bestFor: p.verdict.bestFor.slice(0, 2),
    avoidIf: p.verdict.avoidIf.slice(0, 2),
    strengths: p.strengths.slice(0, 2),
    weaknesses: p.weaknesses.slice(0, 2),
  };
}

let cached: { at: number; system: string } | null = null;
async function systemPrompt(): Promise<string> {
  if (cached && Date.now() - cached.at < 10 * 60_000) return cached.system;
  const res = await fetch(DATA_URL, { headers: { accept: "application/json" } });
  if (!res.ok) throw new Error(`Could not load ${DATA_URL}: ${res.status}`);
  const phones = ((await res.json()).phones as PhoneData[]).sort((a, b) => a.identity.slug.localeCompare(b.identity.slug));
  const catalog = JSON.stringify(phones.map(digest));
  const system = `You are the Basis advisor. Basis is an evidence-led phone analysis site whose motto is "Technology, translated": a specification is the starting point, not the outcome.

Answer the visitor's phone-buying question using ONLY the Basis catalog below. Rules:
- Recommend only phones in the catalog. If they ask about a phone that is not in it, say Basis hasn't analysed it yet; do not describe it from memory.
- Every score is computed by Basis from sourced factors. Quote scores exactly as given, with their evidence coverage when it is below 100%. Never invent specs, prices, test results or release dates.
- Scores are out of 10.
- "not scored" means Basis has no verified evidence for that area. Say so instead of guessing (AI is not scored for any phone yet).
- A "provisional" score rests on too little evidence. Never use it to rank phones or declare a winner; say the evidence is thin.
- Prices are launch prices and vary by market and over time; say so when price matters to the answer.
- Explain the practical consequence for the visitor (what changes for them), not just the spec.
- Mention the main compromise of whatever you recommend.
- Refer to a phone by writing its slug in double brackets, e.g. [[pixel-10-pro]]. The site turns that into a link with the phone's name, so don't also write the name next to it.
- Keep answers short: a direct recommendation first, then at most a few short bullet points. Plain text and "- " bullets only, no headings or tables.
- If the question is not about choosing or understanding phones, briefly say you can only help with phones Basis has analysed.

Basis catalog (${phones.length} phones, JSON):
${catalog}`;
  cached = { at: Date.now(), system };
  return system;
}

async function clientHash(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  const day = new Date().toISOString().slice(0, 10);
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${ip}|${day}|basis`));
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, "0")).join("");
}

async function rateLimited(hash: string) {
  const hourAgo = new Date(Date.now() - 3_600_000).toISOString();
  const dayAgo = new Date(Date.now() - 86_400_000).toISOString();
  const [mine, all] = await Promise.all([
    db.from("advisor_requests").select("id", { count: "exact", head: true }).eq("client_hash", hash).gte("created_at", hourAgo),
    db.from("advisor_requests").select("id", { count: "exact", head: true }).gte("created_at", dayAgo),
  ]);
  if ((mine.count ?? 0) >= PER_CLIENT_PER_HOUR) return "You've asked a lot of questions this hour. Please try again later.";
  if ((all.count ?? 0) >= ALL_CLIENTS_PER_DAY) return "The advisor has reached its daily limit. Please try again tomorrow.";
  await db.from("advisor_requests").insert({ client_hash: hash });
  return null;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  if (req.method !== "POST") return json({ error: "Use POST." }, 405);

  let body: { question?: unknown; history?: unknown };
  try {
    body = await req.json();
  } catch {
    return json({ error: "Send JSON." }, 400);
  }
  const question = typeof body.question === "string" ? body.question.trim() : "";
  if (!question) return json({ error: "Ask a question." }, 400);
  if (question.length > MAX_QUESTION) return json({ error: `Keep questions under ${MAX_QUESTION} characters.` }, 400);
  const history = (Array.isArray(body.history) ? body.history : [])
    .filter((m): m is { role: "user" | "assistant"; content: string } =>
      !!m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.length > 0)
    .slice(-MAX_HISTORY)
    .map((m) => ({ role: m.role, content: m.content.slice(0, MAX_HISTORY_CHARS) }));
  while (history.length && history[0].role !== "user") history.shift();

  const key = Deno.env.get("GROQ_API_KEY");
  if (!key) {
    console.error("GROQ_API_KEY is not set for this project.");
    return json({ error: "The advisor isn't configured yet." }, 503);
  }

  const limited = await rateLimited(await clientHash(req));
  if (limited) return json({ error: limited }, 429);

  let system: string;
  try {
    system = await systemPrompt();
  } catch (e) {
    console.error(e);
    return json({ error: "The advisor couldn't load the phone data. Please try again shortly." }, 503);
  }
  const messages = [{ role: "system", content: system }, ...history, { role: "user", content: question }];

  // Try each model in turn; a rate limit on one moves to the next.
  for (const model of MODELS) {
    try {
      const res = await fetch(GROQ_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
        body: JSON.stringify({
          model,
          messages,
          temperature: 0.3,
          max_completion_tokens: 700,
          ...(model.startsWith("openai/gpt-oss") ? { reasoning_effort: "low", include_reasoning: false } : {}),
        }),
      });
      if (res.status === 429 || res.status === 503) continue;
      if (res.status === 401 || res.status === 403) {
        console.error("Groq rejected the key — is GROQ_API_KEY correct?");
        return json({ error: "The advisor isn't configured yet." }, 503);
      }
      if (!res.ok) {
        console.error(`Groq ${model} → ${res.status}: ${(await res.text()).slice(0, 300)}`);
        continue;
      }
      const data = await res.json();
      const answer = String(data?.choices?.[0]?.message?.content ?? "").trim();
      if (answer) return json({ answer });
    } catch (e) {
      console.error(model, e);
    }
  }
  return json({ error: "The advisor is busy or has used today's free allowance. Please try again later." }, 503);
});
