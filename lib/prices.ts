// Local prices (Egypt, Saudi Arabia) and display currencies.
//
// Prices come from official brand stores only: scripts/update-prices.ts reads the structured price data
// (schema.org Offer) each store page publishes, on every build, for the pages listed in
// data/price-sources.ts. Exchange rates come from scripts/update-fx.ts. Both write dated snapshots
// (data/prices.ts, data/fx.ts); if a check fails, the last good figure is kept with its date.
// Price history (data/price-history.ts) comes from the Supabase `prices` function, which reads the same
// store pages once a day and keeps every reading; it is what price drops are measured against.
// Visitors' browsers never contact a store, a rate provider or Supabase for prices.
import { FX } from "../data/fx.ts";
import { PRICE_HISTORY } from "../data/price-history.ts";
import { PRICES } from "../data/prices.ts";
import type { PhoneData } from "./types.ts";

export const MARKETS = { EG: { name: "Egypt", currency: "EGP" }, SA: { name: "Saudi Arabia", currency: "SAR" } } as const;
export type Market = keyof typeof MARKETS;
export const CURRENCIES = ["USD", "SAR", "EGP"] as const;
export type Currency = (typeof CURRENCIES)[number];
export const MARKET_OF: Record<Exclude<Currency, "USD">, Market> = { SAR: "SA", EGP: "EG" };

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
  /** e.g. "256 GB | 12 GB" */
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
  return { was: series[i].price, now: x.price, since, lowest: series.every((h) => h.price >= x.price) };
}

/** Every configuration with a fresh tracked price (what alerts for watched prices compare against). */
export const PRICES_FRESH: LocalPrice[] = PRICES.filter((p) => ageDays(p.checked) <= MAX_PRICE_AGE_DAYS);

export const rateFor = (c: Exclude<Currency, "USD">): FxRate | null => FX[c] ?? null;

export function money(n: number, c: Currency) {
  return c === "USD" ? `$${Math.round(n).toLocaleString("en-US")}` : `${Math.round(n).toLocaleString("en-US")} ${c}`;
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
export function usdIn(usd: number, c: Currency, opts: { about?: boolean; round?: boolean } = {}) {
  const rate = c === "USD" ? null : rateFor(c);
  if (!rate) return `${opts.about ? "about " : ""}${money(usd, "USD")}`;
  const v = usd * rate.perUSD;
  return `≈ ${money(opts.round ? nice(v) : v, c)}`;
}

/** Why a converted figure is approximate, for a tooltip; empty in dollars. */
export function usdNote(c: Currency) {
  const rate = c === "USD" ? null : rateFor(c);
  return rate ? `US launch price converted at ${rate.perUSD} ${c}/USD (${rate.asOf}); not a local price` : "";
}

/** A price range's name in the visitor's currency, e.g. "Under ≈ 22,100 EGP". */
export function tierLabel(t: { label: string; min: number | null; max: number | null }, c: Currency) {
  if (c === "USD" || !rateFor(c) || (t.min === null && t.max === null)) return t.label;
  const at = (n: number) => usdIn(n, c, { round: true }).replace(/^≈ /, "");
  if (t.min === null) return `Under ≈ ${at(t.max as number)}`;
  if (t.max === null) return `≈ ${at(t.min)} and up`;
  return `≈ ${at(t.min)} – ${at(t.max)}`;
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
export function priceView(p: Pick<PhoneData, "identity" | "pricing">, c: Currency, prices = PRICES): PriceView {
  if (c === "USD")
    return { text: p.pricing.display, note: "", kind: p.pricing.launchPriceUSD === null ? "none" : "usd" };
  const market = MARKET_OF[c];
  const local = prices
    .filter((x) => x.slug === p.identity.slug && x.market === market && ageDays(x.checked) <= MAX_PRICE_AGE_DAYS)
    .sort((a, b) => Number(b.inStock) - Number(a.inStock) || a.price - b.price)[0];
  if (local)
    return {
      text: `From ${money(local.price, c)}`,
      note: `${local.store}, ${local.variant}${local.inStock ? "" : ", out of stock"} · checked ${local.checked}`,
      kind: "local",
      href: local.url,
      drop: priceDrop(local),
    };
  const rate = rateFor(c);
  const usd = p.pricing.launchPriceUSD;
  if (usd !== null && rate)
    return {
      text: `≈ ${money(usd * rate.perUSD, c)}`,
      note: `US launch price converted at ${rate.perUSD} ${c}/USD (${rate.asOf}); not a local price in ${MARKETS[market].name}`,
      kind: "converted",
    };
  return { text: `No ${MARKETS[market].name} price yet`, note: "", kind: "none" };
}
