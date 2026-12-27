// Tests for "What changed from last year" (lib/downgrade.ts): regressions found, nothing guessed.
import assert from "node:assert/strict";
import { phones } from "../data/phones/index.ts";
import { allRegressions, compareToPredecessor, predecessorOf } from "../lib/downgrade.ts";
import type { PhoneData } from "../lib/types.ts";

const get = (s: string) => phones.find((p) => p.identity.slug === s)!;
const line = (ls: ReturnType<typeof compareToPredecessor>, k: string) => ls.find((l) => l.key === k)!;
const clone = (p: PhoneData): PhoneData => structuredClone(p);

// Real pair: Pixel 10 Pro (16 GB RAM, 128 GB, $999) -> Pixel 11 Pro (12 GB RAM, 256 GB, $1,099).
{
  const next = get("pixel-11-pro");
  const prev = predecessorOf(next, phones)!;
  assert.equal(prev.identity.slug, "pixel-10-pro");
  const ls = compareToPredecessor(prev, next);
  assert.equal(line(ls, "ram").tone, "worse");
  assert.match(line(ls, "ram").text, /12 GB of RAM instead of 16 GB: fewer apps/);
  assert.equal(line(ls, "base-storage").tone, "better");
  assert.equal(line(ls, "launch-price-usd").tone, "worse");
  assert.match(line(ls, "launch-price-usd").text, /\$100 more/);
  assert.equal(line(ls, "battery-capacity").tone, "same", "4,870 -> 4,850 mAh is within 3%");
  assert.equal(line(ls, "wired-charging").tone, "same");
  assert.equal(line(ls, "software-support-years").tone, "same");
}

// Missing data on either side is pending, never guessed (Apple does not publish RAM or battery).
{
  const ls = compareToPredecessor(get("iphone-17-pro"), get("iphone-18-pro"));
  for (const k of ["ram", "battery-capacity", "wired-charging", "software-support-years"]) assert.equal(line(ls, k).tone, "pending", k);
  assert.equal(line(ls, "launch-price-usd").tone, "worse");
  assert.equal(line(ls, "base-storage").tone, "same");
}

// Improvement is neutral wording, not flagged as worse.
{
  const ls = compareToPredecessor(get("galaxy-s25-ultra"), get("galaxy-s26-ultra"));
  assert.equal(line(ls, "wired-charging").tone, "better");
  assert.ok(!/instead of/.test(line(ls, "wired-charging").text));
  assert.equal(line(ls, "main-sensor-size").tone, "same", "both Ultras have the 1/1.3-inch main sensor GSMArena names");
}

// Synthetic: each regression reads right, converted prices are skipped, a missing side stays pending.
{
  const a = clone(get("pixel-10-pro"));
  const b = clone(get("pixel-10-pro"));
  b.factors["base-storage"]!.measure = 64;
  b.factors["wired-charging"]!.measure = 18;
  b.factors["software-support-years"]!.measure = 5;
  b.factors["main-sensor-size"]!.measure = 0.5;
  b.factors["battery-capacity"]!.measure = 4000;
  b.pricing.converted = { amount: 1, currency: "EUR", perUSD: 1, asOf: "2026-01" };
  const ls = compareToPredecessor(a, b);
  for (const k of ["base-storage", "wired-charging", "software-support-years", "main-sensor-size", "battery-capacity"]) assert.equal(line(ls, k).tone, "worse", k);
  assert.equal(line(ls, "launch-price-usd").tone, "pending", "a converted price is not compared");
  delete b.factors.ram;
  assert.equal(line(compareToPredecessor(a, b), "ram").tone, "pending");
  b.factors["base-storage"]!.evidence = "Data pending";
  assert.equal(line(compareToPredecessor(a, b), "base-storage").tone, "pending", "Data pending is never compared");
}

// Library-wide: lineage points at real earlier phones, and the regression list is what the data says.
{
  for (const p of phones) if (p.identity.predecessor) assert.ok(predecessorOf(p, phones), `${p.identity.slug} predecessor exists`);
  const regs = allRegressions(phones).map((r) => `${r.phone.identity.slug}:${r.line.key}`);
  assert.ok(regs.includes("pixel-11-pro:ram"));
  assert.ok(regs.includes("pixel-11-pro-xl:ram"));
  assert.ok(!regs.some((r) => r.startsWith("galaxy-s26-ultra:")), "S26 Ultra has no regressions in the data");
}
console.log("✓ downgrade watch tests passed");
