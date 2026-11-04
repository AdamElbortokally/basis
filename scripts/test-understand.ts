// Tests for the plain-language "describe what you need" parser.
import assert from "node:assert/strict";
import { EXAMPLES, EXAMPLES_AR, parseBudget, understand } from "../lib/understand.ts";

type Case = [string, Record<string, number> | null, Record<string, unknown>?, ("use" | "budget")[]?];
const cases: Case[] = [
  ["I take a lot of photos of my kids and need the battery to last all day", { photography: 3, battery: 3 }],
  ["Mostly gaming, budget under $900, Android", { gaming: 3, value: 2 }, { maxPriceUSD: 900, excludeBrands: ["apple"] }, []],
  // a budget or brand alone means "best all-rounder within that", never "cheapest"
  ["best phone under $600", { photography: 2, video: 2, gaming: 2, battery: 2, productivity: 2 }, { maxPriceUSD: 600 }, ["use"]],
  ["best iPhone", { photography: 2, video: 2, gaming: 2, battery: 2, productivity: 2 }, { brands: ["apple"] }],
  ["Pixel or iPhone for photos", { photography: 2 }, { brands: ["apple", "google"] }],
  ["I have an Apple Watch and need a good camera", { photography: 3 }, { brands: undefined }],
  ["best camera in low light but I don't care about games", { photography: 3 }],
  ["I film YouTube videos and sometimes play games, no iPhone", { video: 2, gaming: 1 }, { excludeBrands: ["apple"] }],
  ["iPhone only, great video", { video: 3 }, { brands: ["apple"] }],
  ["a Redmi or realme with a big battery", null, { brands: ["xiaomi", "realme"] }],
  ["no Infinix or Tecno please", null, { excludeBrands: ["infinix", "tecno"] }],
  ["no Samsung or Xiaomi please", null, { brands: undefined, excludeBrands: ["samsung", "xiaomi"] }],
  ["no games, but a Samsung", null, { brands: ["samsung"] }],
  // problems, not keywords
  ["My battery dies by 3pm", { battery: 3 }, {}, ["budget"]],
  ["my current phone is laggy and the storage is always full", { productivity: 3 }],
  ["I play PUBG every day and my phone overheats when gaming", { gaming: 3 }],
  // who it's for
  ["Compact phone for my mom", { battery: 2, productivity: 1, value: 1 }, { maxDisplayIn: 6.4 }],
  ["phone for my dad, he can't read small text, under 15000 pounds", { battery: 2, productivity: 1, value: 1 }, { minDisplayIn: 6.7, maxPriceUSD: 271 }],
  ["student, budget 8k EGP", { productivity: 2, battery: 2, value: 2 }, { maxPriceUSD: 145 }],
  // currencies and Arabic
  ["Best camera under 30,000 EGP", { photography: 3 }, { maxPriceUSD: 543 }],
  ["under 2000 riyals for photos", { photography: 2 }, { maxPriceUSD: 533 }],
  ["عايز موبايل كاميرا ممتازة وبطارية تحت ٢٠ ألف جنيه", { photography: 3, battery: 3 }, { maxPriceUSD: 362 }],
  // intent
  ["Switching from iPhone, I film a lot of TikToks", { video: 3 }, { excludeBrands: ["apple"] }],
  ["best phone money can buy", { photography: 2, video: 2, gaming: 2, battery: 2, productivity: 2 }, {}, ["use"]],
  ["something light and small, I don't care about games", { photography: 2, video: 2, battery: 2, productivity: 2 }, { maxDisplayIn: 6.4, maxWeightG: 195 }, ["use", "budget"]],
];
for (const [text, sel, filters, ask] of cases) {
  const u = understand(text);
  if (sel) assert.deepEqual(u.selection, sel, `selection for: ${text}`);
  if (filters) for (const [k, v] of Object.entries(filters)) assert.deepEqual((u.filters as Record<string, unknown>)[k], v, `${k} for: ${text}`);
  if (ask) assert.deepEqual(u.ask, ask, `follow-up for: ${text}`);
  assert.ok(u.notes.length > 0, `explains itself for: ${text}`);
}
// Spec figures with units are never prices (audit 2026-11): "under 190g" once became a $190 budget and hid every phone.
for (const s of ["light phone under 190g", "under 200 grams", "around 120hz screen", "up to 108MP camera", "max 100W charging", "under 250 g", "at least 5000mAh", "about 6.7 inch screen"])
  assert.equal(parseBudget(s), null, `no budget from a spec figure: ${s}`);
assert.equal(parseBudget("under 300 dollars")?.usd, 300);
assert.equal(parseBudget("budget 25000 in Egypt")?.currency, "EGP", "'in' after a price is not a unit");
{
  const w = understand("light phone under 190g, good camera");
  assert.equal(w.filters.maxPriceUSD, undefined, "grams are not dollars");
  assert.equal(w.filters.maxWeightG, 190, "the stated weight is the limit");
  assert.equal(understand("lightweight, under $500").filters.maxWeightG, 195, "'light' alone keeps the default limit");
  assert.equal(understand("lightweight, under $500").filters.maxPriceUSD, 500);
  const like = understand("iPhone-like experience but Android");
  assert.equal(like.filters.brands, undefined, "'iPhone-like' is not 'only iPhones'");
  assert.deepEqual(like.filters.excludeBrands, ["apple"], "an explicit Android ask leaves iPhones out");
  assert.equal(understand("similar to an iPhone but Android").filters.brands, undefined);
  assert.deepEqual(understand("I want an iPhone").filters.brands, ["apple"], "a plain brand ask still filters");
}
assert.equal(parseBudget("I have a Pro Max"), null, "no budget invented from model names");
assert.equal(understand("").empty, true);
assert.equal(understand("hello there").empty, true);
assert.equal(understand("x".repeat(5000)).empty, true, "long junk input is safe");
assert.equal(understand("I have a Pro Max").filters.minDisplayIn, undefined, "'Pro Max' is not a big-screen request");
for (const ex of EXAMPLES) assert.equal(understand(ex).empty, false, `example must be understood: ${ex}`);

// Arabic (Egyptian and standard), on the Arabic site.
const arCases: Case[] = [
  ["البطارية بتخلص قبل العصر", { battery: 3 }, {}, ["budget"]],
  ["أحسن كاميرا تحت 30 ألف جنيه", { photography: 3 }, { maxPriceUSD: 543, budgetLocal: { amount: 30000, currency: "EGP" } }],
  ["موبايل صغير لأمي", { battery: 2, productivity: 1, value: 1 }, { maxDisplayIn: 6.4 }],
  ["ألعاب، أندرويد، تحت 600 دولار", { gaming: 2 }, { maxPriceUSD: 600, excludeBrands: ["apple"] }],
  ["جاي من آيفون وبصور تيك توك كتير", { video: 3 }, { excludeBrands: ["apple"], brands: undefined }],
  ["مش عايز سامسونج، بلعب ببجي كل يوم", { gaming: 3 }, { excludeBrands: ["samsung"], brands: undefined }],
  ["عايز آيفون للتصوير", { photography: 2 }, { brands: ["apple"] }],
  ["تصوير بس مش مهم الألعاب، في حدود 2000 ريال", { photography: 2 }, { maxPriceUSD: 533, budgetLocal: { amount: 2000, currency: "SAR" } }],
  ["أحسن موبايل مهما كان السعر", { photography: 2, video: 2, gaming: 2, battery: 2, productivity: 2 }, {}, ["use"]],
  ["طالب، ميزانيتي 8 آلاف جنيه", { productivity: 2, battery: 2, value: 2 }, { maxPriceUSD: 145 }],
];
for (const [text, sel, filters, ask] of arCases) {
  const u = understand(text, "ar");
  if (sel) assert.deepEqual(u.selection, sel, `selection for: ${text}`);
  if (filters) for (const [k, v] of Object.entries(filters)) assert.deepEqual((u.filters as Record<string, unknown>)[k], v, `${k} for: ${text}`);
  if (ask) assert.deepEqual(u.ask, ask, `follow-up for: ${text}`);
  assert.ok(u.notes.length > 0, `explains itself for: ${text}`);
}
for (const ex of EXAMPLES_AR) assert.equal(understand(ex, "ar").empty, false, `Arabic example must be understood: ${ex}`);
console.log(`✓ plain-language parser: ${cases.length} sentences + ${EXAMPLES.length} examples, ${arCases.length} Arabic sentences + ${EXAMPLES_AR.length} Arabic examples`);
