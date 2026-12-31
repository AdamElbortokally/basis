// Reading prices from official store pages. Shared by scripts/update-prices.ts (each build) and the
// Supabase `prices` function (daily price history), which keeps a byte-identical copy in its _lib/
// folder; scripts/validate.ts fails the build if the two drift.
//
// Rules: robots.txt is checked for every host, and its Crawl-delay kept; one request per page or store
// data call; only the structured product data a store publishes is read (schema.org Offer data, or the
// store's own product data that its page embeds or loads), never prices scraped from page text. Each
// store's reader is below, picked by host in storePrices().

export const UA = "BasisPriceCheck/1.0 (+https://basis-phones.vercel.app/methodology/#prices)";

/**
 * Official brand stores Basis may read, keyed by the brand as phone files write it (identity.brand).
 * A page for a phone must be on that phone's own brand's store. Extend only with official brand stores.
 * www.oppostore.com is where OPPO Egypt's own site sends its "Buy now" and "Online Store" links; it calls
 * itself OPPO's official online store in Egypt, run by OPPO's exclusive distributor there.
 * www.vivostore.me is where vivo Saudi Arabia's own site sends its "Buy now" and "Online Store" links (Adam accepted it
 * on 2026-12-31).
 */
export const OFFICIAL_STORES: Record<string, RegExp[]> = {
  Samsung: [/^https:\/\/www\.samsung\.com\//],
  Apple: [/^https:\/\/www\.apple\.com\//],
  Honor: [/^https:\/\/www\.honor\.com\//],
  OPPO: [/^https:\/\/www\.oppo\.com\//, /^https:\/\/www\.oppostore\.com\//],
  vivo: [/^https:\/\/www\.vivostore\.me\//],
};
export const OFFICIAL_STORE = new RegExp(Object.values(OFFICIAL_STORES).flat().map((r) => `(?:${r.source})`).join("|"));

export class HttpError extends Error {
  status: number;
  constructor(status: number) {
    super(`HTTP ${status}`);
    this.status = status;
  }
}

/** Longest Crawl-delay Basis waits for; a host asking for more is not read. */
const MAX_CRAWL_DELAY_S = 60;
const crawlDelay = new Map<string, number>();
const lastHit = new Map<string, number>();
const queue = new Map<string, Promise<void>>();
/** Waits until this host's Crawl-delay has passed since our last request to it. */
function turn(host: string) {
  const mine = (queue.get(host) ?? Promise.resolve()).then(async () => {
    const wait = (lastHit.get(host) ?? -Infinity) + (crawlDelay.get(host) ?? 0) * 1000 - Date.now();
    if (wait > 0) await new Promise((r) => setTimeout(r, wait));
    lastHit.set(host, Date.now());
  });
  queue.set(host, mine);
  return mine;
}

/** A page (HTML), or with `json` a store's data service: GET, or POST with a JSON `body`. */
export async function get(url: string, init: { json?: boolean; body?: unknown } = {}) {
  const host = new URL(url).host;
  if ((crawlDelay.get(host) ?? 0) > MAX_CRAWL_DELAY_S) throw new Error(`robots.txt asks for a ${crawlDelay.get(host)} s crawl delay`);
  await turn(host);
  const res = await fetch(url, {
    headers: {
      "User-Agent": UA,
      Accept: init.json ? "application/json" : "text/html,application/xhtml+xml",
      ...(init.body !== undefined ? { "Content-Type": "application/json" } : {}),
    },
    ...(init.body !== undefined ? { method: "POST", body: JSON.stringify(init.body) } : {}),
    signal: AbortSignal.timeout(25_000),
  });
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
        const m = /^(user-agent|allow|disallow|crawl-delay)\s*:\s*(.*)$/i.exec(line);
        if (!m) continue;
        const [, field, value] = m;
        if (field.toLowerCase() === "user-agent") {
          if (!inAgents) applies = false;
          inAgents = true;
          if (value === "*" || /basispricecheck/i.test(value)) applies = true;
        } else {
          inAgents = false;
          if (applies && field.toLowerCase() === "crawl-delay") crawlDelay.set(u.host, Math.max(crawlDelay.get(u.host) ?? 0, Number(value) || 0));
          else if (applies && value) rules.push({ allow: field.toLowerCase() === "allow", path: value });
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
  sku?: string;
  /** The offer's own url, when the page gives one. */
  url?: string;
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
          out.push({
            name: own,
            price,
            currency: f.priceCurrency,
            inStock: /InStock|LimitedAvailability|PreOrder/i.test(String(f.availability ?? "")),
            ...(typeof f.sku === "string" ? { sku: f.sku } : {}),
            ...(typeof f.url === "string" ? { url: f.url } : {}),
          });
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
  /** e.g. "256 GB | 12 GB"; empty only for a sold-out phone whose store no longer states the memory (soldOutPrice). */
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
  const found: VariantPrice[] = [];
  for (const o of offers(html)) {
    const m = re.exec(clean(o.name));
    if (!m || o.currency !== currency) continue;
    found.push({ variant: [m[1], m[2]].filter(Boolean).join(" | ").replace(/\s+/g, " "), price: o.price, inStock: o.inStock });
  }
  return keepBest(found);
}

/** One figure per configuration (colours share one): the in-stock, then lowest, price; cheapest first. */
function keepBest(all: VariantPrice[]): VariantPrice[] {
  const best = new Map<string, VariantPrice>();
  for (const v of all) {
    const prev = best.get(v.variant);
    if (!prev || Number(v.inStock) > Number(prev.inStock) || (v.inStock === prev.inStock && v.price < prev.price)) best.set(v.variant, v);
  }
  return [...best.values()].sort((a, b) => a.price - b.price);
}

const size = (n: string, unit: string) => `${Number(n)} ${unit.toUpperCase()}`;

const unescapeAttr = (s: string) => s.replace(/&#34;|&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const sameUrl = (a: string, b: string) => {
  const n = (u: string) => {
    try {
      const x = new URL(u);
      return `${x.host}${x.pathname.replace(/\/?$/, "/")}`.toLowerCase();
    } catch {
      return "";
    }
  };
  return n(a) !== "" && n(a) === n(b);
};
const gb = (v: string) => {
  const m = /^(\d+)\s*(GB|TB)$/i.exec(v.trim());
  return m ? Number(m[1]) * (m[2].toUpperCase() === "TB" ? 1024 : 1) : null;
};

/**
 * A Samsung product page, for a model with no buy page in that market (e.g. Samsung Egypt's Galaxy A07,
 * A17 5G and A27): its address ends in one model code ("…-256gb-sm-a276bzkjmea/"), its structured data has
 * one Offer whose url is that page, and the page's own buying-options table (the hidden #BV-buyingOptionData
 * input) gives each model code's colour, RAM and storage. The price is attributed to a configuration only
 * when all of these agree: the Offer's url is this page, the model name is the offer's name (an Arabic word
 * such as "هاتف" may come first; "Galaxy A07" never matches "Galaxy A07 5G"), the table lists the address's
 * model code with its storage (and RAM, when given: the smaller of two sizes), and the storage equals the one in
 * the address. Anything
 * else returns no price, never a guess.
 */
export function samsungProductPrice(url: string, html: string, match: string, currency: string): VariantPrice[] {
  let path = "";
  try {
    path = new URL(url).pathname;
  } catch {
    return [];
  }
  const code = /-(sm-[a-z0-9]+)\/?$/i.exec(path)?.[1]?.toUpperCase();
  const inPath = /-(\d+)(gb|tb)-sm-[a-z0-9]+\/?$/i.exec(path);
  if (!code || !inPath) return [];
  const tag = /<input\b[^>]*\bid="BV-buyingOptionData"[^>]*>/i.exec(html)?.[0];
  const raw = tag && /\bvalue="([^"]*)"/i.exec(tag)?.[1];
  if (!raw) return [];
  let table: unknown;
  try {
    table = JSON.parse(unescapeAttr(raw));
  } catch {
    return [];
  }
  const entry = table && typeof table === "object" ? (table as Record<string, unknown>)[code] : undefined;
  if (!entry || typeof entry !== "object") return [];
  const sizes = Object.values(entry as Record<string, unknown>)
    .map((v) => (typeof v === "string" ? gb(v) : null))
    .filter((v): v is number => v !== null);
  // Two sizes are RAM and storage; one is the storage alone (the RAM is then left unstated, as some buy pages do).
  if (sizes.length < 1 || sizes.length > 2 || (sizes.length === 2 && sizes[0] === sizes[1])) return [];
  const storage = Math.max(...sizes);
  const ram = sizes.length === 2 ? Math.min(...sizes) : null;
  if (storage !== gb(`${inPath[1]} ${inPath[2]}`)) return [];
  const name = new RegExp(`(^|\\s)${esc(match)}$`, "i");
  const hits = offers(html).filter((o) => o.currency === currency && o.url !== undefined && sameUrl(o.url, url) && name.test(clean(o.name)));
  if (hits.length !== 1) return [];
  const label = (n: number) => (n >= 1024 && n % 1024 === 0 ? `${n / 1024} TB` : `${n} GB`);
  return [{ variant: ram === null ? label(storage) : `${label(storage)} | ${label(ram)}`, price: hits[0].price, inStock: hits[0].inStock }];
}

/**
 * "HONOR 600 12GB+512GB Black", "Reno16 5G 8GB + 256GB Pop White" → "512 GB | 12 GB" (storage | RAM,
 * as the other stores' entries read). The model name must be followed directly by the memory, so
 * "HONOR 600" never matches "HONOR 600 Pro 12GB+512GB".
 */
function ramStorage(name: string, match: string): string | null {
  const m = new RegExp(`^${esc(match)}\\s+(\\d+)\\s*GB\\s*\\+\\s*(\\d+)\\s*(GB|TB)\\b`, "i").exec(clean(name));
  return m ? `${size(m[2], m[3])} | ${size(m[1], "GB")}` : null;
}

/**
 * Some HONOR names count virtual memory and mark it with a star: "HONOR X9e Pro 24GB*+256GB". The real memory is
 * read only from the page's own footnote ("8GB operating memory can be effectively expanded to 24GB"). No footnote
 * for that size, or two that disagree, gives no memory and so no price.
 */
export function honorVariant(name: string, match: string, html: string): string | null {
  const m = new RegExp(`^${esc(match)}\\s+(\\d+)\\s*GB\\s*\\*\\s*\\+\\s*(\\d+)\\s*(GB|TB)\\b`, "i").exec(clean(name));
  if (!m) return ramStorage(name, match);
  const notes = html.matchAll(/(?<![\d.])(\d+)\s*GB operating memory can be effectively expanded to (\d+)\s*GB\b/gi);
  const real = new Set([...notes].filter((n) => Number(n[2]) === Number(m[1])).map((n) => Number(n[1])));
  const [ram] = real;
  return real.size === 1 && ram < Number(m[1]) ? `${size(m[2], m[3])} | ${size(String(ram), "GB")}` : null;
}

/** The JSON value (object) that starts right after `marker` in a page, or undefined. */
function jsonAfter(html: string, marker: string): unknown {
  const at = html.indexOf(marker);
  if (at < 0) return undefined;
  const start = html.indexOf("{", at + marker.length);
  if (start < 0 || html.slice(at + marker.length, start).trim()) return undefined;
  return jsonAt(html, start);
}

/** The JSON object or list that starts exactly at `start`, or undefined. */
function jsonAt(html: string, start: number): unknown {
  let depth = 0;
  let inString = false;
  for (let i = start; i < html.length; i++) {
    const c = html[i];
    if (inString) {
      if (c === "\\") i++;
      else if (c === '"') inString = false;
    } else if (c === '"') inString = true;
    else if (c === "{" || c === "[") depth++;
    else if ((c === "}" || c === "]") && --depth === 0) {
      try {
        return JSON.parse(html.slice(start, i + 1));
      } catch {
        return undefined;
      }
    }
  }
  return undefined;
}

type Json = Record<string, unknown>;
const obj = (x: unknown): Json => (x && typeof x === "object" ? (x as Json) : {});
const list = (x: unknown): Json[] => (Array.isArray(x) ? x.map(obj) : []);

/**
 * Apple Store buy pages (apple.com/sa-en/shop/buy-iphone/…). The page's schema.org data only gives a
 * low–high range, so the per-configuration figures come from the product data the page embeds
 * (PRODUCT_SELECTION_BOOTSTRAP): every part with its model family, storage and price. One page can sell
 * two models (iPhone 18 Pro and Pro Max); `match` "iPhone 18 Pro" is family "iphone18pro". Apple doesn't
 * publish stock per configuration: a part offered to order (not "coming soon") counts as in stock.
 */
export function applePrices(html: string, match: string, currency: string): VariantPrice[] {
  const data = obj(jsonAfter(html, "productSelectionData:"));
  const prices = obj(obj(data.displayValues).prices);
  const family = match.toLowerCase().replace(/\s+/g, "");
  const found: VariantPrice[] = [];
  for (const p of list(data.products)) {
    const cap = /^(\d+)(gb|tb)$/i.exec(String(p.dimensionCapacity ?? ""));
    const pr = obj(prices[String(p.fullPrice)]);
    const price = Number(obj(pr.currentPrice).raw_amount);
    if (p.familyType !== family || !cap || p.isCarrierDevice || pr.priceCurrency !== currency || !(price > 0)) continue;
    found.push({ variant: size(cap[1], cap[2]), price, inStock: !p.comingSoon && !p.getReady });
  }
  return keepBest(found);
}

/**
 * A phone the store still lists but has sold out, once the store no longer says which memory sizes it had: one
 * out-of-stock figure with the size left empty, never guessed. Only when every Offer in this currency is named
 * exactly `match`, all are out of stock and all carry the same price; anything else returns no price.
 */
export function soldOutPrice(html: string, match: string, currency: string): VariantPrice[] {
  const all = offers(html).filter((o) => o.currency === currency);
  const same = all.every((o) => clean(o.name).toLowerCase() === match.toLowerCase() && !o.inStock && o.price === all[0].price);
  return all.length && same ? [{ variant: "", price: all[0].price, inStock: false }] : [];
}

/**
 * HONOR store buy pages (honor.com/sa-en/phones/…/buy/). Price and stock are the page's schema.org
 * Offers, one per colour SKU; the Offer has no memory size, so the SKU's full name ("HONOR 600 Pro
 * 12GB+512GB Black Dual Card") comes from the store's product data service the page itself calls, with
 * the product id the page carries (honorVariant reads the memory from it). A sold-out phone can have no SKUs left in that service: see soldOutPrice.
 */
const HONOR_PRODUCT_API = "https://selfservice-sg.hihonor.com/ccpcmd/services/dispatch/secured/CCPC/EN/eCommerce/queryPrdDisplayDetailInfo/1000";
async function honorPrices(url: string, html: string, match: string, currency: string, fetchOnce: FetchOnce): Promise<VariantPrice[]> {
  const id = /id="productId"[^>]*>\s*(\d+)\s*</.exec(html)?.[1];
  const site = /^\/([a-z]{2}-[a-z]{2})\//.exec(new URL(url).pathname)?.[1];
  if (!id || !site) throw new Error("no HONOR product id on the page");
  const api = `${HONOR_PRODUCT_API}?productId=${id}&siteCode=${site.toUpperCase()}`;
  const res = obj(JSON.parse(await fetchOnce(api, { json: true })));
  if (String(res.resultCode) !== "0") throw new Error(`HONOR product data: result ${res.resultCode}`);
  const names = new Map(list(obj(res.data).sbomList).map((s) => [String(s.sbomCode), String(s.name ?? "")]));
  if (!names.size) return soldOutPrice(html, match, currency);
  const found: VariantPrice[] = [];
  for (const o of offers(html)) {
    const variant = o.sku && names.has(o.sku) ? honorVariant(names.get(o.sku)!, match, html) : null;
    if (variant && o.currency === currency) found.push({ variant, price: o.price, inStock: o.inStock });
  }
  return keepBest(found);
}

/**
 * OPPO store product pages (oppo.com/sa-en/product/…P.P1100991). The page renders prices in the
 * browser from the store's product data service, so that one call is read instead of the page: SKU
 * names with memory, the price the store currently charges (nowPrice; trade-in, coupon and member
 * prices are separate fields and not used) and stock.
 */
const OPPO_PRODUCT_API = "https://opsg-gateway-sg.oppo.com/v2/api/rest/mall/product/detail/fetch";
async function oppoPrices(url: string, match: string, currency: string, fetchOnce: FetchOnce): Promise<VariantPrice[]> {
  const u = new URL(url);
  const productCode = /\.P\.(P\d+)$/.exec(u.pathname)?.[1];
  const storeViewCode = /^\/([a-z]{2}(?:-[a-z]{2})?)\//.exec(u.pathname)?.[1];
  if (!productCode || !storeViewCode) throw new Error("not an OPPO store product page");
  // The service answers in the store's own currency, which it doesn't name: Saudi stores sell in SAR.
  if (({ sa: "SAR", eg: "EGP" } as Record<string, string>)[storeViewCode.slice(0, 2)] !== currency) return [];
  const res = obj(JSON.parse(await fetchOnce(OPPO_PRODUCT_API, { json: true, body: { productCode, storeViewCode } })));
  if (res.success !== true) throw new Error("OPPO product data: no success");
  const data = obj(res.data);
  const prices = obj(data.prices);
  const found: VariantPrice[] = [];
  for (const p of list(data.products)) {
    const variant = ramStorage(String(p.name ?? ""), match);
    const pr = obj(prices[String(p.skuCode)]);
    const price = Number(pr.nowPrice);
    if (!variant || p.productCode !== productCode || !(price > 0) || Number(pr.nowDepositPrice) > 0) continue;
    found.push({ variant, price, inStock: Number(p.skuStatus) === 1 && Number(p.stockStatus) === 1 });
  }
  return keepBest(found);
}

/** The page data a Next.js page embeds as script chunks (self.__next_f.push([1,"…"])), joined back together. */
function embeddedData(html: string): string {
  let out = "";
  for (const m of html.matchAll(/self\.__next_f\.push\(\[1,("(?:[^"\\]|\\.)*")\]\)/g)) {
    try {
      out += JSON.parse(m[1]);
    } catch {
      return "";
    }
  }
  return out;
}

/**
 * The versions a product page of the OPPO Egypt or vivo Saudi store lists for exactly this phone (both shops run on the
 * same system). The page's schema.org Product names the phone, its product
 * id and one Offer, for the default colour, without a memory size. The store's own product data, embedded in the
 * same page, lists every version ("Pop White / 12GB+256GB") with its price in piastres and its stock, but it also
 * lists OTHER phones (the Reno14 page carries the cheaper Reno14 F). So a version counts only when it has this
 * product's id, and only when the product name is exactly `match` and the default version's price equals the
 * published Offer. Anything else returns no price, never a guess.
 */
function ownVersions(url: string, html: string, match: string, currency: string): (VersionPrice & { version: Json })[] {
  let product: Json | undefined;
  for (const m of html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/g)) {
    try {
      const o = obj(JSON.parse(m[1]));
      if (o["@type"] === "Product" && typeof o.url === "string" && sameUrl(o.url, url)) product = o;
    } catch {
      continue;
    }
  }
  if (!product || clean(String(product.name ?? "")).toLowerCase() !== match.toLowerCase()) return [];
  const id = /^#main-product-(prod_\w+)$/.exec(String(product["@id"] ?? ""))?.[1];
  const offer = Array.isArray(product.offers) ? {} : obj(product.offers);
  const main = /^#main-variant-(variant_\w+)-main-offer$/.exec(String(offer["@id"] ?? ""))?.[1];
  if (!id || !main || offer.priceCurrency !== currency) return [];
  const data = embeddedData(html);
  const versions = new Map<string, Json>();
  for (const m of data.matchAll(/"variants":(?=\[)/g)) {
    for (const v of list(jsonAt(data, m.index + m[0].length))) if (v.product_id === id && typeof v.id === "string") versions.set(v.id, v);
  }
  const price = (v: Json | undefined) => Number(v?.calculated_price) / 100;
  if (!versions.has(main) || price(versions.get(main)) !== Number(offer.price)) return [];
  return [...versions.values()]
    .filter((v) => list(v.prices).some((p) => String(p.currency_code).toUpperCase() === currency) && v.status === "published" && !v.deleted_at && price(v) > 0)
    .map((version) => ({ version, price: price(version), inStock: Number(version.inventory_quantity) > 0 || version.allow_backorder === true }));
}
type VersionPrice = Omit<VariantPrice, "variant">;

/** OPPO's Egyptian store: the memory size ends the version's title ("Pop White / 12GB+256GB"). */
export function oppoEgyptPrices(url: string, html: string, match: string, currency: string): VariantPrice[] {
  const found: VariantPrice[] = [];
  for (const { version, ...rest } of ownVersions(url, html, match, currency)) {
    const mem = /\/\s*(\d+)\s*GB\s*\+\s*(\d+)\s*(GB|TB)$/i.exec(clean(String(version.title ?? "")));
    if (mem) found.push({ variant: `${size(mem[2], mem[3])} | ${size(mem[1], "GB")}`, ...rest });
  }
  return keepBest(found);
}

/**
 * vivo's Saudi store (www.vivostore.me/products/…). Titles there are written by hand, so the memory comes from the
 * version's own options ("12GB+256GB", "12+256"). "24GB*(8+16)+256GB" is 8 GB of real memory plus 16 GB borrowed from
 * storage: only the 8 counts. A version sold with a camera or lens kit costs more than the phone, so any version with a
 * kit in its options or title is left out. Gifts that come with every version stay. Coupons are never applied.
 */
export function vivoSaudiPrices(url: string, html: string, match: string, currency: string): VariantPrice[] {
  const found: VariantPrice[] = [];
  for (const { version, ...rest } of ownVersions(url, html, match, currency)) {
    const options = list(version.options).map((o) => clean(String(o.value ?? "")));
    if ([...options, String(version.title ?? "")].some((x) => /\bkit\b/i.test(x))) continue;
    const mems = options.flatMap((x) => {
      const m = /^(?:(\d+)\s*(?:GB)?|\d+\s*GB\s*\*\s*\((\d+)\s*\+\s*\d+\))\s*\+\s*(\d+)\s*(GB|TB)?$/i.exec(x);
      return m ? [`${size(m[3], m[4] ?? "GB")} | ${size(m[1] ?? m[2], "GB")}`] : [];
    });
    if (mems.length === 1) found.push({ variant: mems[0], ...rest });
  }
  return keepBest(found);
}

type FetchOnce = (url: string, init?: { json?: boolean; body?: unknown }) => Promise<string>;

/**
 * Prices for one source (a store page and the model name as the store writes it), in the wanted
 * currency, from the reader for that store's host. `cache` holds each request's promise so a page or
 * data call shared by several phones is made once per run. Throws when the page can't be read.
 */
export async function storePrices(url: string, match: string, currency: string, cache: Map<string, Promise<string>>): Promise<VariantPrice[]> {
  if (!OFFICIAL_STORE.test(url)) throw new Error("not an approved official brand store");
  const fetchOnce: FetchOnce = (target, init = {}) => {
    const key = init.body === undefined ? target : `${target} ${JSON.stringify(init.body)}`;
    if (!cache.has(key))
      cache.set(
        key,
        (async () => {
          if (!(await allowed(target))) throw new Error(`robots.txt disallows ${new URL(target).host}${new URL(target).pathname}`);
          return get(target, init);
        })(),
      );
    return cache.get(key)!;
  };
  const host = new URL(url).host;
  if (host === "www.samsung.com")
    return /\/buy\/?$/.test(new URL(url).pathname) ? variantPrices(await fetchOnce(url), match, currency) : samsungProductPrice(url, await fetchOnce(url), match, currency);
  if (host === "www.apple.com") return applePrices(await fetchOnce(url), match, currency);
  if (host === "www.honor.com") return honorPrices(url, await fetchOnce(url), match, currency, fetchOnce);
  if (host === "www.oppostore.com") return oppoEgyptPrices(url, await fetchOnce(url), match, currency);
  if (host === "www.vivostore.me") return vivoSaudiPrices(url, await fetchOnce(url), match, currency);
  if (host === "www.oppo.com") {
    if (!(await allowed(url))) throw new Error("robots.txt disallows this page");
    return oppoPrices(url, match, currency, fetchOnce);
  }
  throw new Error(`no price reader for ${host}`);
}
