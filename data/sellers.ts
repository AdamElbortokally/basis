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
  // Galaxy S25 Ultra, 256 GB, 12 GB RAM (Titanium listings; other colours have their own pages). Each page was opened: title shows the model and storage, brand store is the phone's brand,
  // shipped or sold by Amazon on that country's own store, add-to-cart available.
  { slug: "galaxy-s25-ultra", country: "EG", seller: "Amazon", store: "Amazon.eg", url: "https://www.amazon.eg/dp/B0DSLS4MN7", variant: "256GB", checked: "2026-11-03" },
  { slug: "galaxy-s25-ultra", country: "SA", seller: "Amazon", store: "Amazon.sa", url: "https://www.amazon.sa/dp/B0F5X4Y2H2", variant: "256GB", checked: "2026-11-03" },
  { slug: "galaxy-s25-ultra", country: "AE", seller: "Amazon", store: "Amazon.ae", url: "https://www.amazon.ae/dp/B0DSLS4MN7", variant: "256GB", checked: "2026-11-03" },
  // Galaxy S26, 256 GB, 12 GB RAM. Each page was opened: title shows the model and storage, brand store is the phone's brand,
  // shipped or sold by Amazon on that country's own store, add-to-cart available.
  { slug: "galaxy-s26", country: "EG", seller: "Amazon", store: "Amazon.eg", url: "https://www.amazon.eg/dp/B0GQCDS2YC", variant: "256GB", checked: "2026-11-03" },
  { slug: "galaxy-s26", country: "SA", seller: "Amazon", store: "Amazon.sa", url: "https://www.amazon.sa/dp/B0GNJY9K1Z", variant: "256GB", checked: "2026-11-03" },
  { slug: "galaxy-s26", country: "AE", seller: "Amazon", store: "Amazon.ae", url: "https://www.amazon.ae/dp/B0GNJY9K1Z", variant: "256GB", checked: "2026-11-03" },
  // Galaxy S26+, 256 GB, 12 GB RAM. Each page was opened: title shows the model and storage, brand store is the phone's brand,
  // shipped or sold by Amazon on that country's own store, add-to-cart available.
  { slug: "galaxy-s26-plus", country: "EG", seller: "Amazon", store: "Amazon.eg", url: "https://www.amazon.eg/dp/B0GQCB3GLH", variant: "256GB", checked: "2026-11-03" },
  { slug: "galaxy-s26-plus", country: "SA", seller: "Amazon", store: "Amazon.sa", url: "https://www.amazon.sa/dp/B0GNJG3RVB", variant: "256GB", checked: "2026-11-03" },
  { slug: "galaxy-s26-plus", country: "AE", seller: "Amazon", store: "Amazon.ae", url: "https://www.amazon.ae/dp/B0GNJG3RVB", variant: "256GB", checked: "2026-11-03" },
  // Galaxy A57 5G, 256 GB, 8 GB RAM (no Amazon-sold listing on Amazon.ae at check time). Each page was opened: title shows the model and storage, brand store is the phone's brand,
  // shipped or sold by Amazon on that country's own store, add-to-cart available.
  { slug: "galaxy-a57", country: "EG", seller: "Amazon", store: "Amazon.eg", url: "https://www.amazon.eg/dp/B0GSVQJ1XX", variant: "256GB", checked: "2026-11-03" },
  { slug: "galaxy-a57", country: "SA", seller: "Amazon", store: "Amazon.sa", url: "https://www.amazon.sa/dp/B0GSVQMB9P", variant: "256GB", checked: "2026-11-03" },
  // Galaxy A37 5G, 256 GB, 8 GB RAM. Each page was opened: title shows the model and storage, brand store is the phone's brand,
  // shipped or sold by Amazon on that country's own store, add-to-cart available.
  { slug: "galaxy-a37", country: "EG", seller: "Amazon", store: "Amazon.eg", url: "https://www.amazon.eg/dp/B0GSVZW9NL", variant: "256GB", checked: "2026-11-03" },
  { slug: "galaxy-a37", country: "SA", seller: "Amazon", store: "Amazon.sa", url: "https://www.amazon.sa/dp/B0GSVV759C", variant: "256GB", checked: "2026-11-03" },
  { slug: "galaxy-a37", country: "AE", seller: "Amazon", store: "Amazon.ae", url: "https://www.amazon.ae/dp/B0GSVV759C", variant: "256GB", checked: "2026-11-03" },
  // Galaxy Z Flip8, 256 GB, 12 GB RAM (none found on Amazon.eg). Each page was opened: title shows the model and storage, brand store is the phone's brand,
  // shipped or sold by Amazon on that country's own store, add-to-cart available.
  { slug: "galaxy-z-flip8", country: "SA", seller: "Amazon", store: "Amazon.sa", url: "https://www.amazon.sa/dp/B0H8VB1YDR", variant: "256GB", checked: "2026-11-03" },
  { slug: "galaxy-z-flip8", country: "AE", seller: "Amazon", store: "Amazon.ae", url: "https://www.amazon.ae/dp/B0H8VB1YDR", variant: "256GB", checked: "2026-11-03" },
  // Galaxy Z Fold8, 256 GB, 12 GB RAM (Amazon.sa listing temporarily unavailable; Amazon.eg only had Buds bundles). Each page was opened: title shows the model and storage, brand store is the phone's brand,
  // shipped or sold by Amazon on that country's own store, add-to-cart available.
  { slug: "galaxy-z-fold8", country: "AE", seller: "Amazon", store: "Amazon.ae", url: "https://www.amazon.ae/dp/B0H952XSYR", variant: "256GB", checked: "2026-11-03" },
  // iPhone 17 Pro Max, 256 GB. Each page was opened: title shows the model and storage, brand store is the phone's brand,
  // shipped or sold by Amazon on that country's own store, add-to-cart available.
  { slug: "iphone-17-pro-max", country: "EG", seller: "Amazon", store: "Amazon.eg", url: "https://www.amazon.eg/dp/B0FQFK93TR", variant: "256GB", checked: "2026-11-03" },
  { slug: "iphone-17-pro-max", country: "SA", seller: "Amazon", store: "Amazon.sa", url: "https://www.amazon.sa/dp/B0FQG24QM8", variant: "256GB", checked: "2026-11-03" },
  { slug: "iphone-17-pro-max", country: "AE", seller: "Amazon", store: "Amazon.ae", url: "https://www.amazon.ae/dp/B0FQFLYVYH", variant: "256GB", checked: "2026-11-03" },
  // iPhone 17 Pro, 256 GB. Each page was opened: title shows the model and storage, brand store is the phone's brand,
  // shipped or sold by Amazon on that country's own store, add-to-cart available.
  { slug: "iphone-17-pro", country: "EG", seller: "Amazon", store: "Amazon.eg", url: "https://www.amazon.eg/dp/B0FQFL2G9X", variant: "256GB", checked: "2026-11-03" },
  { slug: "iphone-17-pro", country: "SA", seller: "Amazon", store: "Amazon.sa", url: "https://www.amazon.sa/dp/B0FQFT8RC6", variant: "256GB", checked: "2026-11-03" },
  { slug: "iphone-17-pro", country: "AE", seller: "Amazon", store: "Amazon.ae", url: "https://www.amazon.ae/dp/B0FQG9K4GY", variant: "256GB", checked: "2026-11-03" },
  // iPhone 17e, 256 GB (Amazon.sa listing temporarily unavailable). Each page was opened: title shows the model and storage, brand store is the phone's brand,
  // shipped or sold by Amazon on that country's own store, add-to-cart available.
  { slug: "iphone-17e", country: "EG", seller: "Amazon", store: "Amazon.eg", url: "https://www.amazon.eg/dp/B0GQW83RCK", variant: "256GB", checked: "2026-11-03" },
  { slug: "iphone-17e", country: "AE", seller: "Amazon", store: "Amazon.ae", url: "https://www.amazon.ae/dp/B0GQVF9R1G", variant: "256GB", checked: "2026-11-03" },
  // iPhone 18 Pro Max, 256 GB (Amazon.sa temporarily unavailable; Amazon.eg listing not sold by Amazon). Each page was opened: title shows the model and storage, brand store is the phone's brand,
  // shipped or sold by Amazon on that country's own store, add-to-cart available.
  { slug: "iphone-18-pro-max", country: "AE", seller: "Amazon", store: "Amazon.ae", url: "https://www.amazon.ae/dp/B0HJB2JM1G", variant: "256GB", checked: "2026-11-03" },
  // Honor 600 5G, 12 GB RAM + 256 GB; one ASIN on all three stores. Each page was opened: title shows the model and storage, brand store is the phone's brand,
  // shipped or sold by Amazon on that country's own store, add-to-cart available.
  { slug: "honor-600", country: "EG", seller: "Amazon", store: "Amazon.eg", url: "https://www.amazon.eg/dp/B0GZCJP7D2", variant: "256GB", checked: "2026-11-03" },
  { slug: "honor-600", country: "SA", seller: "Amazon", store: "Amazon.sa", url: "https://www.amazon.sa/dp/B0GZCJP7D2", variant: "256GB", checked: "2026-11-03" },
  { slug: "honor-600", country: "AE", seller: "Amazon", store: "Amazon.ae", url: "https://www.amazon.ae/dp/B0GZCJP7D2", variant: "256GB", checked: "2026-11-03" },
  // OPPO Reno16 5G, 12 GB RAM + 256 GB (none on Amazon.ae at check time). Each page was opened: title shows the model and storage, brand store is the phone's brand,
  // shipped or sold by Amazon on that country's own store, add-to-cart available.
  { slug: "oppo-reno16", country: "EG", seller: "Amazon", store: "Amazon.eg", url: "https://www.amazon.eg/dp/B0H9YH8N3R", variant: "256GB", checked: "2026-11-03" },
  { slug: "oppo-reno16", country: "SA", seller: "Amazon", store: "Amazon.sa", url: "https://www.amazon.sa/dp/B0H9L21FFS", variant: "256GB", checked: "2026-11-03" },
  // vivo V70 5G, 12 GB RAM + 256 GB. Each page was opened: title shows the model and storage, brand store is the phone's brand,
  // shipped or sold by Amazon on that country's own store, add-to-cart available.
  { slug: "vivo-v70", country: "EG", seller: "Amazon", store: "Amazon.eg", url: "https://www.amazon.eg/dp/B0H3QLZHF1", variant: "256GB", checked: "2026-11-03" },
  { slug: "vivo-v70", country: "SA", seller: "Amazon", store: "Amazon.sa", url: "https://www.amazon.sa/dp/B0GLH2Z931", variant: "256GB", checked: "2026-11-03" },
  { slug: "vivo-v70", country: "AE", seller: "Amazon", store: "Amazon.ae", url: "https://www.amazon.ae/dp/B0GLH2Z931", variant: "256GB", checked: "2026-11-03" },
  // vivo V70 FE, 8 GB RAM + 256 GB (no Amazon-sold listing on Amazon.sa at check time). Each page was opened: title shows the model and storage, brand store is the phone's brand,
  // shipped or sold by Amazon on that country's own store, add-to-cart available.
  { slug: "vivo-v70-fe", country: "EG", seller: "Amazon", store: "Amazon.eg", url: "https://www.amazon.eg/dp/B0H3QLF8JY", variant: "256GB", checked: "2026-11-03" },
  { slug: "vivo-v70-fe", country: "AE", seller: "Amazon", store: "Amazon.ae", url: "https://www.amazon.ae/dp/B0GL4XFKCZ", variant: "256GB", checked: "2026-11-03" },
  // Xiaomi 17 Ultra, 16 GB RAM + 512 GB (none Amazon-sold on Amazon.eg). Each page was opened: title shows the model and storage, brand store is the phone's brand,
  // shipped or sold by Amazon on that country's own store, add-to-cart available.
  { slug: "xiaomi-17-ultra", country: "SA", seller: "Amazon", store: "Amazon.sa", url: "https://www.amazon.sa/dp/B0GKQNPPS1", variant: "512GB", checked: "2026-11-03" },
  { slug: "xiaomi-17-ultra", country: "AE", seller: "Amazon", store: "Amazon.ae", url: "https://www.amazon.ae/dp/B0GN3ND4DV", variant: "512GB", checked: "2026-11-03" },
];

export const sellerLinks = (slug: string): SellerLink[] => SELLER_LINKS.filter((x) => x.slug === slug);
