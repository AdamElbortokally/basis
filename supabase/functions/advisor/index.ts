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
// Groq's free tier allows roughly 8,000 tokens a minute per model, and a single request (prompt plus the
// answer allowance) must fit inside that. So the prompt is kept compact: one short line per phone, and per
// area only the top phones in each price range (enough to answer budget questions). The prompts are built in
// prompt.ts, in English or, for an Arabic question, in Arabic; each has a hard size guard as the catalogue
// grows. If one model hits its limit the next one in MODELS is tried.
import { createClient } from "npm:@supabase/supabase-js@2";
import type { PhoneData } from "./_lib/types.ts";
import { type ArabicText, isArabic, type Lang, systemPrompt } from "./prompt.ts";

const DATA_URL = Deno.env.get("BASIS_DATA_URL") || "https://basis-phones.vercel.app/data/phones.json";
// The Arabic notes for the Arabic prompt, published beside phones.json (scripts/export-data.ts).
const AR_DATA_URL = DATA_URL.replace(/phones\.json$/, "phones-ar.json");
const MAX_QUESTION = 600;
const MAX_HISTORY = 6;
const MAX_HISTORY_CHARS = 1500;
// All history together, so a long conversation can't push a request past the free tier's limit.
const MAX_HISTORY_TOTAL = 3000;
const PER_CLIENT_PER_HOUR = 10;
const ALL_CLIENTS_PER_DAY = 120;
// Models are tried in order; each has its own free-tier allowance.
const MODELS = ["openai/gpt-oss-120b", "openai/gpt-oss-20b"];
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

// Both prompts are built from one fetch and kept for 10 minutes. If phones-ar.json can't be loaded, the
// Arabic prompt still works, with the phones' English notes.
let cached: { at: number; phones: PhoneData[]; ar: ArabicText; system: Partial<Record<Lang, string>> } | null = null;
async function systemPromptFor(lang: Lang): Promise<string> {
  if (!cached || Date.now() - cached.at >= 10 * 60_000) {
    const res = await fetch(DATA_URL, { headers: { accept: "application/json" } });
    if (!res.ok) throw new Error(`Could not load ${DATA_URL}: ${res.status}`);
    const phones = (await res.json()).phones as PhoneData[];
    let ar: ArabicText = {};
    try {
      const r = await fetch(AR_DATA_URL, { headers: { accept: "application/json" } });
      if (r.ok) ar = (await r.json()).phones as ArabicText;
      else console.error(`Could not load ${AR_DATA_URL}: ${r.status}`);
    } catch (e) {
      console.error(e);
    }
    cached = { at: Date.now(), phones, ar, system: {} };
  }
  const hit = cached.system[lang];
  if (hit) return hit;
  const { system, fits } = systemPrompt(cached.phones, lang, cached.ar);
  if (!fits) console.error(`The ${lang} system prompt (${system.length} characters) is over its limit.`);
  cached.system[lang] = system;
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
  // Records only exist for these limits, so nothing older than a day is kept (privacy policy: 24 hours).
  await db.from("advisor_requests").delete().lt("created_at", dayAgo);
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
  while (history.reduce((n, m) => n + m.content.length, 0) > MAX_HISTORY_TOTAL) history.shift();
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
    system = await systemPromptFor(isArabic(question) ? "ar" : "en");
  } catch (e) {
    console.error(e);
    return json({ error: "The advisor couldn't load the phone data. Please try again shortly." }, 503);
  }
  const messages = [{ role: "system", content: system }, ...history, { role: "user", content: question }];

  // Try each model in turn; a rate limit on one moves to the next.
  const retried = new Set<string>();
  for (let i = 0; i < MODELS.length; i++) {
    const model = MODELS[i];
    try {
      const res = await fetch(GROQ_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
        body: JSON.stringify({
          model,
          messages,
          temperature: 0.3,
          max_completion_tokens: 500,
          ...(model.startsWith("openai/gpt-oss") ? { reasoning_effort: "low", include_reasoning: false } : {}),
        }),
      });
      if (res.status === 429 || res.status === 503) {
        // A per-minute limit usually clears within seconds: wait once if it's short, otherwise try the next model.
        const wait = Number(res.headers.get("retry-after") ?? "0");
        if (wait > 0 && wait <= 6 && !retried.has(model)) {
          retried.add(model);
          await new Promise((r) => setTimeout(r, wait * 1000));
          i--;
        }
        continue;
      }
      if (res.status === 401 || res.status === 403) {
        console.error("Groq rejected the key — is GROQ_API_KEY correct?");
        return json({ error: "The advisor isn't configured yet." }, 503);
      }
      if (!res.ok) {
        console.error(`Groq ${model} → ${res.status}: ${(await res.text()).slice(0, 300)}`);
        continue;
      }
      const data = await res.json();
      // Belt and braces: strip any markdown emphasis the model adds anyway.
      const answer = String(data?.choices?.[0]?.message?.content ?? "").replace(/\*\*|__/g, "").replace(/^#+\s*/gm, "").trim();
      if (answer) return json({ answer });
    } catch (e) {
      console.error(model, e);
    }
  }
  return json({ error: "The advisor is busy or has used today's free allowance. Please try again later." }, 503);
});
