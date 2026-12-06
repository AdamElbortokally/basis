// Tests for the phone library's search box (lib/library-search.ts), against the real phone list.
// Run with: npm run test:librarysearch (part of npm run build).
import assert from "node:assert/strict";
import { phones } from "../data/phones/index.ts";
import { libraryMatch } from "../lib/library-search.ts";
import { fullName } from "../lib/names.ts";

let n = 0;
const test = (name: string, fn: () => void) => {
  fn();
  n++;
  if (process.argv.includes("-v")) console.log(`  ✓ ${name}`);
};
const hits = (q: string) => phones.filter((p) => libraryMatch(p, q)).map(fullName);
const brand = (q: string, b: string) => {
  const h = phones.filter((p) => libraryMatch(p, q));
  assert.ok(h.length > 0, `"${q}" found nothing`);
  assert.ok(h.every((p) => p.identity.brand === b), `"${q}" found ${h.map(fullName).join(", ")}`);
  assert.equal(h.length, phones.filter((p) => p.identity.brand === b).length, `"${q}" missed some ${b} phones`);
};

test("plain names still match, in any order", () => {
  assert.ok(hits("galaxy s26 ultra").includes("Samsung Galaxy S26 Ultra"));
  assert.ok(hits("ultra s26").includes("Samsung Galaxy S26 Ultra"));
  assert.deepEqual(hits("zzzz"), []);
});
test("English search-engine words don't block a match", () => {
  brand("samsung phone", "Samsung");
  brand("samsung phone price in egypt", "Samsung");
  brand("best xiaomi phones", "Xiaomi");
  assert.ok(hits("iphone 17 price saudi").length > 0);
});
test("Arabic search-engine words don't block a match", () => {
  brand("موبايل سامسونج", "Samsung");
  brand("جوال سامسونج", "Samsung");
  brand("سعر هاتف شاومي في مصر", "Xiaomi");
  brand("أسعار موبايلات ريلمي", "realme");
  brand("تليفون انفينكس", "Infinix");
  assert.ok(hits("سعر ايفون ١٧ في السعودية").length > 0);
});
test("filler words never widen a real query", () => {
  assert.deepEqual(hits("phone zzzz"), []);
  assert.deepEqual(hits("موبايل zzzz"), []);
  // "Nothing Phone" still needs "nothing"; "phone" alone is not a brand.
  for (const name of hits("nothing phone")) assert.match(name, /^Nothing/);
});
test("a query of only filler words keeps every phone", () => {
  assert.equal(hits("phone price").length, phones.length);
  assert.equal(hits("سعر موبايل").length, phones.length);
});

console.log(`library search: ${n} tests passed`);
