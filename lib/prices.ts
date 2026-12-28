// Local prices (Egypt, Saudi Arabia) and display currencies.
//
// Prices come from official brand stores only: scripts/update-prices.ts reads the structured price data
// each store publishes (schema.org Offer data, or the store's own product data its page embeds or loads;
// readers in lib/offers.ts), on every build, for the pages listed in data/price-sources.ts. Exchange
// rates come from scripts/update-fx.ts. Both write dated snapshots (data/prices.ts, data/fx.ts); if a
// check fails, the last good figure is kept with its date.
// Price history (data/price-history.ts) comes from the Supabase `prices` function, which reads the same
// store pages once a day and keeps every reading; it is what price drops are measured against.
// Visitors' browsers never contact a store, a rate provider or Supabase for prices.
import { FX } from "../data/fx.ts";
import { t, type Locale } from "./i18n.ts";
import { PRICE_HISTORY } from "../data/price-history.ts";
import { PRICES } from "../data/prices.ts";
import { PRICE_SOURCES, type PriceSource } from "../data/price-sources.ts";
import { localValueRanking } from "./scoring.ts";
import type { PhoneData } from "./types.ts";

export const MARKETS = { EG: { name: "Egypt", currency: "EGP" }, SA: { name: "Saudi Arabia", currency: "SAR" } } as const;
export type Market = keyof typeof MARKETS;
export const CURRENCIES = ["USD", "EGP", "SAR", "AED", "KWD", "QAR"] as const;
export type Currency = (typeof CURRENCIES)[number];
export type LocalCurrency = Exclude<Currency, "USD">;

/**
 * The countries a visitor can pick. The currency follows the country. `market` is set only where Basis reads
 * official-store prices (MARKETS); elsewhere prices are the US launch price converted at the dated rate.
 */
export const COUNTRIES = {
  EG: { name: "Egypt", currency: "EGP", market: "EG" },
  SA: { name: "Saudi Arabia", currency: "SAR", market: "SA" },
  AE: { name: "United Arab Emirates", currency: "AED", market: null },
  KW: { name: "Kuwait", currency: "KWD", market: null },
  QA: { name: "Qatar", currency: "QAR", market: null },
} as const satisfies Record<string, { name: string; currency: LocalCurrency; market: Market | null }>;
export type Country = keyof typeof COUNTRIES;
export const COUNTRY_CODES = Object.keys(COUNTRIES) as Country[];
export const COUNTRY_OF: Record<LocalCurrency, Country> = { EGP: "EG", SAR: "SA", AED: "AE", KWD: "KW", QAR: "QA" };
export const MARKET_OF: Record<LocalCurrency, Market | null> = { EGP: "EG", SAR: "SA", AED: null, KWD: null, QAR: null };

/** Daily price readings recorded by the Supabase `prices` function (public, read at build time). */
export const HISTORY_URL = "https://kyerqqlwkusedouyhkex.supabase.co/functions/v1/prices";

/** One configuration (e.g. 256 GB) of a phone at one official store. */
export interface LocalPrice {
  slug: string;
  market: Market;
  store: string;
  url: string;
  price: number;
  currency: "EGP" | "SAR";
  /** e.g. "256 GB | 12 GB"; empty for a sold-out phone whose store no longer states the memory size. */
  variant: string;
  inStock: boolean;
  /** When this figure was last read from the store (YYYY-MM-DD). */
  checked: string;
}

export interface FxRate {
  perUSD: number;
  /** Date the provider's rate is for (YYYY-MM-DD). */
  asOf: string;
  source: string;
  url: string;
}

/** A tracked price older than this is not shown: a stale "live" price is worse than none. */
export const MAX_PRICE_AGE_DAYS = 21;

/**
 * Age is measured from the most recent price check, not the visitor's clock: a page built weeks ago must
 * show the same prices in the browser as in its HTML. A store that keeps failing while others update ages out.
 */
const LATEST = PRICES.reduce((m, p) => (p.checked > m ? p.checked : m), "");
const ageDays = (d: string, latest = LATEST) => (new Date(`${latest}T00:00:00Z`).getTime() - new Date(`${d}T00:00:00Z`).getTime()) / 86_400_000;

/** Fresh tracked prices for a phone in one market, cheapest first. */
export function localPrices(slug: string, market: Market): LocalPrice[] {
  return PRICES.filter((p) => p.slug === slug && p.market === market && ageDays(p.checked) <= MAX_PRICE_AGE_DAYS).sort(
    (a, b) => Number(b.inStock) - Number(a.inStock) || a.price - b.price,
  );
}

/** A price drop is flagged for this many days after it happens. */
export const DROP_SHOW_DAYS = 14;
/** The higher reading must be at most this many days before the lower one, so a gap in the readings (none were
 * saved from 28 Oct to 24 Nov 2026) is never reported as a drop "since" the first day after it. */
export const DROP_MAX_GAP_DAYS = 7;

export interface PriceDrop {
  was: number;
  now: number;
  /** First day the lower price was seen (YYYY-MM-DD). */
  since: string;
  /** Lowest price Basis has recorded for this configuration at this store. */
  lowest: boolean;
}

const sameItem = (a: LocalPrice, b: LocalPrice) => a.slug === b.slug && a.market === b.market && a.url === b.url && a.variant === b.variant;

/** Every recorded reading of this configuration at this store, oldest first, ending with the current one. */
export function priceSeries(x: LocalPrice, history = PRICE_HISTORY): LocalPrice[] {
  const series = history.filter((h) => sameItem(h, x) && h.checked < x.checked).sort((a, b) => a.checked.localeCompare(b.checked));
  return [...series, x];
}

/**
 * Whether this price fell recently: the last reading at a different price was higher, and the lower price
 * was first seen within DROP_SHOW_DAYS of the latest check. Only the same configuration at the same store
 * is compared, so a cheaper storage size coming back in stock is never called a drop.
 */
export function priceDrop(x: LocalPrice, history = PRICE_HISTORY): PriceDrop | null {
  const series = priceSeries(x, history);
  let i = series.length - 1;
  while (i >= 0 && series[i].price === x.price) i--;
  if (i < 0 || series[i].price <= x.price) return null;
  const since = series[i + 1].checked;
  if (ageDays(since) > DROP_SHOW_DAYS) return null;
  if ((Date.parse(since) - Date.parse(series[i].checked)) / 86_400_000 > DROP_MAX_GAP_DAYS) return null;
  return { was: series[i].price, now: x.price, since, lowest: series.every((h) => h.price >= x.price) };
}

/** "Is today's price a good price?" needs this many days of readings, with no gap longer than DROP_MAX_GAP_DAYS. */
export const VERDICT_DAYS = 30;

export type PriceVerdict =
  | { kind: "judged"; low: number; high: number; lowest: boolean; days: number }
  | { kind: "too-soon"; since: string; days: number; gap: { from: string; to: string } | null };

const dayGap = (a: string, b: string) => (Date.parse(b) - Date.parse(a)) / 86_400_000;

/**
 * Whether Basis can say how today's price compares with the last VERDICT_DAYS days at this store. It judges
 * only when readings reach back that far and none of the gaps between them in that window is longer than
 * DROP_MAX_GAP_DAYS; otherwise it says when recording began and shows the longest gap, never a guess.
 */
export function priceVerdict(x: LocalPrice, history = PRICE_HISTORY): PriceVerdict {
  const series = priceSeries(x, history);
  const start = new Date(Date.parse(x.checked) - VERDICT_DAYS * 86_400_000).toISOString().slice(0, 10);
  let gap: { from: string; to: string } | null = null;
  for (let i = 1; i < series.length; i++)
    if (dayGap(series[i - 1].checked, series[i].checked) > DROP_MAX_GAP_DAYS && (!gap || dayGap(series[i - 1].checked, series[i].checked) > dayGap(gap.from, gap.to)))
      gap = { from: series[i - 1].checked, to: series[i].checked };
  const days = new Set(series.map((h) => h.checked)).size;
  const anchor = series.filter((h) => h.checked <= start).pop();
  const window = series.filter((h) => h.checked >= start);
  const windowGap = [anchor, ...window].filter(Boolean).some((h, i, a) => i > 0 && dayGap(a[i - 1]!.checked, h!.checked) > DROP_MAX_GAP_DAYS);
  if (!anchor || windowGap) return { kind: "too-soon", since: series[0].checked, days, gap };
  const prices = [anchor, ...window].map((h) => h!.price);
  const low = Math.min(...prices), high = Math.max(...prices);
  return { kind: "judged", low, high, lowest: x.price <= low, days: new Set(window.map((h) => h.checked)).size };
}

/** Every configuration with a fresh tracked price (what alerts for watched prices compare against). */
export const PRICES_FRESH: LocalPrice[] = PRICES.filter((p) => ageDays(p.checked) <= MAX_PRICE_AGE_DAYS);

/** A phone's official-store page in one market, as listed in data/price-sources.ts. */
export interface OfficialListing {
  market: Market;
  store: string;
  url: string;
  /** Most recent day a price was read from that page (any age), or null if none has been read yet. */
  checked: string | null;
}

/**
 * Whether Basis has an official brand-store page for this phone in this market: only from
 * data/price-sources.ts (never from free-text notes), even when there is no current price. null means
 * Basis has not found one, which is not the same as the phone not being sold there.
 */
export function officialListing(slug: string, market: Market, sources: PriceSource[] = PRICE_SOURCES, prices: LocalPrice[] = PRICES): OfficialListing | null {
  const source = sources.find((s) => s.slug === slug && s.market === market);
  if (!source) return null;
  const checked = prices.filter((p) => p.slug === slug && p.market === market).reduce<string | null>((m, p) => (m === null || p.checked > m ? p.checked : m), null);
  return { market, store: source.store, url: source.url, checked };
}

/** The availability line for a phone page: careful wording, never "not sold in". */
export function listingText(p: Pick<PhoneData, "identity">, market: Market, locale: Locale = "en", date: (d: string) => string = (d) => d): string {
  const l = officialListing(p.identity.slug, market);
  const country = t(locale, MARKETS[market].name);
  if (!l) return t(locale, "Basis has not found an official listing in {country}.", { country });
  return l.checked
    ? t(locale, "Listed on the official {brand} store in {country} (checked {date}).", { brand: p.identity.brand, country, date: date(l.checked) })
    : t(locale, "Listed on the official {brand} store in {country}.", { brand: p.identity.brand, country });
}

/**
 * Value at local prices for one market: fresh official prices only, converted to dollars at the dated rate in
 * data/fx.ts (see localValueRanking in lib/scoring.ts). `rate` is null when no rate is held, and then nothing ranks.
 */
export function localValue(phones: PhoneData[], market: Market, prices: LocalPrice[] = PRICES_FRESH) {
  const currency = MARKETS[market].currency;
  const rate = FX[currency] ?? null;
  const rows = rate ? localValueRanking(phones, prices.filter((p) => p.market === market), rate.perUSD) : { ranked: [], unscored: [] };
  return { currency, rate, ...rows };
}

export const rateFor = (c: LocalCurrency): FxRate | null => FX[c] ?? null;

const CURRENCY_AR: Record<LocalCurrency, string> = { EGP: "جنيه", SAR: "ريال", AED: "درهم", KWD: "دينار", QAR: "ريال قطري" };

/** "$549", "76,490 EGP"; in Arabic "76,490 جنيه" (digits stay Western so figures can be checked). */
export function money(n: number, c: Currency, locale: Locale = "en") {
  const v = Math.round(n).toLocaleString("en-US");
  if (c === "USD") return `$${v}`;
  return `${v} ${locale === "ar" ? CURRENCY_AR[c] : c}`;
}

/** Rounds to three significant figures, for range edges (22,113 → 22,100). */
const nice = (n: number) => {
  const step = 10 ** Math.max(0, Math.floor(Math.log10(Math.abs(n))) - 2);
  return Math.round(n / step) * step;
};

/**
 * A US-dollar figure in the visitor's currency: "$549" in dollars, otherwise "≈ 30,350 EGP" converted at
 * the dated rate. Used where Basis's figure is a US launch price (ranges, savings, price gaps), which has
 * no local equivalent. `about` marks a USD figure that is itself converted from a non-US launch price.
 */
export function usdIn(usd: number, c: Currency, opts: { about?: boolean; round?: boolean } = {}, locale: Locale = "en") {
  const rate = c === "USD" ? null : rateFor(c);
  if (!rate) return opts.about ? t(locale, "about {price}", { price: money(usd, "USD") }) : money(usd, "USD");
  const v = usd * rate.perUSD;
  return `≈ ${money(opts.round ? nice(v) : v, c, locale)}`;
}

/** Why a converted figure is approximate, for a tooltip; empty in dollars. */
export function usdNote(c: Currency, locale: Locale = "en") {
  const rate = c === "USD" ? null : rateFor(c);
  return rate ? t(locale, "US launch price converted at {rate} {c}/USD ({asOf}); not a local price", { rate: String(rate.perUSD), c, asOf: rate.asOf }) : "";
}

/** A price range's name in the visitor's currency, e.g. "Under ≈ 22,100 EGP". */
export function tierLabel(tier: { label: string; min: number | null; max: number | null }, c: Currency, locale: Locale = "en") {
  if (c === "USD" || !rateFor(c) || (tier.min === null && tier.max === null)) return t(locale, tier.label);
  const at = (n: number) => usdIn(n, c, { round: true }, locale).replace(/^≈ /, "");
  if (tier.min === null) return t(locale, "Under ≈ {price}", { price: at(tier.max as number) });
  if (tier.max === null) return t(locale, "≈ {price} and up", { price: at(tier.min) });
  return `≈ ${at(tier.min)} – ${at(tier.max)}`;
}

export interface PriceView {
  /** Main text, e.g. "53,550 EGP". */
  text: string;
  /** Short explanation shown under or after it. */
  note: string;
  kind: "usd" | "local" | "converted" | "none";
  href?: string;
  drop?: PriceDrop | null;
}

/**
 * What to show for a phone in the visitor's currency: a tracked local price when there is a fresh one,
 * otherwise the US launch price converted at a dated rate and labelled as such.
 */
export function priceView(p: Pick<PhoneData, "identity" | "pricing">, c: Currency, prices = PRICES, locale: Locale = "en"): PriceView {
  if (c === "USD")
    return { text: p.pricing.display, note: "", kind: p.pricing.launchPriceUSD === null ? "none" : "usd" };
  const market = MARKET_OF[c];
  const country = t(locale, COUNTRIES[COUNTRY_OF[c]].name);
  const local = market
    ? prices
        .filter((x) => x.slug === p.identity.slug && x.market === market && ageDays(x.checked) <= MAX_PRICE_AGE_DAYS)
        .sort((a, b) => Number(b.inStock) - Number(a.inStock) || a.price - b.price)[0]
    : undefined;
  if (local)
    return {
      text: t(locale, "From {price}", { price: money(local.price, c, locale) }),
      note: `${t(locale, local.store)}${local.variant ? `, ${local.variant}` : ""}${local.inStock ? "" : t(locale, ", out of stock")} · ${t(locale, "checked {date}", { date: local.checked })}`,
      kind: "local",
      href: local.url,
      drop: priceDrop(local),
    };
  const rate = rateFor(c);
  const usd = p.pricing.launchPriceUSD;
  if (usd !== null && rate)
    return {
      text: `≈ ${money(usd * rate.perUSD, c, locale)}`,
      note: t(locale, "US launch price converted at {rate} {c}/USD ({asOf}); not a local price in {country}", {
        rate: String(rate.perUSD),
        c,
        asOf: rate.asOf,
        country,
      }),
      kind: "converted",
    };
  return { text: t(locale, "No {country} price yet", { country }), note: "", kind: "none" };
}
