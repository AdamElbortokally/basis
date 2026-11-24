// Store price readers (lib/offers.ts). Fixtures are minimal hand-written pages, not copies of a store's page.
import assert from "node:assert/strict";
import { samsungProductPrice, variantPrices } from "../lib/offers.ts";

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

// The buy-page reader is unchanged: the model name must be followed by a storage size.
const buy = `<script type="application/ld+json">${JSON.stringify({
  "@graph": [
    { name: "Galaxy S26 256 GB | 12 GB", offers: { price: "45950", priceCurrency: "EGP", availability: "InStock" } },
    { name: "Galaxy S26+ 256 GB | 12 GB", offers: { price: "55950", priceCurrency: "EGP", availability: "InStock" } },
  ],
})}</script>`;
assert.deepEqual(variantPrices(buy, "Galaxy S26", "EGP"), [{ variant: "256 GB | 12 GB", price: 45950, inStock: true }]);

console.log("✓ store readers: Samsung product pages (model code, buying-options table, address storage) and buy pages");
