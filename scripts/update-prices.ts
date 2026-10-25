// Reads current prices from the official store pages in data/price-sources.ts and writes data/prices.ts.
// Runs at the start of every build. Never fails the build: a page that can't be read keeps its last good
// figure (with its old date), and lib/prices.ts stops showing figures older than MAX_PRICE_AGE_DAYS.
//
// Rules it follows: official stores only; robots.txt is checked for every host; one request per page;
// only schema.org Offer data the page publishes is read (no prices scraped from page text).
import { writeFileSync } from "node:fs";
import { PRICE_SOURCES } from "../data/price-sources.ts";
import { PRICES } from "../data/prices.ts";
import type { LocalPrice } from "../lib/prices.ts";
import { MARKETS } from "../lib/prices.ts";

const UA = "BasisPriceCheck/1.0 (+https://basis-phones.vercel.app/methodology/#prices)";
const today = new Date().toISOString().slice(0, 10);

class HttpError extends Error {
  status: number;
  constructor(status: number) {
    super(`HTTP ${status}`);
    this.status = status;
  }
}

async function get(url: string) {
  const res = await fetch(url, { headers: { "User-Agent": UA, Accept: "text/html,application/xhtml+xml" }, signal: AbortSignal.timeout(25_000) });
  if (!res.ok) throw new HttpError(res.status);
  return res.text();
}

/** Minimal robots.txt check: the longest matching Allow/Disallow rule for "*" or our agent wins. */
const robotsCache = new Map<string, { allow: boolean; path: string }[]>();
async function allowed(url: string) {
  const u = new URL(url);
  if (!robotsCache.has(u.host)) {
    let rules: { allow: boolean; path: string }[] = [];
    try {
      const txt = await get(`${u.origin}/robots.txt`);
      let applies = false;
      let inAgents = false;
      for (const raw of txt.split(/\r?\n/)) {
        const line = raw.replace(/#.*/, "").trim();
        const m = /^(user-agent|allow|disallow)\s*:\s*(.*)$/i.exec(line);
        if (!m) continue;
        const [, field, value] = m;
        if (field.toLowerCase() === "user-agent") {
          if (!inAgents) applies = false;
          inAgents = true;
          if (value === "*" || /basispricecheck/i.test(value)) applies = true;
        } else {
          inAgents = false;
          if (applies && value) rules.push({ allow: field.toLowerCase() === "allow", path: value });
        }
      }
    } catch (e) {
      // No robots.txt (4xx) means no restrictions; a server error or no answer means don't fetch.
      rules = e instanceof HttpError && e.status >= 400 && e.status < 500 ? [] : [{ allow: false, path: "/" }];
    }
    robotsCache.set(u.host, rules);
  }
  const path = u.pathname + u.search;
  const toRe = (p: string) => new RegExp("^" + p.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\\\$$/, "$"));
  const hits = robotsCache.get(u.host)!.filter((r) => toRe(r.path).test(path)).sort((a, b) => b.path.length - a.path.length);
  return hits.length ? hits[0].allow : true;
}

interface Offer {
  name: string;
  price: number;
  currency: string;
  inStock: boolean;
}

function offers(html: string): Offer[] {
  const out: Offer[] = [];
  for (const m of html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/g)) {
    let data: unknown;
    try {
      data = JSON.parse(m[1]);
    } catch {
      continue;
    }
    const walk = (x: unknown, name: string) => {
      if (Array.isArray(x)) return x.forEach((y) => walk(y, name));
      if (!x || typeof x !== "object") return;
      const o = x as Record<string, unknown>;
      const own = typeof o.name === "string" ? o.name : name;
      for (const off of ([] as unknown[]).concat(o.offers ?? [])) {
        const f = off as Record<string, unknown>;
        const price = Number(String(f?.price ?? "").replace(/,/g, ""));
        if (f && price > 0 && typeof f.priceCurrency === "string")
          out.push({ name: own, price, currency: f.priceCurrency, inStock: /InStock|LimitedAvailability|PreOrder/i.test(String(f.availability ?? "")) });
      }
      for (const v of Object.values(o)) if (v && typeof v === "object") walk(v, own);
    };
    walk(data, "");
  }
  return out;
}

const clean = (s: string) => s.replace(/&lrm;|‎|‏/g, "").replace(/\s+/g, " ").trim();
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const pages = new Map<string, Promise<string>>();
const next: LocalPrice[] = [];
let ok = 0;
for (const src of PRICE_SOURCES) {
  const previous = PRICES.find((p) => p.slug === src.slug && p.market === src.market && p.url === src.url);
  try {
    if (!(await allowed(src.url))) throw new Error("robots.txt disallows this page");
    if (!pages.has(src.url)) pages.set(src.url, get(src.url));
    const html = await pages.get(src.url)!;
    const want = MARKETS[src.market].currency;
    // "Galaxy S26" must not match "Galaxy S26+ 256 GB" or "Galaxy S26 FE 256 GB": the model name must be followed by a storage size.
    const re = new RegExp(`^${esc(src.match)}\\s+(\\d+\\s*(?:GB|TB))\\s*[|｜]?\\s*(\\d+\\s*GB)?`, "i");
    const mine = offers(html)
      .map((o) => ({ ...o, m: re.exec(clean(o.name)) }))
      .filter((o) => o.m && o.currency === want);
    if (!mine.length) throw new Error(`no ${want} offers for "${src.match}"`);
    const best = [...mine].sort((a, b) => Number(b.inStock) - Number(a.inStock) || a.price - b.price)[0];
    next.push({
      slug: src.slug,
      market: src.market,
      store: src.store,
      url: src.url,
      price: best.price,
      currency: want,
      variant: [best.m![1], best.m![2]].filter(Boolean).join(" | ").replace(/\s+/g, " "),
      inStock: best.inStock,
      checked: today,
    });
    ok++;
  } catch (e) {
    if (previous) next.push(previous);
    console.warn(`! price ${src.slug} ${src.market}: ${(e as Error).message}${previous ? ` — keeping ${previous.checked} figure` : ""}`);
  }
}

writeFileSync(
  new URL("../data/prices.ts", import.meta.url),
  `// Generated by scripts/update-prices.ts from the official store pages in data/price-sources.ts. Do not edit.
import type { LocalPrice } from "../lib/prices.ts";

export const PRICES: LocalPrice[] = ${JSON.stringify(next, null, 2)};
`,
);
console.log(`✓ local prices: ${ok} of ${PRICE_SOURCES.length} store pages read today${ok < PRICE_SOURCES.length ? ", others kept from earlier checks" : ""}`);
