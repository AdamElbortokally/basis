// Official store pages Basis checks for local prices. Official brand stores only, and only pages the
// store's robots.txt allows. Each page must publish schema.org Offer data; scripts/update-prices.ts reads
// the variants whose name starts with `match` followed by a storage size, so a page that also lists other
// models (Samsung's S26 page lists the S26, S26+ and S26 FE) only contributes the right phone's prices.
// Add a page only after opening it and confirming it shows that phone's price.
import type { Market } from "../lib/prices.ts";

export interface PriceSource {
  slug: string;
  market: Market;
  store: string;
  url: string;
  /** Exact model name as the store writes it. */
  match: string;
}

const samsung = (market: Market, path: string, list: [string, string][]): PriceSource[] =>
  list.map(([slug, match]) => ({
    slug,
    market,
    store: market === "EG" ? "Samsung Egypt" : "Samsung Saudi Arabia",
    url: `https://www.samsung.com/${market === "EG" ? "eg" : "sa_en"}/smartphones/${path}/buy/`,
    match,
  }));

export const PRICE_SOURCES: PriceSource[] = [
  ...samsung("EG", "galaxy-s26", [
    ["galaxy-s26", "Galaxy S26"],
    ["galaxy-s26-plus", "Galaxy S26+"],
    ["galaxy-s26-fe", "Galaxy S26 FE"],
  ]),
  ...samsung("EG", "galaxy-s26-ultra", [["galaxy-s26-ultra", "Galaxy S26 Ultra"]]),
  ...samsung("SA", "galaxy-s26", [
    ["galaxy-s26", "Galaxy S26"],
    ["galaxy-s26-plus", "Galaxy S26+"],
    ["galaxy-s26-fe", "Galaxy S26 FE"],
  ]),
  ...samsung("SA", "galaxy-s26-ultra", [["galaxy-s26-ultra", "Galaxy S26 Ultra"]]),
  ...samsung("SA", "galaxy-s25-ultra", [["galaxy-s25-ultra", "Galaxy S25 Ultra"]]),
  ...samsung("SA", "galaxy-z-fold8", [["galaxy-z-fold8", "Galaxy Z Fold8"]]),
  ...samsung("SA", "galaxy-z-flip8", [["galaxy-z-flip8", "Galaxy Z Flip8"]]),
];
