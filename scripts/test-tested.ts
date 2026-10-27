// Tests for "Tell me when it's tested": the published evidence file and the comparison the banner makes.
// Run with: npm run test:tested (part of npm run build).
import assert from "node:assert/strict";
import { phones } from "../data/phones/index.ts";
import { evidenceFile, pendingTests } from "../lib/evidence-file.ts";
import { scoreFactor } from "../lib/scoring.ts";
import { TEST_KEYS, landed, type TestWatch } from "../lib/tested.ts";
import type { PhoneData } from "../lib/types.ts";

let n = 0;
const test = (name: string, fn: () => void) => {
  fn();
  n++;
  if (process.argv.includes("-v")) console.log(`  ✓ ${name}`);
};

const file = evidenceFile(phones, "test");

test("every phone is in the file, with exactly its evidenced independent tests", () => {
  assert.equal(Object.keys(file.phones).length, phones.length);
  for (const p of phones) {
    const entry = file.phones[p.identity.slug];
    assert.equal(entry.name, p.identity.model);
    for (const k of TEST_KEYS) {
      const counted = scoreFactor(p, k, 1).counted;
      assert.equal(!!entry.tests[k], counted, `${p.identity.slug} ${k}`);
      if (counted) {
        assert.equal(entry.tests[k]!.v, p.factors[k]!.value);
        assert.equal(entry.tests[k]!.d, p.factors[k]!.date);
      }
    }
    assert.deepEqual(pendingTests(p), TEST_KEYS.filter((k) => !entry.tests[k]));
  }
});

test("ai-benchmark is never offered (validation keeps it Data pending)", () => {
  assert.ok(!(TEST_KEYS as string[]).includes("ai-benchmark"));
});

test("the file stays small", () => {
  const bytes = JSON.stringify(file).length;
  assert.ok(bytes < 60_000, `evidence.json is ${bytes} bytes`);
});

// A phone whose camera and battery tests were pending when the visitor watched, then published.
const tested = phones.find((p) => scoreFactor(p, "independent-camera-score", 1).counted && scoreFactor(p, "independent-endurance", 1).counted)!;
const pending = (p: PhoneData, keys: string[]): PhoneData => ({
  ...p,
  factors: Object.fromEntries(
    Object.entries(p.factors).map(([k, f]) =>
      keys.includes(k) ? [k, { ...f!, value: "Data pending", measure: null, evidence: "Data pending", reportedBy: "none", sourceId: null, date: null }] : [k, f],
    ),
  ),
});
const before = pending(tested, ["independent-camera-score", "independent-endurance"]);
const slug = tested.identity.slug;

test("only pending tests are offered", () => {
  assert.deepEqual(pendingTests(before, ["independent-camera-score", "independent-endurance", "battery-capacity"]), ["independent-camera-score", "independent-endurance"]);
  assert.deepEqual(pendingTests(tested, ["independent-camera-score"]), []);
});

const watch: TestWatch[] = [{ slug, tests: pendingTests(before, ["independent-camera-score", "independent-endurance"]), since: "2026-10-27" }];

test("no alert while the tests are still pending", () => {
  assert.deepEqual(landed(watch, evidenceFile([before], "t")), []);
});

test("an alert for each watched test once published, with the published value", () => {
  const got = landed(watch, evidenceFile([tested], "t"));
  assert.deepEqual(
    got.map((x) => [x.slug, x.test, x.result.v]),
    [
      [slug, "independent-camera-score", tested.factors["independent-camera-score"]!.value],
      [slug, "independent-endurance", tested.factors["independent-endurance"]!.value],
    ],
  );
  assert.equal(got[0].name, tested.identity.model);
});

test("only the test that landed alerts", () => {
  const half = evidenceFile([pending(tested, ["independent-camera-score"])], "t");
  assert.deepEqual(landed(watch, half).map((x) => x.test), ["independent-endurance"]);
});

test("a phone missing from the file is skipped, not an error", () => {
  assert.deepEqual(landed([{ slug: "no-such-phone", tests: ["cpu-benchmark"], since: "2026-10-27" }], file), []);
});

console.log(`✓ Tested-alerts: ${n} tests passed`);
