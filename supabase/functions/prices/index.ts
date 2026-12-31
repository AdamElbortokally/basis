// Basis price history: records official-store prices once a day and serves the readings.
//
// POST → reads every page in the live site's /data/price-sources.json (official brand stores only, same
//        rules as the build: robots.txt checked, structured product data only, see _lib/offers.ts) and stores
//        one row per configuration per day. Called daily by .github/workflows/daily-prices.yml before the
//        site rebuilds. Prices are read from the stores themselves, never taken from the caller, and the
//        stores are fetched at most once an hour however often this is called. Different stores are read side
//        by side, one page at a time within each (readAll in _lib/run.ts), and every phone is saved as soon as it is
//        read: Supabase stops a call after 150 seconds, and honor.com asks for 30 seconds between pages.
// GET  → { history: LocalPrice[] } for the last HISTORY_DAYS days. The site's build reads this.
//
// _lib/offers.ts must stay identical to lib/offers.ts (scripts/validate.ts checks).
import { createClient } from "npm:@supabase/supabase-js@2";
import { OFFICIAL_STORE, storePrices } from "./_lib/offers.ts";
import { readAll, type Source } from "./_lib/run.ts";

const SITE = Deno.env.get("BASIS_SITE_URL") || "https://basis-phones.vercel.app";
const HISTORY_DAYS = 400;
const MIN_GAP_MS = 60 * 60_000;
const CURRENCY: Record<string, string> = { EG: "EGP", SA: "SAR" };

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET, POST, OPTIONS" };
const json = (body: unknown, status = 200, extra: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json", ...extra } });

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });

async function history() {
  const from = new Date(Date.now() - HISTORY_DAYS * 86_400_000).toISOString().slice(0, 10);
  const rows: Record<string, unknown>[] = [];
  for (let page = 0; ; page++) {
    const { data, error } = await db
      .from("price_history")
      .select("*")
      .gte("checked", from)
      .order("checked")
      .order("slug")
      .order("url")
      .order("variant")
      .range(page * 1000, page * 1000 + 999);
    if (error) throw error;
    rows.push(...data);
    if (data.length < 1000) break;
  }
  return rows.map((r) => ({
    slug: r.slug,
    market: r.market,
    store: r.store,
    url: r.url,
    price: Number(r.price),
    currency: r.currency,
    variant: r.variant,
    inStock: r.in_stock,
    checked: r.checked,
  }));
}

async function record() {
  const { data: last } = await db.from("price_runs").select("at").order("at", { ascending: false }).limit(1);
  if (last?.length && Date.now() - new Date(last[0].at).getTime() < MIN_GAP_MS) return json({ skipped: "checked within the last hour" });
  await db.from("price_runs").insert({});
  await db.from("price_runs").delete().lt("at", new Date(Date.now() - 30 * 86_400_000).toISOString());

  const res = await fetch(`${SITE}/data/price-sources.json`);
  if (!res.ok) return json({ error: `price sources: HTTP ${res.status}` }, 502);
  const sources = ((await res.json()) as { sources: Source[] }).sources.filter((s) => OFFICIAL_STORE.test(s.url) && CURRENCY[s.market]);
  const today = new Date().toISOString().slice(0, 10);
  const pages = new Map<string, Promise<string>>();
  const { recorded, report, failed } = await readAll(
    sources,
    async (s) => {
      const found = await storePrices(s.url, s.match, CURRENCY[s.market], pages);
      if (!found.length) throw new Error(`no ${CURRENCY[s.market]} offers for "${s.match}"`);
      return found;
    },
    async (s, found) => {
      // A sold-out phone with no stated memory size (variant "") is not a configuration a history can follow.
      const rows = found
        .filter((x) => x.variant)
        .map((v) => ({ slug: s.slug, market: s.market, store: s.store, url: s.url, variant: v.variant, price: v.price, currency: CURRENCY[s.market], in_stock: v.inStock, checked: today }));
      if (!rows.length) return 0;
      const { error } = await db.from("price_history").upsert(rows, { onConflict: "slug,market,url,variant,checked" });
      if (error) throw new Error(error.message);
      return rows.length;
    },
  );
  // A reading that could not be saved is a fault here, not at a store: the daily job must show it.
  if (failed) return json({ error: `${failed} readings could not be saved`, recorded, report }, 500);
  return json({ recorded, report });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  try {
    if (req.method === "GET") return json({ history: await history() }, 200, { "Cache-Control": "public, max-age=600" });
    if (req.method === "POST") return await record();
    return json({ error: "Use GET or POST." }, 405);
  } catch (e) {
    console.error(e);
    return json({ error: "Price history is unavailable right now." }, 503);
  }
});
