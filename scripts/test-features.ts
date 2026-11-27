// Tests for the Explore panel's pure logic (lib/features.ts) and for the registry itself (data/features.ts).
// Run with: npm run test:features (part of npm run build).
import assert from "node:assert/strict";
import { NEW_DAYS, daysBetween, filterFeatures, isNew, matchesQuery, normalize, searchText } from "../lib/features.ts";
import { FEATURES, FEATURE_GROUPS, resolveFeatures } from "../data/features.ts";

let n = 0;
const test = (name: string, fn: () => void) => {
  fn();
  n++;
  if (process.argv.includes("-v")) console.log(`  ✓ ${name}`);
};

const items = [
  { id: "compare", hay: searchText("Compare any two", "Pick any two phones and see which wins", "قارن بين أي هاتفين", "اختر أي هاتفين") },
  { id: "shortlist", hay: searchText("Shortlist", "Save phones with one tap", "القائمة المختصرة", "احفظ الهواتف بلمسة") },
  { id: "price", hay: searchText("Watch this price", "Get told when a price drops", "راقب هذا السعر", "نبّهك حين ينخفض السعر") },
];
const ids = (q: string) => filterFeatures(items, q).map((i) => i.id);

test("an empty or blank query keeps everything, in order", () => {
  assert.deepEqual(ids(""), ["compare", "shortlist", "price"]);
  assert.deepEqual(ids("   "), ["compare", "shortlist", "price"]);
});
test("matches names and descriptions, any case, any part of a word", () => {
  assert.deepEqual(ids("COMPARE"), ["compare"]);
  assert.deepEqual(ids("tap"), ["shortlist"]);
  assert.deepEqual(ids("drops"), ["price"]);
  assert.deepEqual(ids("wat"), ["price"]);
});
test("every word must match, in any order", () => {
  assert.deepEqual(ids("phones save"), ["shortlist"]);
  assert.deepEqual(ids("phones banana"), []);
});
test("nothing matches gives an empty list, not an error", () => {
  assert.deepEqual(ids("zzz"), []);
});
test("English typed finds the feature and so does Arabic, whichever page language is showing", () => {
  assert.deepEqual(ids("قارن"), ["compare"]);
  assert.deepEqual(ids("سعر"), ["price"]);
  assert.deepEqual(ids("shortlist"), ["shortlist"]);
});
test("Arabic spelling variants and vowel marks are folded together", () => {
  assert.equal(normalize("أَحْفَظ"), normalize("احفظ"));
  assert.equal(normalize("إختر"), normalize("اختر"));
  assert.equal(normalize("القائمة"), normalize("القائمه"));
  assert.equal(normalize("مـــقارنة"), normalize("مقارنة"));
  assert.deepEqual(ids("المختصره"), ["shortlist"]);
});
test("accents and punctuation spacing do not stop a match", () => {
  assert.equal(normalize("Café  PRICE"), "cafe price");
  assert.equal(matchesQuery(searchText("Café"), "cafe"), true);
});
test("does not mutate the list it filters", () => {
  const copy = [...items];
  filterFeatures(items, "price");
  assert.deepEqual(items, copy);
});

test("days between dates", () => {
  assert.equal(daysBetween("2026-11-04", "2026-11-04"), 0);
  assert.equal(daysBetween("2026-11-04", "2026-12-04"), 30);
  assert.equal(daysBetween("2026-12-31", "2027-01-01"), 1);
});
test("New shows from the added date for 14 days, then stops", () => {
  assert.equal(isNew("2026-11-04", "2026-11-04"), true);
  assert.equal(isNew("2026-11-04", "2026-11-17"), true); // day 13
  assert.equal(isNew("2026-11-04", "2026-11-18"), false); // day 14
  assert.equal(NEW_DAYS, 14);
});
test("New is off for a missing, future or malformed date", () => {
  assert.equal(isNew(undefined, "2026-11-04"), false);
  assert.equal(isNew("2026-11-05", "2026-11-04"), false);
  assert.equal(isNew("soon", "2026-11-04"), false);
});

// The registry
const groupIds = new Set(FEATURE_GROUPS.map((g) => g.id));
test("registry: ids are unique and every group exists and is used", () => {
  assert.equal(new Set(FEATURES.map((f) => f.id)).size, FEATURES.length);
  for (const f of FEATURES) assert.ok(groupIds.has(f.group), `${f.id}: unknown group ${f.group}`);
  for (const g of FEATURE_GROUPS) assert.ok(FEATURES.some((f) => f.group === g.id), `group ${g.id} is empty`);
});
test("registry: every address is a site path, and `added` is a real past-or-today date", () => {
  const today = new Date().toISOString().slice(0, 10);
  for (const f of FEATURES) {
    assert.match(f.href, /^\/[a-z0-9\-/.]*(#[A-Za-z][\w-]*)?$/, `${f.id}: bad address ${f.href}`);
    assert.ok(!f.href.startsWith("//"), `${f.id}: protocol-relative address`);
    if (f.added) {
      assert.match(f.added, /^\d{4}-\d{2}-\d{2}$/, `${f.id}: added must be YYYY-MM-DD`);
      assert.ok(f.added <= today, `${f.id}: added is in the future`);
    }
  }
});
test("registry: each description is one short sentence", () => {
  for (const f of FEATURES) {
    assert.ok(f.blurb.length <= 160, `${f.id}: description is ${f.blurb.length} characters`);
    assert.ok(!/\n/.test(f.blurb));
  }
});
test("registry: resolves in both languages with the right links and a searchable mix of both", () => {
  const en = resolveFeatures("en", "2026-11-05");
  const ar = resolveFeatures("ar", "2026-11-05");
  assert.equal(en.length, ar.length);
  const cmpEn = en.find((f) => f.id === "compare")!;
  const cmpAr = ar.find((f) => f.id === "compare")!;
  assert.equal(cmpEn.href, "/compare/");
  assert.equal(cmpAr.href, "/ar/compare/");
  assert.ok(/[؀-ۿ]/.test(cmpAr.name) && !/[؀-ۿ]/.test(cmpEn.name));
  assert.equal(matchesQuery(cmpEn.hay, "قارن"), true);
  assert.equal(matchesQuery(cmpAr.hay, "compare"), true);
});
test("registry: the New badge follows the build date, not the clock", () => {
  const soon = resolveFeatures("en", "2026-11-05").filter((f) => f.isNew).map((f) => f.id);
  assert.ok(soon.includes("shortlist"));
  const later = resolveFeatures("en", "2027-03-01").filter((f) => f.isNew);
  assert.equal(later.length, 0);
});

console.log(`✓ Features: ${n} checks passed`);
