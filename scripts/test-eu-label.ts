// Tests for the EU energy label checks in lib/eu-label.ts (shape rules in data/eu-label.ts).
// Run with: npm run test:eulabel (part of npm run build).
import assert from "node:assert/strict";
import { checkEuLabel, enduranceText, euLabelOf } from "../lib/eu-label.ts";
import { EU_LABELS, type EuLabel } from "../data/eu-label.ts";
import { phones } from "../data/phones/index.ts";

let n = 0;
const test = (name: string, fn: () => void) => {
  fn();
  n++;
  if (process.argv.includes("-v")) console.log(`  ✓ ${name}`);
};

const today = new Date().toISOString().slice(0, 10);
const SLUG = "test-phone";
const slugs = [SLUG];
const URL_OK = "https://eprel.ec.europa.eu/screen/product/smartphonestablets20231669/2794787";

const valid: EuLabel = {
  url: URL_OK,
  checked: "2025-06-20",
  model: "SM-S948B/DS",
  energyClass: "A",
  enduranceMinutes: 2483,
  cycles: 1000,
  dropClass: "B",
  repairClass: "C",
  ip: "IP68",
  updatesYears: 7,
  userReplaceableBattery: false,
};

const check = (patch: Record<string, unknown>, slug = SLUG) =>
  checkEuLabel({ [slug]: Object.assign({}, valid, patch) }, slugs, today);

test("a full valid entry passes", () => {
  assert.deepEqual(check({}), []);
});

test("bad entries are rejected with one message each", () => {
  const one = (patch: Record<string, unknown>, slug = SLUG) => {
    const errs = check(patch, slug);
    assert.equal(errs.length, 1, JSON.stringify({ patch, slug, errs }));
    return errs[0];
  };

  one({}, "not-a-phone"); // unknown slug
  one({ url: "https://example.com/screen/product/smartphonestablets20231669/2794787" }); // another host
  one({ url: "https://eprel.ec.europa.eu/screen/product/smartphonestablets20231669" }); // landing page, no number
  one({ url: `${URL_OK}?foo=1` }); // query string
  one({ checked: "2099-01-01" }); // future date
  one({ model: "   " }); // empty model
  one({ energyClass: "H" }); // class outside A-G
  one({ repairClass: "F" }); // repair class is A-E only
  one({ enduranceMinutes: 30 });
  one({ enduranceMinutes: 100.5 });
  one({ cycles: 50 });
  one({ cycles: 6000 });
  one({ ip: "IP6" });
  one({ ip: "68" });
  one({ updatesYears: 0 });
  one({ updatesYears: 16 });
  one({ userReplaceableBattery: "no" });
  assert.equal(
    checkEuLabel({ [SLUG]: { url: URL_OK, checked: "2025-06-20", model: "X" } }, slugs, today).length,
    1,
  ); // url/checked/model but no figures
});

test("IPX4 and dropClass E are accepted", () => {
  assert.deepEqual(check({ ip: "IPX4", dropClass: "E" }), []);
});

test("enduranceText splits minutes into hours and minutes", () => {
  assert.deepEqual(enduranceText(2483), { h: 41, m: 23 });
  assert.deepEqual(enduranceText(60), { h: 1, m: 0 });
});

test("euLabelOf returns null for a missing entry", () => {
  assert.equal(euLabelOf("anything", {}), null);
});

test("the real EU_LABELS table passes against the published slugs", () => {
  assert.deepEqual(checkEuLabel(EU_LABELS, phones.map((p) => p.identity.slug), today), []);
});

console.log(`✓ EU label: ${n} tests passed`);
