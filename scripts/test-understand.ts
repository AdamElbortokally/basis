// Tests for the plain-language "describe what you need" parser.
import assert from "node:assert/strict";
import { EXAMPLES, understand } from "../lib/understand.ts";

const cases: [string, Record<string, number>, Record<string, unknown>?][] = [
  ["I take a lot of photos of my kids and need the battery to last all day", { photography: 3, battery: 3 }],
  ["Mostly gaming, budget under $900, Android", { gaming: 3, value: 2 }, { maxPriceUSD: 900, excludeBrands: ["apple"] }],
  ["best camera in low light but I don't care about games", { photography: 3 }],
  ["I film YouTube videos and sometimes play games, no iPhone", { video: 2, gaming: 1 }, { excludeBrands: ["apple"] }],
  ["iPhone only, great video", { video: 2 }, { brands: ["apple"] }],
  ["phone for school under 700 dollars", { productivity: 2, value: 1 }, { maxPriceUSD: 700 }],
  ["أريد كاميرا ممتازة وبطارية", { photography: 3, battery: 3 }],
];
for (const [text, sel, filters] of cases) {
  const u = understand(text);
  assert.deepEqual(u.selection, sel, `selection for: ${text}`);
  if (filters) for (const [k, v] of Object.entries(filters)) assert.deepEqual((u.filters as Record<string, unknown>)[k], v, `${k} for: ${text}`);
  assert.ok(u.notes.length > 0, `explains itself for: ${text}`);
}
assert.equal(understand("").empty, true);
assert.equal(understand("hello there").empty, true);
assert.equal(understand("x".repeat(5000)).empty, true, "long junk input is safe");
for (const ex of EXAMPLES) assert.equal(understand(ex).empty, false, `example must be understood: ${ex}`);
console.log(`✓ plain-language parser: ${cases.length} sentences + ${EXAMPLES.length} examples understood as expected`);
