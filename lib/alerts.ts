// Price-drop notifications: what the browser may send to the `watch` function, and the text the `notify`
// function pushes back. Pure and dependency-free so the site, scripts/test-alerts.ts and the Supabase
// functions use one copy. supabase/functions/{watch,notify}/_lib/alerts.ts must stay identical to this
// file (scripts/validate.ts checks), and the functions must be redeployed when it changes.

export const MARKET_CURRENCY = { EG: "EGP", SA: "SAR" } as const;
export type AlertMarket = keyof typeof MARKET_CURRENCY;
export type AlertLang = "en" | "ar";

/** One watched configuration and where to push when its price falls. */
export interface WatchRequest {
  endpoint: string;
  p256dh: string;
  auth: string;
  slug: string;
  market: AlertMarket;
  url: string;
  variant: string;
  currency: "EGP" | "SAR";
  /** The price to beat: a notification is sent when the store's price falls below it. */
  price: number;
  name: string;
  lang: AlertLang;
}

/** Push services browsers use. Anything else is refused so the function can't be pointed at other servers. */
const PUSH_HOSTS = [
  /^fcm\.googleapis\.com$/, // Chrome, Edge, Opera, Samsung Internet, Android
  /^updates\.push\.services\.mozilla\.com$/, // Firefox
  /^([a-z0-9-]+\.)?push\.apple\.com$/, // Safari and iOS web apps
  /^[a-z0-9.-]+\.notify\.windows\.com$/, // Windows
];

export function isPushEndpoint(raw: unknown): raw is string {
  if (typeof raw !== "string" || raw.length > 1000) return false;
  try {
    const u = new URL(raw);
    return u.protocol === "https:" && !u.username && !u.password && !u.port && PUSH_HOSTS.some((r) => r.test(u.hostname));
  } catch {
    return false;
  }
}

const B64URL = /^[A-Za-z0-9_-]{16,200}$/;
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
// eslint-disable-next-line no-control-regex
const CONTROL = /[\u0000-\u001f\u007f]/g;

export const MAX_WATCHES_PER_DEVICE = 20;

export type Parsed<T> = { ok: true; value: T } | { ok: false; error: string };

const obj = (x: unknown): Record<string, unknown> | null => (x && typeof x === "object" && !Array.isArray(x) ? (x as Record<string, unknown>) : null);

/** The browser's push subscription: { endpoint, keys: { p256dh, auth } }. */
export function parseSubscription(raw: unknown): Parsed<{ endpoint: string; p256dh: string; auth: string }> {
  const s = obj(raw);
  const keys = obj(s?.keys);
  if (!s || !keys) return { ok: false, error: "Missing subscription." };
  if (!isPushEndpoint(s.endpoint)) return { ok: false, error: "Unsupported notification service." };
  if (typeof keys.p256dh !== "string" || !B64URL.test(keys.p256dh) || typeof keys.auth !== "string" || !B64URL.test(keys.auth)) return { ok: false, error: "Bad subscription keys." };
  return { ok: true, value: { endpoint: s.endpoint, p256dh: keys.p256dh, auth: keys.auth } };
}

/** The watched configuration, as the site sends it. */
export function parseWatch(raw: unknown): Parsed<Omit<WatchRequest, "endpoint" | "p256dh" | "auth">> {
  const w = obj(raw);
  if (!w) return { ok: false, error: "Missing watch." };
  const { slug, market, url, variant, currency, price, name, lang } = w;
  if (typeof slug !== "string" || !SLUG.test(slug) || slug.length > 80) return { ok: false, error: "Bad phone." };
  if (market !== "EG" && market !== "SA") return { ok: false, error: "Bad market." };
  if (currency !== MARKET_CURRENCY[market]) return { ok: false, error: "Currency does not match the market." };
  if (typeof url !== "string" || url.length > 300 || !/^https:\/\//.test(url)) return { ok: false, error: "Bad store page." };
  if (typeof variant !== "string" || !variant.trim() || variant.length > 60) return { ok: false, error: "Bad configuration." };
  if (typeof price !== "number" || !Number.isFinite(price) || price <= 0 || price >= 10_000_000) return { ok: false, error: "Bad price." };
  if (typeof name !== "string") return { ok: false, error: "Bad name." };
  const clean = name.replace(CONTROL, " ").trim().slice(0, 80);
  if (!clean) return { ok: false, error: "Bad name." };
  if (lang !== "en" && lang !== "ar") return { ok: false, error: "Bad language." };
  return { ok: true, value: { slug, market, url, variant: variant.trim(), currency: MARKET_CURRENCY[market], price, name: clean, lang } };
}

export function parseSubscribe(body: unknown): Parsed<WatchRequest> {
  const b = obj(body);
  const sub = parseSubscription(b?.subscription);
  if (!sub.ok) return sub;
  const w = parseWatch(b?.watch);
  if (!w.ok) return w;
  return { ok: true, value: { ...sub.value, ...w.value } };
}

const n = (x: number) => Math.round(x).toLocaleString("en-US");

/** The notification the `notify` function pushes when a watched price falls. Digits stay Western so figures can be checked. */
export function pushText(lang: AlertLang, p: { name: string; store: string; currency: string; was: number; now: number }): { title: string; body: string } {
  return lang === "ar"
    ? { title: "انخفاض في السعر", body: `${p.name} أصبح الآن ${n(p.now)} ${p.currency} في ${p.store}، بعدما كان ${n(p.was)}.` }
    : { title: "Price drop", body: `${p.name} is now ${n(p.now)} ${p.currency} at ${p.store}, down from ${n(p.was)}.` };
}

/** The page a notification opens. */
export const alertPath = (lang: AlertLang, slug: string) => `${lang === "ar" ? "/ar" : ""}/phones/${slug}/#prices`;
