// Official store pages Basis checks for local prices. Official brand stores only (the phone's own brand,
// see OFFICIAL_STORES in lib/offers.ts), and only pages the store's robots.txt allows. Each store has a
// reader in lib/offers.ts that takes the configurations whose name starts with `match` followed by the
// memory size, so a page that also lists other models (Samsung's S26 page lists the S26, S26+ and S26
// FE; Apple's iPhone 18 Pro page also sells the Pro Max) only contributes the right phone's prices.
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

/** A Samsung product page (an address ending in its model code), for a model with no buy page in that market. */
const samsungProduct = (market: Market, path: string, slug: string, match: string): PriceSource[] => [
  {
    slug,
    market,
    store: market === "EG" ? "Samsung Egypt" : "Samsung Saudi Arabia",
    url: `https://www.samsung.com/${market === "EG" ? "eg" : "sa_en"}/smartphones/${path}/`,
    match,
  },
];

const oppoEgypt = (path: string, slug: string, match: string): PriceSource[] => [
  { slug, market: "EG", store: "OPPO Egypt", url: `https://www.oppostore.com/products/${path}`, match },
];

const SA = (store: string, url: string, list: [string, string][]): PriceSource[] =>
  list.map(([slug, match]) => ({ slug, market: "SA", store: `${store} Saudi Arabia`, url, match }));

export const PRICE_SOURCES: PriceSource[] = [
  ...samsung("EG", "galaxy-s26", [
    ["galaxy-s26", "Galaxy S26"],
    ["galaxy-s26-plus", "Galaxy S26+"],
    ["galaxy-s26-fe", "Galaxy S26 FE"],
  ]),
  ...samsung("EG", "galaxy-s26-ultra", [["galaxy-s26-ultra", "Galaxy S26 Ultra"]]),
  // Opened 2026-11-22 and read with the price reader (each lists that model's configurations in EGP). Samsung Egypt has
  // no buy page for the Galaxy A07, A17 5G, A27 or Z Flip8 (404).
  ...samsung("EG", "galaxy-s25-ultra", [["galaxy-s25-ultra", "Galaxy S25 Ultra"]]),
  ...samsung("EG", "galaxy-z-fold8", [["galaxy-z-fold8", "Galaxy Z Fold8"]]),
  ...samsung("EG", "galaxy-a/galaxy-a57-5g", [["galaxy-a57", "Galaxy A57 5G"]]),
  ...samsung("EG", "galaxy-a/galaxy-a37-5g", [["galaxy-a37", "Galaxy A37 5G"]]),
  // No buy page: one product page per model code. Its single offer is tied to a configuration by the page's own
  // buying-options table (lib/offers.ts samsungProductPrice). Opened 2026-11-24.
  ...samsungProduct("EG", "galaxy-a/galaxy-a07-light-violet-128gb-sm-a075flvhegy", "galaxy-a07", "Galaxy A07"),
  ...samsungProduct("EG", "galaxy-a/galaxy-a17-5g-gray-256gb-sm-a176bzagmea", "galaxy-a17-5g", "Galaxy A17 5G"),
  ...samsungProduct("EG", "galaxy-a/galaxy-a27-5g-black-256gb-sm-a276bzkjmea", "galaxy-a27", "Galaxy A27 5G"),
  ...samsung("SA", "galaxy-s26", [
    ["galaxy-s26", "Galaxy S26"],
    ["galaxy-s26-plus", "Galaxy S26+"],
    ["galaxy-s26-fe", "Galaxy S26 FE"],
  ]),
  ...samsung("SA", "galaxy-s26-ultra", [["galaxy-s26-ultra", "Galaxy S26 Ultra"]]),
  ...samsung("SA", "galaxy-s25-ultra", [["galaxy-s25-ultra", "Galaxy S25 Ultra"]]),
  ...samsung("SA", "galaxy-z-fold8", [["galaxy-z-fold8", "Galaxy Z Fold8"]]),
  ...samsung("SA", "galaxy-z-flip8", [["galaxy-z-flip8", "Galaxy Z Flip8"]]),
  ...samsung("SA", "galaxy-a/galaxy-a57-5g", [["galaxy-a57", "Galaxy A57 5G"]]),
  ...samsung("SA", "galaxy-a/galaxy-a37-5g", [["galaxy-a37", "Galaxy A37 5G"]]),
  ...samsung("SA", "galaxy-a/galaxy-a36-5g", [["galaxy-a36", "Galaxy A36 5G"]]), // opened 2026-12-31
  // Apple has no online store in Egypt. iPhone 17 Pro and Pro Max are no longer sold on apple.com/sa.
  ...SA("Apple", "https://www.apple.com/sa-en/shop/buy-iphone/iphone-18-pro", [
    ["iphone-18-pro", "iPhone 18 Pro"],
    ["iphone-18-pro-max", "iPhone 18 Pro Max"],
  ]),
  ...SA("Apple", "https://www.apple.com/sa-en/shop/buy-iphone/iphone-17e", [["iphone-17e", "iPhone 17e"]]),
  // OPPO's Egyptian store, the one oppo.com/eg links to for buying. Opened 2026-12-28.
  ...oppoEgypt("oppo-reno16-5g", "oppo-reno16", "OPPO Reno16 5G"),
  ...oppoEgypt("oppo-reno16-pro-5g", "oppo-reno16-pro", "OPPO Reno16 Pro 5G"),
  ...oppoEgypt("oppo-reno14-5g", "oppo-reno14", "OPPO Reno14 5G"),
  ...oppoEgypt("oppo-reno14-pro-5g", "oppo-reno14-pro", "OPPO Reno14 Pro 5G"),
  ...oppoEgypt("oppo-findx9-pro", "oppo-find-x9-pro", "OPPO Find X9 Pro 5G"),
  ...oppoEgypt("oppo-find-x10-5g", "oppo-find-x10", "OPPO Find X10"),
  ...oppoEgypt("oppo-find-x10-pro-max-5g", "oppo-find-x10-pro-max", "OPPO Find X10 Pro Max"),
  // Honor sells online in Saudi Arabia but not in Egypt.
  ...SA("Honor", "https://www.honor.com/sa-en/phones/honor-magic9-pro-max/buy/", [["honor-magic9-pro-max", "HONOR Magic9 Pro Max"]]),
  // The X9e Pro's store names count virtual memory ("24GB*+256GB"); the page's footnote gives the real 8GB (honorVariant).
  ...SA("Honor", "https://www.honor.com/sa-en/phones/honor-x9e-pro/buy/", [["honor-x9e-pro", "HONOR X9e Pro"]]),
  ...SA("Honor", "https://www.honor.com/sa-en/phones/honor-600-pro/buy/", [["honor-600-pro", "HONOR 600 Pro"]]),
  ...SA("Honor", "https://www.honor.com/sa-en/phones/honor-600/buy/", [["honor-600", "HONOR 600"]]),
  ...SA("OPPO", "https://www.oppo.com/sa-en/product/reno16-5g.P.P1100991", [["oppo-reno16", "Reno16 5G"]]),
  ...SA("OPPO", "https://www.oppo.com/sa-en/product/reno16-pro.P.P1100992", [["oppo-reno16-pro", "Reno16 Pro 5G"]]),
  // vivo's Saudi store, the one vivo.com/sa links to for buying. Opened 2026-12-31;
  // two people checked every version's price by hand, and the reader gives the same ones.
  ...SA("vivo", "https://www.vivostore.me/products/vivo-x-500", [["vivo-x500", "vivo X500"]]),
  ...SA("vivo", "https://www.vivostore.me/products/vivo-x-500-pro-max", [["vivo-x500-pro-max", "vivo X500 Pro Max"]]),
  ...SA("vivo", "https://www.vivostore.me/products/vivo-x-300-ultra", [["vivo-x300-ultra", "vivo X300 Ultra"]]),
  ...SA("vivo", "https://www.vivostore.me/products/vivo-x-300-pro", [["vivo-x300-pro", "vivo X300 Pro"]]),
  ...SA("vivo", "https://www.vivostore.me/products/vivo-x-300-fe", [["vivo-x300-fe", "vivo X300 FE"]]),
  ...SA("vivo", "https://www.vivostore.me/products/v-80", [["vivo-v80", "vivo V80"]]),
  ...SA("vivo", "https://www.vivostore.me/products/v-80-lite", [["vivo-v80-lite", "vivo V80 Lite"]]),
  ...SA("vivo", "https://www.vivostore.me/products/vivo-v-70", [["vivo-v70", "vivo V70 5G"]]),
  ...SA("vivo", "https://www.vivostore.me/products/vivo-v-70-fe", [["vivo-v70-fe", "vivo V70 FE 5G"]]),
];
