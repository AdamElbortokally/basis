// Whether a phone is officially sold in Egypt (eg) and Saudi Arabia (sa). Conservative by design.
//
// - "official": the brand's own site for that country shows this exact model. Either Basis already tracks that
//   brand-store page for prices (data/price-sources.ts; the source is that page and `checked` the last price
//   reading), or the product page on the brand's official country site was opened and confirmed on `checked`.
// - "not-sold": ONLY when the brand's official country site was opened, lists the brand's range and clearly lacks
//   the model; `note` must say so. Not used yet: no country site has been confirmed that way.
// - "grey-import": only with a cited source saying the model reaches the country unofficially. Not used yet.
// - "unknown": everything else, including a phone missing from this file. Unknown is not "not sold".
// A claim other than "unknown" needs `url` (a page that was opened) and `checked` (YYYY-MM-DD).
// scripts/validate.ts enforces the shape and cross-checks the tracked store pages. Listings get withdrawn, so
// re-open the pages when reviewing a phone.
export const AVAILABILITY_STATUSES = ["official", "grey-import", "not-sold", "unknown"] as const;
export type AvailabilityStatus = (typeof AVAILABILITY_STATUSES)[number];
export const AVAILABILITY_COUNTRIES = ["eg", "sa"] as const;
export type AvailabilityCountry = (typeof AVAILABILITY_COUNTRIES)[number];

export interface AvailabilityClaim {
  status: AvailabilityStatus;
  url?: string;
  checked?: string;
  note?: string;
}
export type PhoneAvailability = Partial<Record<AvailabilityCountry, AvailabilityClaim>>;

const T = "2026-10-27"; // last price reading from the tracked store pages
const D = "2026-11-04"; // product page opened for this entry
const official = (url: string, checked = D, note?: string): AvailabilityClaim => ({ status: "official", url, checked, ...(note ? { note } : {}) });

const sEg = "https://www.samsung.com/eg/smartphones/galaxy-s26/buy/";
const sSa = "https://www.samsung.com/sa_en/smartphones/galaxy-s26/buy/";
const ap = (m: string) => `https://www.apple.com/sa-en/shop/buy-iphone/${m}`;
const apEg = "Apple Egypt page titled iPhone 18 Pro and iPhone 18 Pro Max, with Buy links.";

export const AVAILABILITY: Record<string, PhoneAvailability> = {
  // Tracked official-store pages (data/price-sources.ts).
  "galaxy-s26": { eg: official(sEg, T), sa: official(sSa, T) },
  "galaxy-s26-plus": { eg: official(sEg, T), sa: official(sSa, T) },
  "galaxy-s26-fe": { eg: official(sEg, T), sa: official(sSa, T) },
  "galaxy-s26-ultra": {
    eg: official("https://www.samsung.com/eg/smartphones/galaxy-s26-ultra/buy/", T),
    sa: official("https://www.samsung.com/sa_en/smartphones/galaxy-s26-ultra/buy/", T),
  },
  "galaxy-s25-ultra": { sa: official("https://www.samsung.com/sa_en/smartphones/galaxy-s25-ultra/buy/", T) },
  "galaxy-z-fold8": {
    eg: official("https://www.samsung.com/eg/smartphones/galaxy-z-fold8/", D, "Product page on Samsung Egypt with pre-order and buy buttons."),
    sa: official("https://www.samsung.com/sa_en/smartphones/galaxy-z-fold8/buy/", T),
  },
  "galaxy-z-flip8": { sa: official("https://www.samsung.com/sa_en/smartphones/galaxy-z-flip8/buy/", T) },
  "iphone-18-pro": { eg: official("https://www.apple.com/eg/iphone-18-pro/", D, apEg), sa: official(ap("iphone-18-pro"), T) },
  "iphone-18-pro-max": { eg: official("https://www.apple.com/eg/iphone-18-pro/", D, apEg), sa: official(ap("iphone-18-pro"), T) },
  "iphone-17e": { eg: official("https://www.apple.com/eg/iphone-17e/", D, "Apple Egypt iPhone 17e page, with Buy links."), sa: official(ap("iphone-17e"), T) },
  "honor-600": {
    eg: official("https://www.honor.com/eg/phones/honor-600/", D, "Product page on the official Honor Egypt site."),
    sa: official("https://www.honor.com/sa-en/phones/honor-600/buy/", T),
  },
  "honor-600-pro": {
    eg: official("https://www.honor.com/eg/phones/honor-600-pro/", D, "Product page on the official Honor Egypt site."),
    sa: official("https://www.honor.com/sa-en/phones/honor-600-pro/buy/", T),
  },
  "oppo-reno16": { sa: official("https://www.oppo.com/sa-en/product/reno16-5g.P.P1100991", T) },
  "oppo-reno16-pro": { sa: official("https://www.oppo.com/sa-en/product/reno16-pro.P.P1100992", T) },
  // Product pages opened on the brand's own country site.
  "galaxy-a57": { sa: official("https://www.samsung.com/sa_en/smartphones/galaxy-a/galaxy-a57-5g/buy/", D, "Buy page on Samsung Saudi Arabia.") },
  "galaxy-a37": { sa: official("https://www.samsung.com/sa_en/smartphones/galaxy-a/galaxy-a37-5g/buy/", D, "Buy page on Samsung Saudi Arabia.") },
  "vivo-v70": { sa: official("https://www.vivo.com/sa/en/products/v70", D, "Product page on vivo Saudi Arabia with a Buy now button.") },
  "vivo-v70-fe": { sa: official("https://www.vivo.com/sa/en/products/v70-fe", D, "Product page on vivo Saudi Arabia with a Buy now button.") },
  "realme-16-pro-plus": {
    eg: official("https://www.realme.com/eg/realme-16-pro-plus-5g", D, "Product page on realme Egypt with a Buy now button."),
    sa: official("https://www.realme.com/sa-en/realme-16-pro-plus-5g", D, "Product page on realme Saudi Arabia with a Buy Now button."),
  },
  "tecno-camon-50-ultra": { eg: official("https://www.tecno-mobile.com/eg/phones/product-detail/product/camon-50-ultra-5g/", D, "Product page on TECNO Egypt (it links to a store locator).") },
};
