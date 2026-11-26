// Tests for the storage-size steps (lib/storage.ts). Run with: npm run test:storage (part of npm run build).
import assert from "node:assert/strict";
import { cardSlot, parseVariant, sizeLabel, storageLadders } from "../lib/storage.ts";
import type { LocalPrice } from "../lib/prices.ts";

let n = 0;
const test = (name: string, fn: () => void) => {
  fn();
  n++;
  if (process.argv.includes("-v")) console.log(`  ok ${name}`);
};
const px = (variant: string, price: number, o: Partial<LocalPrice> = {}): LocalPrice => ({
  slug: "x", market: "EG", store: "Store A", url: "https://example.com/a", price, currency: "EGP", variant, inStock: true, checked: "2026-11-13", ...o,
});

test("variants parse storage first, RAM second, TB as 1024 GB", () => {
  assert.deepEqual(parseVariant("256 GB | 12 GB"), { storage: 256, ram: 12 });
  assert.deepEqual(parseVariant("1 TB | 16 GB"), { storage: 1024, ram: 16 });
  assert.deepEqual(parseVariant("128GB"), { storage: 128, ram: null });
  assert.equal(parseVariant("Titanium Black"), null);
});
test("a ladder gives the extra cost and percent of each step", () => {
  const [l] = storageLadders([px("512 GB | 12 GB", 90500), px("256 GB | 12 GB", 79300), px("1 TB | 16 GB", 112700)]);
  assert.equal(l.steps.length, 2);
  assert.equal(l.steps[0].extra, 11200);
  assert.equal(l.steps[0].percent, 14);
  assert.equal(l.steps[0].alsoMoreRam, false);
  assert.equal(l.steps[1].extra, 22200);
  assert.equal(l.steps[1].alsoMoreRam, true);
});
test("one size alone makes no ladder; stores are never mixed", () => {
  assert.equal(storageLadders([px("256 GB | 8 GB", 100)]).length, 0);
  assert.equal(storageLadders([px("256 GB | 8 GB", 100), px("512 GB | 8 GB", 150, { store: "Store B" })]).length, 0);
});
test("same size twice keeps the in-stock, then the cheaper, price", () => {
  const [l] = storageLadders([px("256 GB", 90, { inStock: false }), px("256 GB", 100), px("256 GB", 95), px("512 GB", 150)]);
  assert.equal(l.sizes[0].price, 95);
});
test("a memory card is reported only when a spec row says so", () => {
  const rows = (value: string) => ({ specs: [{ group: "Performance", label: "Memory and storage", value, sourceId: null }] });
  assert.deepEqual(cardSlot(rows("8GB + 256GB; microSD up to 2TB"))?.has, true);
  assert.equal(cardSlot(rows("8GB + 256GB; no microSD slot"))?.has, false);
  assert.equal(cardSlot(rows("8GB + 256GB")), null);
});
test("size labels", () => {
  assert.equal(sizeLabel(256), "256 GB");
  assert.equal(sizeLabel(1024), "1 TB");
});

console.log(`storage: ${n} tests passed`);
