// Where else a phone is sold, beyond the official brand stores Basis reads prices from (data/price-sources.ts).
//
// LINK ONLY. Basis reads no price from these retailers and shows none: OFFICIAL_STORES in lib/offers.ts stays
// official-brand-stores-only, and Amazon refuses automated reads anyway. A link goes in here only after the product
// page was opened and confirmed to be that exact model and storage, sold or fulfilled by the retailer in that
// country (note the date in `checked`). Links go stale when a listing is withdrawn: re-open them when you review a
// phone, and update or remove any that no longer match. scripts/validate.ts enforces the shape below.
import type { COUNTRIES } from "../lib/prices.ts";

export type SellerCountry = keyof typeof COUNTRIES;

export interface SellerLink {
  slug: string;
  country: SellerCountry;
  seller: "Amazon";
  /** The store's own name, shown to the visitor. */
  store: string;
  /** The product page, with no tracking or referral parameters. */
  url: string;
  /** The configuration that was confirmed, e.g. "256GB". */
  variant: string;
  /** The day the page was opened and confirmed (YYYY-MM-DD). */
  checked: string;
}

/** The product pages each retailer may be linked on, per country. */
export const SELLER_URL: Record<SellerLink["seller"], Partial<Record<SellerCountry, RegExp>>> = {
  Amazon: {
    EG: /^https:\/\/www\.amazon\.eg\/dp\/[A-Z0-9]{10}$/,
    SA: /^https:\/\/www\.amazon\.sa\/dp\/[A-Z0-9]{10}$/,
    AE: /^https:\/\/www\.amazon\.ae\/dp\/[A-Z0-9]{10}$/,
  },
};

export const SELLER_LINKS: SellerLink[] = [
  // Galaxy S26 Ultra, 256 GB, 12 GB RAM (Cobalt Violet listing; other colours are on the same page). Each page was
  // opened: title says 256GB / 12GB RAM, brand Samsung, local version, shipped by or fulfilled by Amazon.
  { slug: "galaxy-s26-ultra", country: "EG", seller: "Amazon", store: "Amazon.eg", url: "https://www.amazon.eg/dp/B0GQC47HKT", variant: "256GB", checked: "2026-11-03" },
  { slug: "galaxy-s26-ultra", country: "SA", seller: "Amazon", store: "Amazon.sa", url: "https://www.amazon.sa/dp/B0GQC47HKT", variant: "256GB", checked: "2026-11-03" },
  { slug: "galaxy-s26-ultra", country: "AE", seller: "Amazon", store: "Amazon.ae", url: "https://www.amazon.ae/dp/B0GQC47HKT", variant: "256GB", checked: "2026-11-03" },
];

export const sellerLinks = (slug: string): SellerLink[] => SELLER_LINKS.filter((x) => x.slug === slug);
