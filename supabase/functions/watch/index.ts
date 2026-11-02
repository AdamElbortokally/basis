// Basis price alerts, sign-up side: stores or removes a browser's push subscription for one watched price.
//
// POST { action: "subscribe",   subscription, watch }   → { ok: true }
// POST { action: "unsubscribe", subscription: { endpoint }, watch?: { slug, market, url, variant } }
//        → { ok: true }  (without `watch`, every watch for that device is removed)
//
// Nothing about the visitor is stored except the browser's own push address and keys, the phone and price
// watched, and the page language. The `notify` function (called daily after prices are recorded) does the
// sending. Rate limits are kept in `watch_requests` and deleted after 24 hours.
import { createClient } from "npm:@supabase/supabase-js@2";
import { MAX_WATCHES_PER_DEVICE, isPushEndpoint, parseSubscribe } from "./_lib/alerts.ts";

const PER_CLIENT_PER_HOUR = 30;
const KEEP_DAYS = 365;

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });

async function clientHash(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  const day = new Date().toISOString().slice(0, 10);
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${ip}|${day}|basis-watch`));
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, "0")).join("");
}

async function rateLimited(hash: string) {
  const hourAgo = new Date(Date.now() - 3_600_000).toISOString();
  const dayAgo = new Date(Date.now() - 86_400_000).toISOString();
  const { count } = await db.from("watch_requests").select("id", { count: "exact", head: true }).eq("client_hash", hash).gte("created_at", hourAgo);
  if ((count ?? 0) >= PER_CLIENT_PER_HOUR) return true;
  await db.from("watch_requests").insert({ client_hash: hash });
  await db.from("watch_requests").delete().lt("created_at", dayAgo);
  await db.from("price_watches").delete().lt("created_at", new Date(Date.now() - KEEP_DAYS * 86_400_000).toISOString());
  return false;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  if (req.method !== "POST") return json({ error: "Use POST." }, 405);
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return json({ error: "Send JSON." }, 400);
  }
  try {
    if (await rateLimited(await clientHash(req))) return json({ error: "Too many requests. Please try again later." }, 429);

    if (body.action === "unsubscribe") {
      const endpoint = (body.subscription as { endpoint?: unknown } | undefined)?.endpoint;
      if (!isPushEndpoint(endpoint)) return json({ error: "Unsupported notification service." }, 400);
      const w = body.watch as { slug?: string; market?: string; url?: string; variant?: string } | undefined;
      let q = db.from("price_watches").delete().eq("endpoint", endpoint);
      if (w) q = q.eq("slug", String(w.slug)).eq("market", String(w.market)).eq("url", String(w.url)).eq("variant", String(w.variant));
      const { error } = await q;
      if (error) throw error;
      return json({ ok: true });
    }

    if (body.action !== "subscribe") return json({ error: "Unknown action." }, 400);
    const parsed = parseSubscribe(body);
    if (!parsed.ok) return json({ error: parsed.error }, 400);
    const w = parsed.value;

    // Only prices Basis actually tracks can be watched, and the price to beat is never above today's price.
    const { data: rows, error: lookupError } = await db
      .from("price_history")
      .select("price")
      .eq("slug", w.slug)
      .eq("market", w.market)
      .eq("url", w.url)
      .eq("variant", w.variant)
      .order("checked", { ascending: false })
      .limit(1);
    if (lookupError) throw lookupError;
    if (!rows?.length) return json({ error: "That price isn't tracked by Basis." }, 400);
    const price = Math.min(w.price, Number(rows[0].price));

    const { count } = await db.from("price_watches").select("id", { count: "exact", head: true }).eq("endpoint", w.endpoint);
    const { data: existing } = await db
      .from("price_watches")
      .select("id")
      .eq("endpoint", w.endpoint)
      .eq("slug", w.slug)
      .eq("market", w.market)
      .eq("url", w.url)
      .eq("variant", w.variant)
      .limit(1);
    if (!existing?.length && (count ?? 0) >= MAX_WATCHES_PER_DEVICE) return json({ error: "Too many watched prices on this device." }, 400);

    const { error } = await db.from("price_watches").upsert(
      { endpoint: w.endpoint, p256dh: w.p256dh, auth: w.auth, slug: w.slug, market: w.market, url: w.url, variant: w.variant, currency: w.currency, price, name: w.name, lang: w.lang },
      { onConflict: "endpoint,slug,market,url,variant" },
    );
    if (error) throw error;
    return json({ ok: true });
  } catch (e) {
    console.error(e);
    return json({ error: "Price alerts are unavailable right now." }, 503);
  }
});
