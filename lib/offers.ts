// Reading prices from official store pages. Shared by scripts/update-prices.ts (each build) and the
// Supabase `prices` function (daily price history), which keeps a byte-identical copy in its _lib/
// folder; scripts/validate.ts fails the build if the two drift.
//
// Rules: robots.txt is checked for every host; one request per page; only the schema.org Offer data a
// page publishes is read, never prices scraped from page text.

export const UA = "BasisPriceCheck/1.0 (+https://basis-phones.vercel.app/methodology/#prices)";

/** Official brand stores Basis may read. Extend only with official brand stores. */
export const OFFICIAL_STORE = /^https:\/\/(www\.)?samsung\.com\//;

export class HttpError extends Error {
  status: number;
  constructor(status: number) {
    super(`HTTP ${status}`);
    this.status = status;
  }
}

export async function get(url: string) {
  const res = await fetch(url, { headers: { "User-Agent": UA, Accept: "text/html,application/xhtml+xml" }, signal: AbortSignal.timeout(25_000) });
  if (!res.ok) throw new HttpError(res.status);
  return res.text();
}

/** Minimal robots.txt check: the longest matching Allow/Disallow rule for "*" or our agent wins. */
const robotsCache = new Map<string, { allow: boolean; path: string }[]>();
export async function allowed(url: string) {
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

export interface Offer {
  name: string;
  price: number;
  currency: string;
  inStock: boolean;
}

export function offers(html: string): Offer[] {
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

const clean = (s: string) => s.replace(/&lrm;|&rlm;|\u200e|\u200f/g, "").replace(/\s+/g, " ").trim();
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export interface VariantPrice {
  /** e.g. "256 GB | 12 GB" */
  variant: string;
  price: number;
  inStock: boolean;
}

/**
 * One price per configuration of the named model, in the wanted currency. "Galaxy S26" must not match
 * "Galaxy S26+ 256 GB" or "Galaxy S26 FE 256 GB": the model name must be followed by a storage size.
 * When a page lists a configuration more than once (colours), the in-stock, then lowest, figure is kept.
 */
export function variantPrices(html: string, match: string, currency: string): VariantPrice[] {
  const re = new RegExp(`^${esc(match)}\\s+(\\d+\\s*(?:GB|TB))\\s*[|｜]?\\s*(\\d+\\s*GB)?`, "i");
  const best = new Map<string, VariantPrice>();
  for (const o of offers(html)) {
    const m = re.exec(clean(o.name));
    if (!m || o.currency !== currency) continue;
    const variant = [m[1], m[2]].filter(Boolean).join(" | ").replace(/\s+/g, " ");
    const prev = best.get(variant);
    if (!prev || Number(o.inStock) > Number(prev.inStock) || (o.inStock === prev.inStock && o.price < prev.price))
      best.set(variant, { variant, price: o.price, inStock: o.inStock });
  }
  return [...best.values()].sort((a, b) => a.price - b.price);
}
