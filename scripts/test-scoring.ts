// Scoring tests: rubric math on a synthetic fixture, then a run over real phones.
import assert from "node:assert/strict";
import { phones } from "../data/phones/index.ts";
import { FACTORS, GROUPS } from "../lib/rubrics.ts";
import { diffStates, statesOf } from "../lib/changelog.ts";
import { MIN_COVERAGE, classOf, rateFactor, scoreGroup, scorePhone } from "../lib/scoring.ts";
import { matchPhones } from "../lib/matcher.ts";
import { compare, withinMargin } from "../lib/compare.ts";
import { allPairs, pairSlug } from "../lib/phones.ts";
import { CATEGORY_IDS, PRIORITY_IDS } from "../lib/types.ts";
import type { PhoneData } from "../lib/types.ts";

// 1. Rubric math
assert.equal(rateFactor(FACTORS["display-refresh-rate"], 60), 0);
assert.equal(rateFactor(FACTORS["display-refresh-rate"], 144), 10);
assert.equal(rateFactor(FACTORS["display-refresh-rate"], 120), 7.1);
assert.equal(rateFactor(FACTORS["display-refresh-rate"], 200), 10, "clamped high");
assert.equal(rateFactor(FACTORS["launch-price-usd"], 900), 5, "inverted rubric");
assert.equal(rateFactor(FACTORS["pro-video-formats"], "log"), 8);
assert.equal(rateFactor(FACTORS["pro-video-formats"], "bogus"), null);
assert.equal(rateFactor(FACTORS["ram"], "12"), null, "string on numeric rubric is rejected");

// 2. Group score: pending factors excluded from score, lower coverage; unverified sources excluded
const fixture = {
  sources: [
    { id: "ok", name: "x", publisher: "Lab", url: "https://example.com", accessed: "2026-10", status: "verified" },
    { id: "bad", name: "y", publisher: "Lab", url: null, accessed: "2026-10", status: "unavailable", note: "dead" },
  ],
  factors: {
    "display-refresh-rate": { value: "120Hz", measure: 120, evidence: "Official specification", reportedBy: "manufacturer", sourceId: "ok", date: "2026-01" },
    "cooling-design": { value: "Vapor chamber", measure: "vapor-chamber", evidence: "Manufacturer claim", reportedBy: "manufacturer", sourceId: "ok", date: "2026-01" },
    "gpu-benchmark": { value: "5000", measure: 5000, evidence: "Independent measurement", reportedBy: "independent", sourceId: "bad", date: "2026-01" },
    "sustained-performance": { value: "Pending", measure: null, evidence: "Data pending", reportedBy: "none", sourceId: null, date: null },
  },
} as unknown as PhoneData;

const g = scoreGroup(fixture, "gaming");
// counted: refresh (15 × 7.1) + cooling (10 × 8) → (106.5 + 80) / 25 = 7.46 → 7.5
assert.equal(g.score, 7.5);
assert.equal(g.coverage, 25);
assert.equal(g.factors.find((f) => f.key === "gpu-benchmark")?.exclusion, "Source could not be verified.");
console.log("✓ fixture gaming:", g.formula, `| coverage ${g.coverage}%`);

// Stability is capped by the graphics rating when both are evidenced
const capped = scoreGroup(
  {
    ...fixture,
    factors: {
      "gpu-benchmark": { value: "750", measure: 750, evidence: "Independent measurement", reportedBy: "independent", sourceId: "ok", date: "2026-01" },
      "sustained-performance": { value: "95%", measure: 95, evidence: "Independent measurement", reportedBy: "independent", sourceId: "ok", date: "2026-01" },
    },
  } as unknown as PhoneData,
  "gaming",
);
assert.equal(capped.factors.find((f) => f.key === "sustained-performance")?.rating, 1, "stability capped at the GPU rating (1.0)");
console.log("✓ stability cap:", capped.formula);

const empty = scoreGroup(fixture, "ai");
assert.equal(empty.score, null);
assert.equal(empty.coverage, 0);
console.log("✓ fixture ai:", empty.explanation);

// 3. Real phones
if (phones.length < 2) console.log(`(only ${phones.length} real phone(s) registered — add more to run the comparison check)`);
for (const p of phones.slice(0, 2)) {
  const s = scorePhone(p);
  console.log(`\n${p.identity.model} — overall ${s.overall ?? "n/a"}, coverage ${s.coverage}%`);
  for (const gr of Object.values(s.groups)) {
    console.log(`  ${gr.name.padEnd(13)} ${String(gr.score ?? "—").padStart(4)}  cov ${String(gr.coverage).padStart(3)}%  ${gr.formula}`);
    for (const f of gr.factors) {
      if (f.counted) assert.ok(f.rating !== null && f.rating >= 0 && f.rating <= 10);
      else assert.equal(f.rating, null);
    }
  }
}

// 4. Matcher
if (phones.length >= 2) {
  const res = matchPhones(phones, { photography: 3, battery: 2, ai: 1 });
  assert.ok(res.ranked.length === phones.length);
  assert.ok(res.unscored.includes("ai"), "AI has no scored data and must be reported as such");
  console.log(`\n✓ matcher: best ${res.ranked[0].phone.identity.model} ${res.ranked[0].fit}% — unscored priorities: ${res.unscored.join(", ")}`);
}
// 5. Missing evidence must never help a phone.
for (const phone of phones) {
  const s = scorePhone(phone);
  for (const id of PRIORITY_IDS) {
    const g = s.groups[id];
    assert.equal(g.provisional, g.score !== null && g.coverage < MIN_COVERAGE, `${phone.identity.slug} ${id}: provisional flag`);
    assert.equal(g.confident, g.provisional ? null : g.score, `${phone.identity.slug} ${id}: confident score`);
  }
  if (s.overall !== null)
    assert.ok(CATEGORY_IDS.every((id) => s.groups[id].confident !== null), `${phone.identity.slug}: overall needs every use case ≥ ${MIN_COVERAGE}%`);
  for (const id of s.topUseCases) assert.ok(s.groups[id].confident !== null, `${phone.identity.slug}: top use case ${id} must not be provisional`);
}
for (const [a, b] of allPairs()) {
  for (const q of compare(a, b).questions) {
    if (q.winner === "a" || q.winner === "b")
      assert.ok(q.a.confident !== null && q.b.confident !== null, `${pairSlug(a, b)} ${q.id}: winner named on provisional evidence`);
  }
}
// Missing evidence never helps: a priority without a confident score counts as 0 in the fit.
for (const id of PRIORITY_IDS) {
  const res = matchPhones(phones, { [id]: 3, battery: 1 });
  for (const r of res.ranked) {
    const expected = Math.round((100 * r.lines.filter((l) => !res.unscored.includes(l.id)).reduce((t, l) => t + l.weight * (l.score ?? 0), 0)) /
      (10 * r.lines.filter((l) => !res.unscored.includes(l.id)).reduce((t, l) => t + l.weight, 0) || 1));
    assert.equal(r.fit, expected, `${r.phone.identity.slug} ${id}: unmeasured priorities must count as 0`);
  }
  for (let i = 1; i < res.ranked.length; i++) assert.ok(res.ranked[i - 1].fit >= res.ranked[i].fit, `${id}: ranking follows fit`);
}
// Different priorities must be able to produce different winners (no single phone always wins).
const winners = new Set(PRIORITY_IDS.filter((id) => id !== "ai").map((id) => matchPhones(phones, { [id]: 3 }).ranked[0].phone.identity.slug));
assert.ok(winners.size >= 3, `only ${winners.size} distinct winners across priorities`);
console.log(`✓ provisional rule: scores under ${MIN_COVERAGE}% coverage never rank, win comparisons or build the overall score`);

// 6. Pair URLs are stable: alphabetical and unique.
const slugs = allPairs().map(([a, b]) => pairSlug(a, b));
assert.equal(new Set(slugs).size, (phones.length * (phones.length - 1)) / 2);
for (const [a, b] of allPairs()) assert.ok(a.identity.slug < b.identity.slug, "pair order is alphabetical");
console.log(`✓ ${slugs.length} comparison pairs, every pair once, stable URLs`);

// 7. Price classes: only the 10/10 mark moves, and only for lower classes.
assert.equal(rateFactor(FACTORS["max-4k-framerate"], 60, "mid"), 10, "4K60 tops the mid class");
assert.equal(rateFactor(FACTORS["max-4k-framerate"], 60), 5, "4K60 is half marks on the market scale");
assert.equal(rateFactor(FACTORS["max-4k-framerate"], 60, "flagship"), 5, "flagship class is the market scale");
assert.equal(rateFactor(FACTORS["pro-video-formats"], "none", "budget"), 3, "feature levels never move");
for (const p of phones) {
  const m = scorePhone(p);
  const c = scorePhone(p, "class");
  for (const id of PRIORITY_IDS) {
    assert.equal(c.groups[id].coverage, m.groups[id].coverage, `${p.identity.slug} ${id}: class scale never changes coverage`);
    if (m.groups[id].score !== null) assert.ok((c.groups[id].score as number) >= (m.groups[id].score as number), `${p.identity.slug} ${id}: class score below market score`);
  }
  if (classOf(p) === "flagship" || classOf(p) === null) assert.deepEqual(c.overall, m.overall, `${p.identity.slug}: flagship/unclassed overall unchanged`);
  if (p.pricing.launchPriceUSD === null) assert.ok(classOf(p) === null || p.factors["cpu-benchmark"]?.measure != null, `${p.identity.slug}: unpriced class needs a measured CPU`);
}
for (const [a, b] of allPairs()) {
  const r = compare(a, b);
  if (classOf(a) !== classOf(b) || classOf(a) === null) assert.equal(r.sa.inClass || r.sb.inClass, false, `${pairSlug(a, b)}: cross-class pair must use the market scale`);
}
console.log("✓ price classes: only the 10/10 mark moves; cross-class comparisons use the full-market scale");

// 8. The margin is exact: a 0.3 lead names a winner, a 0.2 lead is a tie (scores have one decimal; no float drift).
assert.equal(withinMargin(7.0, 6.7), false, "7.0 vs 6.7 is a 0.3 lead, not a tie");
assert.equal(withinMargin(6.9, 6.7), true);
for (const [a, b] of allPairs())
  for (const q of compare(a, b).questions)
    if (q.a.confident !== null && q.b.confident !== null && Math.round(Math.abs(q.a.confident - q.b.confident) * 10) >= 3)
      assert.notEqual(q.winner, "tie", `${pairSlug(a, b)} ${q.id}: a lead of 0.3 or more must name a winner`);
console.log("✓ margin: leads of 0.3 or more always name a winner");

// 9. Changelog: new evidence is logged as evidence, a rubric change as a method change, nothing else moves.
{
  const before = statesOf(phones);
  assert.deepEqual(diffStates(before, statesOf(phones), "2026-01-01"), [], "no change, no entries");
  const p = phones.find((x) => x.factors["independent-camera-score"]?.evidence === "Data pending")!;
  const withTest = { ...p, factors: { ...p.factors, "independent-camera-score": { ...p.factors["display-size"]!, measure: 140 } } };
  const ev = diffStates(before, statesOf(phones.map((x) => (x === p ? withTest : x))), "2026-01-01");
  assert.equal(ev.length, 1);
  assert.ok(ev[0].type === "evidence" && ev[0].phone === p.identity.slug && ev[0].factors[0].key === "independent-camera-score" && ev[0].factors[0].to === 140);
  const w = GROUPS.photography.factors[0];
  const saved = w.weight;
  w.weight = saved + 20;
  try {
    const m = diffStates(before, statesOf(phones), "2026-01-01");
    assert.ok(m.length === 1 && m[0].type === "method" && m[0].phones.length > 0, "a weight change is one method entry");
    assert.ok(m[0].type === "method" && m[0].phones.every((x) => x.scores.some((s) => s.field === "photography" || s.field === "overall" || s.field === "coverage")));
  } finally {
    w.weight = saved;
  }
}
console.log("✓ changelog: evidence and method changes are told apart");

console.log("\nAll scoring tests passed.");
