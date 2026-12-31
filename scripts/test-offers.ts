// Store price readers (lib/offers.ts). Fixtures are minimal hand-written pages, not copies of a store's page.
import assert from "node:assert/strict";
import { OFFICIAL_STORE, honorVariant, oppoEgyptPrices, samsungProductPrice, soldOutPrice, variantPrices, vivoSaudiPrices } from "../lib/offers.ts";

const URL_A27 = "https://www.samsung.com/eg/smartphones/galaxy-a/galaxy-a27-5g-black-256gb-sm-a276bzkjmea/";

const attr = (o: unknown) => JSON.stringify(o).replace(/"/g, "&#34;");
const page = (opts: { name?: string; url?: string; price?: number; table?: unknown; currency?: string }) => {
  const ld = {
    "@type": "Product",
    name: opts.name ?? "Galaxy A27 5G",
    offers: { "@type": "Offer", url: opts.url ?? URL_A27, priceCurrency: opts.currency ?? "EGP", availability: "inStock", price: String(opts.price ?? 26800) },
  };
  const table = opts.table ?? {
    SM_OTHER: {},
    "SM-A276BLIIMEA": { colour: "Pink", ram: "6GB", storage: "128GB" },
    "SM-A276BZKJMEA": { colour: "Black", ram: "8GB", storage: "256GB" },
  };
  return `<html><script type="application/ld+json">${JSON.stringify(ld)}</script><input type="hidden" id="BV-buyingOptionData" value="${attr(table)}"/></html>`;
};

// The page's own model code decides the configuration: 8 GB RAM, 256 GB storage.
assert.deepEqual(samsungProductPrice(URL_A27, page({}), "Galaxy A27 5G", "EGP"), [{ variant: "256 GB | 8 GB", price: 26800, inStock: true }]);
// A leading Arabic word ("هاتف", phone) is allowed; a longer model name is not.
assert.equal(samsungProductPrice(URL_A27, page({ name: "هاتف Galaxy A27 5G" }), "Galaxy A27 5G", "EGP").length, 1);
assert.deepEqual(samsungProductPrice(URL_A27, page({ name: "Galaxy A27 5G" }), "Galaxy A27", "EGP"), [], "Galaxy A27 must not match Galaxy A27 5G");
// Storage only in the table: the RAM stays unstated, never guessed.
assert.deepEqual(samsungProductPrice(URL_A27, page({ table: { "SM-A276BZKJMEA": { colour: "Black", storage: "256GB" } } }), "Galaxy A27 5G", "EGP"), [
  { variant: "256 GB", price: 26800, inStock: true },
]);
// Every disagreement gives no price.
const none = (html: string, why: string, url = URL_A27, currency = "EGP") => assert.deepEqual(samsungProductPrice(url, html, "Galaxy A27 5G", currency), [], why);
none(page({ url: "https://www.samsung.com/eg/smartphones/galaxy-a/galaxy-a27-5g-pink-128gb-sm-a276bliimea/" }), "offer for another model code");
none(page({ table: { "SM-A276BZKJMEA": { colour: "Black", ram: "8GB", storage: "128GB" } } }), "table storage differs from the address");
none(page({ table: { "SM-A276BLIIMEA": { ram: "6GB", storage: "128GB" } } }), "model code missing from the table");
none(page({ table: { "SM-A276BZKJMEA": { a: "8GB", b: "256GB", c: "12GB" } } }), "three sizes are ambiguous");
none(page({}).replace(/<input[^>]*>/, ""), "no buying-options table");
none(page({}), "wrong currency", URL_A27, "SAR");
none(page({}), "address without a model code", "https://www.samsung.com/eg/smartphones/galaxy-a/galaxy-a27-5g/");

// A sold-out phone whose store no longer states the memory: out of stock, size left empty, never a guess.
const sold = (...os: { name?: string; price?: number; stock?: string; currency?: string }[]) =>
  `<script type="application/ld+json">${JSON.stringify(
    os.map((o) => ({ "@type": "Product", name: o.name ?? "HONOR 600 Pro", offers: { "@type": "Offer", price: o.price ?? 2999, priceCurrency: o.currency ?? "SAR", availability: `https://schema.org/${o.stock ?? "OutOfStock"}` } })),
  )}</script>`;
const soldOut = (html: string, match = "HONOR 600 Pro") => soldOutPrice(html, match, "SAR");
assert.deepEqual(soldOut(sold({}, {})), [{ variant: "", price: 2999, inStock: false }], "two colours, both sold out");
assert.deepEqual(soldOut(sold({}, { stock: "InStock" })), [], "one colour still in stock: the size is needed");
assert.deepEqual(soldOut(sold({}, { price: 3299 })), [], "two prices could be two sizes");
assert.deepEqual(soldOut(sold({}), "HONOR 600"), [], "HONOR 600 must not match HONOR 600 Pro");
assert.deepEqual(soldOut(sold({ currency: "EGP" })), [], "wrong currency");
assert.deepEqual(soldOut("<html></html>"), [], "no offers");

// HONOR names that count virtual memory: the real memory comes from the page's own footnote, or there is no price.
const NOTE = "1. 8GB operating memory can be effectively expanded to 24GB. <br />\r\n 2. 12GB operating memory can be effectively expanded to 28GB.";
const honor = (name: string, html = NOTE, match = "HONOR X9e Pro") => honorVariant(name, match, html);
assert.equal(honor("HONOR X9e Pro 24GB*+256GB Midnight Black Dual Card"), "256 GB | 8 GB");
assert.equal(honor("HONOR X9e Pro 28GB*+256GB Dawn Gold Dual Card"), "256 GB | 12 GB");
assert.equal(honor("HONOR X9e Pro 24GB*+256GB", ""), null, "no footnote: never guess");
assert.equal(honor("HONOR X9e Pro 20GB*+256GB"), null, "a size the footnote does not explain");
assert.equal(honor("HONOR X9e Pro 24GB*+256GB", NOTE + " 12GB operating memory can be effectively expanded to 24GB."), null, "two footnotes that disagree");
assert.equal(honor("HONOR X9e Pro 24GB*+256GB", "24GB operating memory can be effectively expanded to 24GB."), null, "nothing was expanded");
assert.equal(honor("HONOR X9e Pro 24GB*+256GB", NOTE, "HONOR X9e"), null, "X9e must not match X9e Pro");
assert.equal(honor("HONOR 600 12GB+512GB Black", NOTE, "HONOR 600"), "512 GB | 12 GB", "names without a star are read as before");

// The buy-page reader is unchanged: the model name must be followed by a storage size.
const buy = `<script type="application/ld+json">${JSON.stringify({
  "@graph": [
    { name: "Galaxy S26 256 GB | 12 GB", offers: { price: "45950", priceCurrency: "EGP", availability: "InStock" } },
    { name: "Galaxy S26+ 256 GB | 12 GB", offers: { price: "55950", priceCurrency: "EGP", availability: "InStock" } },
  ],
})}</script>`;
assert.deepEqual(variantPrices(buy, "Galaxy S26", "EGP"), [{ variant: "256 GB | 12 GB", price: 45950, inStock: true }]);

// OPPO's Egyptian store: the page embeds this phone's versions and other phones' too.
const URL_R16 = "https://www.oppostore.com/products/oppo-reno16-5g";
type V = Record<string, unknown>;
const ver = (id: string, title: string, amount: number, more: V = {}): V => ({
  id: `variant_${id}`, title, product_id: "prod_R16", status: "published", deleted_at: null, inventory_quantity: 2, allow_backorder: false,
  calculated_price: amount, prices: [{ amount, currency_code: "egp" }], ...more,
});
const oppo = (versions: V[], o: { name?: string; url?: string; price?: number; currency?: string; id?: string } = {}) => {
  const ld = {
    "@type": "Product", name: o.name ?? "OPPO Reno16 5G", url: o.url ?? URL_R16, "@id": `#main-product-${o.id ?? "prod_R16"}`,
    offers: { "@type": "Offer", "@id": "#main-variant-variant_A-main-offer", price: o.price ?? 39999, priceCurrency: o.currency ?? "EGP", availability: "https://schema.org/InStock" },
  };
  // Split in two chunks, as the store does, with a "variants" list of another kind before the real one.
  const data = `1:{"x":{"variants":[{"value":1}]},"product":{"title":"p","variants":${JSON.stringify(versions)}}}`;
  const half = Math.floor(data.length / 2);
  const chunk = (s: string) => `<script>self.__next_f.push([1,${JSON.stringify(s)}])</script>`;
  return `<script type="application/ld+json">${JSON.stringify(ld)}</script>${chunk(data.slice(0, half))}${chunk(data.slice(half))}`;
};
const read = (html: string, match = "OPPO Reno16 5G", url = URL_R16, currency = "EGP") => oppoEgyptPrices(url, html, match, currency);
const A = ver("A", "Pop White / 12GB+256GB", 3999900);
// Prices are in piastres; colours of one size share an entry; another phone's cheaper version on the page is ignored.
assert.deepEqual(
  read(oppo([A, ver("B", "Black / 12GB+256GB", 3999900), ver("C", "Black / 12GB+512GB", 4599900, { inventory_quantity: 0 }), ver("F", "Green / 8GB+256GB", 1999000, { product_id: "prod_R16F" })])),
  [{ variant: "256 GB | 12 GB", price: 39999, inStock: true }, { variant: "512 GB | 12 GB", price: 45999, inStock: false }],
);
assert.deepEqual(read(oppo([{ ...A, inventory_quantity: 0, allow_backorder: true }]))[0].inStock, true, "a version that can be ordered counts as in stock");
const noOppo = (html: string, why: string, ...rest: [string?, string?, string?]) => assert.deepEqual(read(html, ...rest), [], why);
noOppo(oppo([A], { price: 41999 }), "the embedded price differs from the published offer");
noOppo(oppo([A], { name: "OPPO Reno16 F 5G" }), "another phone's page");
noOppo(oppo([A]), "Reno16 must not match Reno16 Pro", "OPPO Reno16 Pro 5G");
noOppo(oppo([A], { url: "https://www.oppostore.com/products/oppo-reno16-f-5g" }), "product data for another address");
noOppo(oppo([A], { id: "prod_OTHER" }), "no version has this product's id");
noOppo(oppo([A], { currency: "SAR" }), "offer in another currency");
noOppo(oppo([{ ...A, prices: [{ amount: 3999900, currency_code: "usd" }] }]), "version not priced in EGP");
noOppo(oppo([{ ...A, title: "Pop White" }]), "no memory size: never guessed");
noOppo(oppo([{ ...A, status: "draft" }]), "unpublished version");
noOppo(oppo([A]).replace(/<script>self[\s\S]*/, ""), "no embedded product data");
assert.ok(OFFICIAL_STORE.test(URL_R16) && !OFFICIAL_STORE.test("https://www.oppostore.com.example.net/products/x") && !OFFICIAL_STORE.test("https://oppostore.example/products/x"));

// vivo's Saudi store: the published offer can be the version with a camera kit; the phone alone is what a buyer pays.
const URL_X5 = "https://www.vivostore.me/products/vivo-x-500-pro-max";
const vv = (id: string, options: string[], amount: number, more: V = {}): V => ver(id, `vivo ${id}`, amount, { options: options.map((value) => ({ value })), prices: [{ amount, currency_code: "sar" }], ...more });
const vivo = (versions: V[], price: number, match = "vivo X500 Pro Max") => vivoSaudiPrices(URL_X5, oppo(versions, { name: "vivo X500 Pro Max", url: URL_X5, price, currency: "SAR" }), match, "SAR");
const KIT = vv("A", ["12GB+512GB", "Moonlit Black", " Photographer Kit"], 799900);
assert.deepEqual(vivo([KIT, vv("B", ["vivo care+vivo Buds Pro", "12GB+512GB", "Sunset Orange"], 599900)], 7999), [{ variant: "512 GB | 12 GB", price: 5999, inStock: true }], "the kit version is left out");
assert.deepEqual(vivo([KIT, vv("B", ["12GB+512GB", "Lens kit+vivo care+vivo buds Pro"], 689900)], 7999), [], "only kit versions: no price");
assert.deepEqual(vivo([vv("A", ["24GB*(8+16)+256GB", "Green"], 182000, { inventory_quantity: 0 }), vv("B", ["12+256", "Purple"], 179900), vv("C", ["Black", " 16GB+1TB"], 449900)], 1820), [{ variant: "256 GB | 12 GB", price: 1799, inStock: true }, { variant: "256 GB | 8 GB", price: 1820, inStock: false }, { variant: "1 TB | 16 GB", price: 4499, inStock: true }], "real memory only");
assert.deepEqual(vivo([vv("A", ["Black"], 599900)], 5999), [], "no memory size: never guessed");
assert.deepEqual(vivo([vv("A", ["12GB+512GB"], 599900)], 5999, "vivo X500"), [], "X500 must not match X500 Pro Max");
assert.deepEqual(vivo([vv("A", ["12GB+512GB"], 599900)], 7999), [], "the embedded price differs from the published offer");
console.log("✓ store readers: vivo Saudi (kits left out, real memory only)");

console.log("✓ store readers: OPPO Egypt (own product id, matching offer, memory size)");
console.log("✓ store readers: Samsung product pages (model code, buying-options table, address storage) and buy pages");
