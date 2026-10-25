// Local prices (Egypt, Saudi Arabia) and display currencies.
//
// Prices come from official brand stores only: scripts/update-prices.ts reads the structured price data
// (schema.org Offer) each store page publishes, on every build, for the pages listed in
// data/price-sources.ts. Exchange rates come from scripts/update-fx.ts. Both write dated snapshots
// (data/prices.ts, data/fx.ts); if a check fails, the last good figure is kept with its date.
// Visitors' browsers never contact a store or a rate provider.
import { FX } from "../data/fx.ts";
import { PRICES } from "../data/prices.ts";
import type { PhoneData } from "./types.ts";

export const MARKETS = { EG: { name: "Egypt", currency: "EGP" }, SA: { name: "Saudi Arabia", currency: "SAR" } } as const;
export type Market = keyof typeof MARKETS;
export const CURRENCIES = ["USD", "SAR", "EGP"] as const;
export type Currency = (typeof CURRENCIES)[number];
export const MARKET_OF: Record<Exclude<Currency, "USD">, Market> = { SAR: "SA", EGP: "EG" };

export interface LocalPrice {
  slug: string;
  market: Market;
  store: string;
  url: string;
  /** Lowest in-stock configuration on the page, or the lowest listed if none is in stock. */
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

export const rateFor = (c: Exclude<Currency, "USD">): FxRate | null => FX[c] ?? null;

export function money(n: number, c: Currency) {
  return c === "USD" ? `$${Math.round(n).toLocaleString("en-US")}` : `${Math.round(n).toLocaleString("en-US")} ${c}`;
}

export interface PriceView {
  /** Main text, e.g. "53,550 EGP". */
  text: string;
  /** Short explanation shown under or after it. */
  note: string;
  kind: "usd" | "local" | "converted" | "none";
  href?: string;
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
