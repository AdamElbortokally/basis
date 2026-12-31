// Whether a phone is officially sold in Egypt (eg) and Saudi Arabia (sa). Conservative by design.
//
// - "official": the brand's own site for that country shows this exact model. Either Basis already tracks that
//   brand-store page for prices (data/price-sources.ts; the source is that page and `checked` the last price
//   reading), or the product page on the brand's official country site was opened and confirmed on `checked`.
// - "not-sold": ONLY when the brand's official country site was opened, lists the brand's range and clearly lacks
//   the model; `note` must say so. Not used yet: no country site has been confirmed that way.
// - "grey-import": only with a cited source saying the model reaches the country unofficially. Not used yet.
// - Apple Egypt, Honor 600 Pro Egypt and TECNO Camon 50 Ultra Egypt were left unknown on purpose: Apple has no online
//   store in Egypt (data/price-sources.ts), and the other two pages have no buy button, only a store locator.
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
const R = "2026-11-22"; // Samsung Egypt pages opened and read with the price reader (round 3)
const B3 = "2026-12-16"; // batch B3 pages opened
const B3B = "2026-12-20"; // batch B3 pages opened on 2026-12-20
const B4 = "2026-12-16"; // batch B4 product pages opened
const B4B = "2026-12-20"; // batch B4 product pages opened in the second session
const B1 = "2026-12-16"; // Samsung EG/SA product pages opened for the December 2026 batch
const O1 = "2026-12-28"; // OPPO's Egyptian store product pages opened (tracked in data/price-sources.ts)
const official = (url: string, checked = D, note?: string): AvailabilityClaim => ({ status: "official", url, checked, ...(note ? { note } : {}) });

const sEg = "https://www.samsung.com/eg/smartphones/galaxy-s26/buy/";
const sSa = "https://www.samsung.com/sa_en/smartphones/galaxy-s26/buy/";
const ap = (m: string) => `https://www.apple.com/sa-en/shop/buy-iphone/${m}`;

export const AVAILABILITY: Record<string, PhoneAvailability> = {
  // Tracked official-store pages (data/price-sources.ts).
  "galaxy-s26": { eg: official(sEg, T), sa: official(sSa, T) },
  "galaxy-s26-plus": { eg: official(sEg, T), sa: official(sSa, T) },
  "galaxy-s26-fe": { eg: official(sEg, T), sa: official(sSa, T) },
  "galaxy-s26-ultra": {
    eg: official("https://www.samsung.com/eg/smartphones/galaxy-s26-ultra/buy/", T),
    sa: official("https://www.samsung.com/sa_en/smartphones/galaxy-s26-ultra/buy/", T),
  },
  "galaxy-s25-ultra": {
    eg: official("https://www.samsung.com/eg/smartphones/galaxy-s25-ultra/buy/", R),
    sa: official("https://www.samsung.com/sa_en/smartphones/galaxy-s25-ultra/buy/", T),
  },
  "galaxy-z-fold8": {
    eg: official("https://www.samsung.com/eg/smartphones/galaxy-z-fold8/buy/", R),
    sa: official("https://www.samsung.com/sa_en/smartphones/galaxy-z-fold8/buy/", T),
  },
  "galaxy-z-flip8": { sa: official("https://www.samsung.com/sa_en/smartphones/galaxy-z-flip8/buy/", T) },
  "iphone-18-pro": { sa: official(ap("iphone-18-pro"), T) },
  "iphone-18-pro-max": { sa: official(ap("iphone-18-pro"), T) },
  "iphone-17e": { sa: official(ap("iphone-17e"), T) },
  "iphone-16": { sa: official(ap("iphone-16"), "2026-12-20", "Buy page on Apple Saudi Arabia listing iPhone 16 at SAR 3,799.") },
  "honor-600": {
    eg: official("https://www.honor.com/eg/phones/honor-600/", D, "Product page on the official Honor Egypt site."),
    sa: official("https://www.honor.com/sa-en/phones/honor-600/buy/", T),
  },
  "honor-magic9-pro-max": {
    sa: official("https://www.honor.com/sa-en/phones/honor-magic9-pro-max/buy/", "2026-12-29"),
  },
  "nothing-phone-4a": { sa: official("https://sa.nothing.tech/products/phone-4a", "2026-12-30", "Product page on Nothing's official Saudi site; it sends buyers to Jarir.") },
  "nothing-phone-4b": { sa: official("https://sa.nothing.tech/products/phone-4b", "2026-12-30", "Product page on Nothing's official Saudi site; it shows no price.") },
  "honor-x9e-pro": {
    eg: official("https://www.honor.com/eg/phones/honor-x9e-pro/spec/", "2026-12-29", "Spec page on the official Honor Egypt site."),
    sa: official("https://www.honor.com/sa-en/phones/honor-x9e-pro/buy/", "2026-12-29"),
  },
  "honor-600-pro": {
    sa: official("https://www.honor.com/sa-en/phones/honor-600-pro/buy/", T),
  },
  "oppo-reno16": { eg: official("https://www.oppostore.com/products/oppo-reno16-5g", O1), sa: official("https://www.oppo.com/sa-en/product/reno16-5g.P.P1100991", T) },
  "oppo-reno16-pro": { eg: official("https://www.oppostore.com/products/oppo-reno16-pro-5g", O1), sa: official("https://www.oppo.com/sa-en/product/reno16-pro.P.P1100992", T) },
  // Product pages opened on the brand's own country site.
  "galaxy-a57": {
    eg: official("https://www.samsung.com/eg/smartphones/galaxy-a/galaxy-a57-5g/buy/", R),
    sa: official("https://www.samsung.com/sa_en/smartphones/galaxy-a/galaxy-a57-5g/buy/", D, "Buy page on Samsung Saudi Arabia."),
  },
  "galaxy-a37": {
    eg: official("https://www.samsung.com/eg/smartphones/galaxy-a/galaxy-a37-5g/buy/", R),
    sa: official("https://www.samsung.com/sa_en/smartphones/galaxy-a/galaxy-a37-5g/buy/", D, "Buy page on Samsung Saudi Arabia."),
  },
  "galaxy-a36": {
    eg: official("https://www.samsung.com/eg/smartphones/galaxy-a/galaxy-a36-5g/buy/", "2026-12-31", "Buy page on Samsung Egypt; it showed no price when read."),
    sa: official("https://www.samsung.com/sa_en/smartphones/galaxy-a/galaxy-a36-5g/buy/", "2026-12-31", "Buy page on Samsung Saudi Arabia."),
  },
  "galaxy-a07": { eg: official("https://www.samsung.com/eg/smartphones/galaxy-a/galaxy-a07-light-violet-128gb-sm-a075flvhegy/", R, "Product page on Samsung Egypt (SM-A075F) with an in-stock EGP offer for the Galaxy A07.") },
  "galaxy-a17-5g": { eg: official("https://www.samsung.com/eg/smartphones/galaxy-a/galaxy-a17-5g-gray-256gb-sm-a176bzagmea/", R, "Product page on Samsung Egypt (SM-A176B) with an in-stock EGP offer for the Galaxy A17 5G.") },
  "galaxy-a27": { eg: official("https://www.samsung.com/eg/smartphones/galaxy-a/galaxy-a27-5g-black-256gb-sm-a276bzkjmea/", R, "Product page on Samsung Egypt (SM-A276B) with an in-stock EGP offer for the Galaxy A27 5G.") },
  "vivo-v70": { sa: official("https://www.vivostore.me/products/vivo-v-70", "2026-12-31", "vivo's Saudi online store, linked from vivo Saudi Arabia's site.") },
  "vivo-v70-fe": { sa: official("https://www.vivostore.me/products/vivo-v-70-fe", "2026-12-31", "vivo's Saudi online store, linked from vivo Saudi Arabia's site.") },
  "tecno-spark-50": {
    eg: official("https://www.tecno.com/eg/phones/product-detail/product/spark-50/", "2026-12-16", "Product page on Tecno Egypt."),
  },
  "tecno-pova-8-pro-5g": {
    sa: official("https://www.tecno.com/sa-en/phones/product-detail/product/pova-8-pro-5g/", "2026-12-20", "Product page on Tecno Saudi Arabia."),
  },
  "tecno-pova-slim-5g": {
    sa: official("https://www.tecno.com/sa-en/phones/product-detail/product/pova-slim-5g/", "2026-12-20", "Product page on Tecno Saudi Arabia."),
  },
  "tecno-pova-curve-2-5g": {
    sa: official("https://www.tecno.com/sa-en/phones/product-detail/product/pova-curve-2-5g/", "2026-12-20", "Product page on Tecno Saudi Arabia."),
  },
  "tecno-spark-50-5g": {
    sa: official("https://www.tecno.com/sa-en/phones/product-detail/product/spark-50-5g/", "2026-12-20", "Product page on Tecno Saudi Arabia."),
  },
  "tecno-pova-8-5g": {
    sa: official("https://www.tecno.com/sa-en/phones/product-detail/product/pova-8-5g/", "2026-12-20", "Product page on Tecno Saudi Arabia."),
  },
  "tecno-camon-50-pro": {
    eg: official("https://www.tecno.com/eg/phones/product-detail/product/camon-50-pro/", "2026-12-16", "Product page on Tecno Egypt."),
  },
  "realme-16-pro-plus": {
    eg: official("https://www.realme.com/eg/realme-16-pro-plus-5g", D, "Product page on realme Egypt with a Buy now button."),
    sa: official("https://www.realme.com/sa-en/realme-16-pro-plus-5g", D, "Product page on realme Saudi Arabia with a Buy Now button."),
  },
  // Batch B6 (2026-12-20)
  "redmi-15c": {
    sa: official("https://www.mi.com/sa-en/product/redmi-15c/", "2026-12-20", "Product page on Xiaomi Saudi Arabia with a Buy Now button."),
  },
  // Batch B3 (2026-12-16): product/spec pages opened on the brands' own country sites.
  "honor-magic8-pro": {
    eg: official("https://www.honor.com/eg/phones/honor-magic8-pro/spec/", B3, "Spec page on the official Honor Egypt site; the Egypt phone listing links to it."),
    sa: official("https://www.honor.com/sa-en/phones/honor-magic8-pro/spec/", B3, "Spec page on the official Honor Saudi Arabia site; the Saudi phone listing links to it."),
  },
  "honor-400": {
    sa: official("https://www.honor.com/sa-en/phones/honor-400/spec/", B3, "Spec page on the official Honor Saudi Arabia site."),
  },
  "honor-400-pro": {
    sa: official("https://www.honor.com/sa-en/phones/honor-400-pro/spec/", B3, "Spec page on the official Honor Saudi Arabia site."),
  },
  "honor-magic-v6": {
    eg: official("https://www.honor.com/eg/phones/honor-magic-v6/spec/", B3, "Spec page on the official Honor Egypt site."),
    sa: official("https://www.honor.com/sa-en/phones/honor-magic-v6/spec/", B3, "Spec page on the official Honor Saudi Arabia site."),
  },
  "honor-magic7-pro": {
    sa: official("https://www.honor.com/sa-en/phones/honor-magic7-pro/spec/", B3, "Spec page on the official Honor Saudi Arabia site."),
  },
  "honor-x9c": {
    sa: official("https://www.honor.com/sa-en/phones/honor-x9c/spec/", B3, "Spec page on the official Honor Saudi Arabia site."),
  },
  "oppo-find-x9-pro": {
    eg: official("https://www.oppostore.com/products/oppo-findx9-pro", O1),
    sa: official("https://www.oppo.com/sa-en/smartphones/series-find-x/find-x9-pro/", B3B, "Product page on the official OPPO Saudi Arabia site."),
  },
  "oppo-reno14": {
    eg: official("https://www.oppostore.com/products/oppo-reno14-5g", O1),
  },
  "oppo-reno14-pro": {
    eg: official("https://www.oppostore.com/products/oppo-reno14-pro-5g", O1),
  },
  "oneplus-13": {
    eg: official("https://www.oneplus.com/eg/13", B3B, "Product page on the official OnePlus Egypt site."),
    sa: official("https://www.oneplus.com/sa/13", B3B, "Product page on the official OnePlus Saudi Arabia site."),
  },
  "vivo-x300-pro": { sa: official("https://www.vivostore.me/products/vivo-x-300-pro", "2026-12-31", "vivo's Saudi online store, linked from vivo Saudi Arabia's site.") },
  "vivo-x300-fe": { sa: official("https://www.vivostore.me/products/vivo-x-300-fe", "2026-12-31", "vivo's Saudi online store, linked from vivo Saudi Arabia's site.") },
  "vivo-x300-ultra": { sa: official("https://www.vivostore.me/products/vivo-x-300-ultra", "2026-12-31", "vivo's Saudi online store, linked from vivo Saudi Arabia's site.") },
  "vivo-x500-pro-max": { sa: official("https://www.vivostore.me/products/vivo-x-500-pro-max", "2026-12-31", "vivo's Saudi online store, linked from vivo Saudi Arabia's site.") },
  "vivo-v80": { sa: official("https://www.vivostore.me/products/v-80", "2026-12-31", "vivo's Saudi online store, linked from vivo Saudi Arabia's site.") },
  "vivo-x500": { sa: official("https://www.vivostore.me/products/vivo-x-500", "2026-12-31", "vivo's Saudi online store, linked from vivo Saudi Arabia's site.") },
  "vivo-v80-lite": { sa: official("https://www.vivostore.me/products/v-80-lite", "2026-12-31", "vivo's Saudi online store, linked from vivo Saudi Arabia's site.") },
  "realme-16-pro": {
    eg: official("https://www.realme.com/eg/realme-16-pro-5g", B4B, "Product page on realme Egypt with a Buy now button."),
    sa: official("https://www.realme.com/sa-en/realme-16-pro-5g", B4B, "Product page on realme Saudi Arabia with a Buy Now button."),
  },
  "galaxy-a18": { eg: official("https://www.samsung.com/eg/smartphones/galaxy-a/galaxy-a18-light-blue-128gb-sm-a185glbkegy/", B1, "Product page on Samsung Egypt for the Galaxy A18."), sa: official("https://www.samsung.com/sa_en/smartphones/galaxy-a/galaxy-a18-light-blue-128gb-sm-a185glbkmea/", B1, "Product page on Samsung Saudi Arabia (SM-A185G) for the Galaxy A18.") },
  "galaxy-s25-fe": { eg: official("https://www.samsung.com/eg/smartphones/galaxy-s/galaxy-s25-fe-white-512gb-sm-s731bzwwmea/", B1, "Product page on Samsung Egypt for the Galaxy S25 FE (512GB)."), sa: official("https://www.samsung.com/sa_en/smartphones/galaxy-s/galaxy-s25-fe-jetblack-512gb-sm-s731bzkwmea/", B1, "Product page on Samsung Saudi Arabia (SM-S731B) for the Galaxy S25 FE.") },
  "galaxy-z-fold8-ultra": { eg: official("https://www.samsung.com/eg/smartphones/galaxy-z-fold8-ultra/", B1, "Product page on Samsung Egypt for the Galaxy Z Fold8 Ultra."), sa: official("https://www.samsung.com/sa_en/smartphones/galaxy-z-fold8-ultra/", B1, "Product page on Samsung Saudi Arabia for the Galaxy Z Fold8 Ultra.") },
  "iphone-air": { sa: official("https://www.apple.com/sa-en/shop/buy-iphone/iphone-air", B1, "Apple Saudi Arabia online store lists the iPhone Air with SAR prices.") },
  "galaxy-a08": { eg: official("https://www.samsung.com/eg/smartphones/galaxy-a/galaxy-a08-dark-blue-128gb-sm-a085fdbhegy/", B1, "Product page on Samsung Egypt for the Galaxy A08."), sa: official("https://www.samsung.com/sa_en/smartphones/galaxy-a/galaxy-a08-dark-blue-64gb-sm-a085fdbdmea/", B1, "Product page on Samsung Saudi Arabia (SM-A085F) for the Galaxy A08.") },
  "galaxy-a07s": { eg: official("https://www.samsung.com/eg/smartphones/galaxy-a/galaxy-a07s-light-violet-64gb-sm-a077flvdegy/", B1, "Product page on Samsung Egypt for the Galaxy A07s."), sa: official("https://www.samsung.com/sa_en/smartphones/galaxy-a/galaxy-a07s-light-violet-64gb-sm-a077flvdmea/", B1, "Product page on Samsung Saudi Arabia (SM-A077F) for the Galaxy A07s.") },
  "galaxy-a17-4g": { eg: official("https://www.samsung.com/eg/smartphones/galaxy-a/galaxy-a17-light-blue-256gb-sm-a175flbomea/", B1, "Product page on Samsung Egypt for the 4G Galaxy A17 (SM-A175F)."), sa: official("https://www.samsung.com/sa_en/smartphones/galaxy-a/galaxy-a17-black-128gb-sm-a175fzknmea/", B1, "Product page on Samsung Saudi Arabia (SM-A175F) for the 4G Galaxy A17.") },
  "galaxy-s25": { eg: official("https://www.samsung.com/eg/smartphones/galaxy-s25/", B1, "Product page on Samsung Egypt for the Galaxy S25."), sa: official("https://www.samsung.com/sa_en/smartphones/galaxy-s25/", B1, "Product page on Samsung Saudi Arabia for the Galaxy S25.") },
  "galaxy-s25-edge": { sa: official("https://www.samsung.com/sa_en/smartphones/galaxy-s25-edge/", B1, "Product page on Samsung Saudi Arabia for the Galaxy S25 Edge.") },
  "galaxy-z-flip7": { sa: official("https://www.samsung.com/sa_en/smartphones/galaxy-z-flip7/buy/", "2026-12-31", "Buy page on Samsung Saudi Arabia (SM-F766B); it showed no price when read.") },
  "galaxy-z-fold7": { sa: official("https://www.samsung.com/sa_en/smartphones/galaxy-z-fold7/", B1, "Product page on Samsung Saudi Arabia for the Galaxy Z Fold7.") },
  // Batch B2 (2026-12-16): Xiaomi Saudi Arabia product pages with a Buy Now button. Xiaomi Egypt pages for the same
  // models have no online buy button, so Egypt is left unknown (as with Honor 600 Pro Egypt).
  "xiaomi-17": { sa: official("https://www.mi.com/sa-en/product/xiaomi-17/", "2026-12-31", "Product page on Xiaomi Saudi Arabia with a Buy Now button.") },
  "poco-x8-pro": { sa: official("https://www.mi.com/sa-en/product/poco-x8-pro/", "2026-12-16", "Product page on Xiaomi Saudi Arabia with a Buy Now button.") },
  "poco-m8-5g": { sa: official("https://www.mi.com/sa-en/product/poco-m8-5g/", "2026-12-16", "Product page on Xiaomi Saudi Arabia with a Buy Now button.") },
  "poco-x8": { sa: official("https://www.mi.com/sa-en/product/poco-x8/", "2026-12-20", "Product page on Xiaomi Saudi Arabia with a Buy Now button.") },
  "redmi-note-17-pro-5g": { sa: official("https://www.mi.com/sa-en/product/redmi-note-17-pro-5g/", "2026-12-20", "Product page on Xiaomi Saudi Arabia with a Buy Now button.") },
  "redmi-note-17-5g": { sa: official("https://www.mi.com/sa-en/product/redmi-note-17-5g/", "2026-12-20", "Product page on Xiaomi Saudi Arabia with a Buy Now button.") },
  "redmi-17-5g": { sa: official("https://www.mi.com/sa-en/product/redmi-17-5g/", "2026-12-20", "Product page on Xiaomi Saudi Arabia with a Buy Now button.") },
  "poco-m8-pro-5g": { sa: official("https://www.mi.com/sa-en/product/poco-m8-pro-5g/", "2026-12-20", "Product page on Xiaomi Saudi Arabia with a Buy Now button.") },
  "poco-c95-pro": { sa: official("https://www.mi.com/sa-en/product/poco-c95-pro/", "2026-12-20", "Product page on Xiaomi Saudi Arabia with a Buy Now button.") },
  "oppo-find-x10": { eg: official("https://www.oppostore.com/products/oppo-find-x10-5g", O1) },
  "oppo-find-x10-pro-max": { eg: official("https://www.oppostore.com/products/oppo-find-x10-pro-max-5g", O1) },
};
