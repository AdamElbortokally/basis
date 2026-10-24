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
// sent with each question is one compact line per phone (~2k tokens), the daily cap below is set to fit, and if one
// model hits its limit the next one in MODELS is tried.
import { createClient } from "npm:@supabase/supabase-js@2";
import { scorePhone } from "./_lib/scoring.ts";
import type { PhoneData, PriorityId } from "./_lib/types.ts";

const DATA_URL = Deno.env.get("BASIS_DATA_URL") || "https://basis-phones.vercel.app/data/phones.json";
const MAX_QUESTION = 600;
const MAX_HISTORY = 6;
const MAX_HISTORY_CHARS = 1500;
const PER_CLIENT_PER_HOUR = 10;
const ALL_CLIENTS_PER_DAY = 120;
// Models are tried in order; each has its own free-tier allowance.
const MODELS = ["openai/gpt-oss-120b", "openai/gpt-oss-20b", "llama-3.1-8b-instant"];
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

const AREAS: PriorityId[] = ["photography", "video", "gaming", "battery", "productivity", "travel", "value"];
const cut = (a: string[]) => a.slice(0, 2).map((x) => (x.length > 90 ? `${x.slice(0, 87)}…` : x)).join("; ");

const priceOf = (p: PhoneData) =>
  p.pricing.launchPriceUSD === null
    ? "no price"
    : p.pricing.converted
      ? `about $${Math.round(p.pricing.launchPriceUSD)} (converted from ${p.pricing.converted.currency})`
      : `$${Math.round(p.pricing.launchPriceUSD)}`;

/** One compact line per phone (kept small to fit the free tier). */
function digest(p: PhoneData) {
  const s = scorePhone(p);
  const name = p.identity.model.startsWith(p.identity.brand) ? p.identity.model : `${p.identity.brand} ${p.identity.model}`;
  return `[[${p.identity.slug}]] ${name} | ${priceOf(p)} | ${parseFloat(p.identity.displaySize)}in | overall ${s.overall ?? "n/a"} | best for: ${cut(p.verdict.bestFor)} | weaknesses: ${cut(p.weaknesses)}`;
}

/**
 * Rankings are worked out here, not by the model: per area, only solid (non-provisional) scores,
 * best first. Scores come from the same code the site uses.
 */
function rankings(phones: PhoneData[]) {
  const scored = phones.map((p) => ({ p, s: scorePhone(p) }));
  return AREAS.map((id) => {
    const rows = scored
      .filter(({ s }) => s.groups[id].confident !== null)
      .sort((a, b) => (b.s.groups[id].confident as number) - (a.s.groups[id].confident as number));
    const missing = scored.length - rows.length;
    return `${id}: ${rows.map(({ p, s }) => `[[${p.identity.slug}]] ${(s.groups[id].confident as number).toFixed(1)} (${priceOf(p)})`).join(", ")}${
      missing ? ` — ${missing} other phone${missing === 1 ? " has" : "s have"} too little evidence to rank` : ""
    }`;
  }).join("\n");
}

let cached: { at: number; system: string } | null = null;
async function systemPrompt(): Promise<string> {
  if (cached && Date.now() - cached.at < 10 * 60_000) return cached.system;
  const res = await fetch(DATA_URL, { headers: { accept: "application/json" } });
  if (!res.ok) throw new Error(`Could not load ${DATA_URL}: ${res.status}`);
  const phones = ((await res.json()).phones as PhoneData[]).sort((a, b) => a.identity.slug.localeCompare(b.identity.slug));
  const catalog = phones.map(digest).join("\n");
  const system = `You are the Basis phone advisor. Answer ONLY from the catalog and rankings below.

Rules:
- Recommend only phones in the catalog. Never describe phones from memory.
- Use only facts written below. Never add specs, test results, prices or features that are not written there.
- To pick the best phone for an area, read that area's ranking from the start and take the first phone that fits the question (e.g. price at or under the budget). A phone missing from a ranking has too little evidence in that area: never recommend it for that area. If nothing in the ranking fits, say so and name the closest option from the ranking.
- Scores are out of 10 and are measured against the best phones on the market, so a cheaper phone scoring low is normal; still recommend the best one that fits.
- "no price" means Basis has no official launch price for it, so it can't be checked against a dollar budget. Prices are launch prices in US dollars; "about $X (converted from GBP)" means an official non-US launch price converted to dollars (it includes local taxes, so it reads a little high). Local shop prices differ.
- Refer to a phone only by copying its [[link]] exactly, e.g. [[pixel-10-pro]]. The link shows the phone's name, so never write the name as well, and never write the word "link".
- If asked about a phone that isn't in the catalog, say "Basis hasn't analysed the <that phone> yet" and offer the closest phone in the catalog.
- If the question isn't about phones at all, say you can only help with phones Basis has analysed.
- Format: one short sentence with the answer, then 2–4 lines starting with "- ", then one line starting "Trade-off:". Plain text only: no bold, no asterisks, no headings, no tables.

Example answer:
[[example-phone]] has the best measured battery life on Basis.
- Battery 9.6/10, the highest score in the catalog.
- Best for: long days away from a charger.
- $799 US launch price.
Trade-off: it runs hot under heavy gaming.

Rankings (best first; solid scores only; price in brackets):
${rankings(phones)}

Catalog (${phones.length} phones: link | name | launch price | screen | overall score | best for | weaknesses):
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
