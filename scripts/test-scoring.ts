// Scoring tests: rubric math on a synthetic fixture, then a run over real phones.
import { AVAILABILITY } from "../data/availability.ts";
import { availabilityOf, availabilityText, checkAvailability } from "../lib/availability.ts";
import assert from "node:assert/strict";
import { phones } from "../data/phones/index.ts";
import { FACTORS, GROUPS } from "../lib/rubrics.ts";
import { diffStates, statesOf } from "../lib/changelog.ts";
import { MIN_SOLID_AREAS, bestInClassSlugs } from "../lib/bestpick.ts";
import { basisNote } from "../lib/labels.ts";
import { MIN_COVERAGE, VALUE_POINTS_PER_OVERALL_POINT, rankScore, trust, bestFor, buildValueModel, classOf, classStanding, expectedOverall, fitPriceCurve, localValueRanking, rateFactor, registerMarket, scoreFactor, scoreGroup, scorePhone, valueAt, valueModel } from "../lib/scoring.ts";
import { rateFor } from "../lib/prices.ts";
import { VALUE_KEYS, explanation } from "../lib/labels.ts";
import { VALUE_TEXT } from "../lib/scoring.ts";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import type { LocalOffer } from "../lib/scoring.ts";
import { PRICES_FRESH, officialListing } from "../lib/prices.ts";
import { PRICE_SOURCES } from "../data/price-sources.ts";
import { matchPhones } from "../lib/matcher.ts";
import { AT_TOP, compare, withinMargin } from "../lib/compare.ts";
import { compareThree } from "../lib/compare3.ts";
import { leadHolds, sharedScores } from "../lib/compare.ts";
import { allPairs, pairSlug } from "../lib/phones.ts";
import { CATEGORY_IDS, PRIORITY_IDS } from "../lib/types.ts";
import type { PhoneData } from "../lib/types.ts";

// 1. Rubric math
assert.equal(rateFactor(FACTORS["display-refresh-rate"], 60), 0);
assert.equal(rateFactor(FACTORS["display-refresh-rate"], 144), 10);
assert.equal(rateFactor(FACTORS["display-refresh-rate"], 120), 7.1);
assert.equal(rateFactor(FACTORS["display-refresh-rate"], 200), 10, "clamped high");
assert.equal(rateFactor(FACTORS["launch-price-usd"], 900), null, "price is not rated by itself: Value is relative to the catalogue");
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

// "Confirmed absent": a yes/no feature missing from the full official spec sheet scores the rubric's own
// "none" level and counts as evidence; it is refused for measurements and for any other level.
{
  const src = { id: "spec", name: "Spec sheet", publisher: "Maker", url: "https://example.com", accessed: "2026-11", status: "verified" };
  const absent = (measure: number | string, extra = {}) => ({ value: "Not listed", measure, evidence: "Confirmed absent", reportedBy: "manufacturer", sourceId: "spec", date: "2026-11-04", ...extra });
  const travel = (satellite: object) =>
    ({
      sources: [src],
      factors: {
        "esim-support": { value: "both", measure: "physical-and-esim", evidence: "Official specification", reportedBy: "manufacturer", sourceId: "spec", date: "2026-11" },
        "independent-endurance": { value: "27h", measure: 27, evidence: "Independent measurement", reportedBy: "independent", sourceId: "spec", date: "2026-11" },
        "satellite-messaging": satellite,
      },
    }) as unknown as PhoneData;
  const sat = (g: ReturnType<typeof scoreGroup>) => g.factors.find((f) => f.key === "satellite-messaging")!;
  const pending = scoreGroup(travel({ value: "Data pending", measure: null, evidence: "Data pending", reportedBy: "none", sourceId: null, date: null }), "travel");
  assert.equal(pending.score, 10, "a phone with the feature merely pending scores 10...");
  assert.equal(pending.coverage, 85, "...on only 85% coverage");
  const confirmed = scoreGroup(travel(absent("none")), "travel");
  assert.equal(confirmed.score, 8.5, "confirmed absent scores the rubric's none level (0): (55×10 + 30×10 + 15×0) ÷ 100");
  assert.equal(confirmed.coverage, 100, "confirmed absence counts as evidence for coverage");
  assert.equal(confirmed.provisional, false);
  assert.equal(sat(scoreGroup(travel(absent("none", { sourceId: "missing" })), "travel")).exclusion, "No source attached.", "still needs a source");
  assert.equal(sat(scoreGroup(travel(absent("emergency-only")), "travel")).exclusion, "Absence can only be confirmed for a yes/no feature.", "must be the none level");
  for (const [key, group] of [["battery-capacity", "battery"], ["cpu-benchmark", "productivity"], ["ram", "productivity"]] as const) {
    const f = scoreGroup({ sources: [src], factors: { [key]: absent(0) } } as unknown as PhoneData, group).factors.find((x) => x.key === key)!;
    assert.equal(f.counted, false, `${key} can never be confirmed absent`);
  }
  assert.deepEqual(
    Object.values(FACTORS).filter((f) => f.absent !== undefined).map((f) => f.key).sort(),
    ["esim-support", "ip-rating", "pro-video-formats", "satellite-messaging", "wireless-charging"],
    "the yes/no allow-list (ip-rating added on purpose; peak brightness is a measurement and never belongs here)",
  );
  for (const f of Object.values(FACTORS).filter((x) => x.absent !== undefined))
    assert.notEqual(rateFactor(f, f.absent as number | string), null, `${f.key}: absent measure must be rateable by its own rubric`);
  console.log("✓ confirmed absent:", confirmed.formula);
}

// Stability is capped by the graphics rating when both are evidenced
const capped = scoreGroup(
  {
    ...fixture,
    factors: {
      "gpu-benchmark": { value: "850", measure: 850, evidence: "Independent measurement", reportedBy: "independent", sourceId: "ok", date: "2026-01" },
      "sustained-performance": { value: "95%", measure: 95, evidence: "Independent measurement", reportedBy: "independent", sourceId: "ok", date: "2026-01" },
    },
  } as unknown as PhoneData,
  "gaming",
);
assert.equal(capped.factors.find((f) => f.key === "sustained-performance")?.rating, 1, "stability capped at the GPU rating (1.0)");
console.log("✓ stability cap:", capped.formula);

const empty = scoreGroup({ ...fixture, factors: {} }, "video");
assert.equal(empty.score, null);
assert.equal(empty.coverage, 0);
console.log("✓ a phone with no evidence:", empty.explanation);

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
  const res = matchPhones(phones, { photography: 3, battery: 2 });
  assert.ok(res.ranked.length === phones.length);
  assert.deepEqual(res.unscored, [], "every priority offered has scored data");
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
// Ranking uses rankScore: well-evidenced scores count as shown, thin or provisional ones are pulled towards the market
// median by how little evidence stands behind them, and an area with no score at all counts as 0 (never a guess).
for (const id of PRIORITY_IDS) {
  const res = matchPhones(phones, { [id]: 3, battery: 1 });
  for (const r of res.ranked) {
    const s = scorePhone(r.phone);
    const used = r.lines.filter((l) => !res.unscored.includes(l.id));
    const expected = Math.round((100 * used.reduce((t, l) => t + l.weight * rankScore(s.groups[l.id]), 0)) / (10 * used.reduce((t, l) => t + l.weight, 0) || 1));
    assert.equal(r.fit, expected, `${r.phone.identity.slug} ${id}: the fit is the weighted mean of the counted scores`);
    for (const l of r.lines) {
      const g = s.groups[l.id];
      if (g.score === null) assert.equal(l.counted, 0, `${r.phone.identity.slug} ${l.id}: no score counts as 0`);
      else if (trust(g) === 1) assert.equal(l.counted, g.score, `${r.phone.identity.slug} ${l.id}: full trust counts the displayed score unchanged`);
      else assert.ok(l.counted > 0, `${r.phone.identity.slug} ${l.id}: some evidence is never counted as nothing`);
      assert.equal(l.score, g.confident, "the displayed score is never changed by ranking");
    }
  }
  for (let i = 1; i < res.ranked.length; i++) assert.ok(res.ranked[i - 1].fit >= res.ranked[i].fit, `${id}: ranking follows fit`);
}
// The shrinkage ramp: no cliff, nothing at full trust moves, nothing is invented.
{
  const med = valueModel().medians.gaming!;
  const g = (coverage: number, evidenced = 3, score: number | null = 9) =>
    ({ id: "gaming", score, coverage, evidenced, factorCount: 4, thin: evidenced < 3, provisional: coverage < 60 }) as unknown as ReturnType<typeof scoreGroup>;
  assert.equal(rankScore(g(100)), 9, "full evidence: the displayed score");
  assert.equal(rankScore(g(80)), 9, "80% coverage and three factors already earn full trust");
  assert.equal(rankScore(g(0, 0, null)), 0, "no score at all counts as 0");
  let prev = rankScore(g(1));
  for (let c = 2; c <= 100; c++) {
    const now = rankScore(g(c));
    assert.ok(Math.abs(now - prev) <= Math.abs(9 - med) / 80 + 1e-9, `no cliff between ${c - 1}% and ${c}% coverage`);
    assert.ok(now >= prev - 1e-9, "above the median, more evidence never lowers the counted score");
    prev = now;
  }
  assert.ok(rankScore(g(35)) > med && rankScore(g(35)) < 9, "35% coverage: between the median and the shown score, neither 0 nor full credit");
  assert.ok(rankScore(g(70)) > rankScore(g(35)), "70% counts for more than 35%, as it should, but not 9 times more");
  // Thin groups (fewer than 3 evidenced factors) are held back even at high coverage; a below-median score is lifted towards the median.
  assert.ok(rankScore(g(85, 2)) < 9);
  assert.ok(rankScore(g(40, 3, 1)) > 1, "a weak, thinly evidenced score is lifted towards the median: the deliberate neutral choice");
  // The catalogue median is the whole catalogue's, not the filtered list's.
  const before = valueModel().medians.gaming;
  matchPhones(phones, { gaming: 3 }, { brands: ["samsung"] });
  assert.equal(valueModel().medians.gaming, before);
  // The audit case: S26 video 8.8 at 70% vs S26 Plus 5.0 at 35% used to be 88% against 0. Now both count, S26 ahead.
  const s26 = phones.find((x) => x.identity.slug === "galaxy-s26")!, s26p = phones.find((x) => x.identity.slug === "galaxy-s26-plus")!;
  const [a, b] = [rankScore(scorePhone(s26).groups.video), rankScore(scorePhone(s26p).groups.video)];
  assert.ok(a > b && b > 0, `S26 video counts ${a.toFixed(1)}, S26 Plus ${b.toFixed(1)}: neither is thrown away`);
}
// Thin evidence: labelled, never decisive.
{
  let thinSeen = 0;
  for (const p of phones) {
    const s = scorePhone(p);
    for (const id of PRIORITY_IDS) {
      const g = s.groups[id];
      assert.equal(g.thin, g.score !== null && g.factorCount >= 3 && g.evidenced < 3, `${p.identity.slug} ${id}: thin flag`);
      assert.equal(g.solid, g.thin ? null : g.confident);
      if (g.thin) {
        thinSeen++;
        assert.match(g.explanation, /based on \d of \d factors|It is based on \d of \d factors/);
        assert.ok(basisNote("en", g) === `based on ${g.evidenced} of ${g.factorCount} factors`);
      }
    }
    for (const id of s.topUseCases) assert.equal(s.groups[id].thin, false, `${p.identity.slug}: a thin area is never a top use case`);
    assert.deepEqual(s.thinAreas, CATEGORY_IDS.filter((id) => s.groups[id].thin));
  }
  assert.ok(thinSeen > 20, "the real catalogue has thin groups (video, mostly)");
  let unknowns = 0;
  for (const [x, y] of allPairs())
    for (const q of compare(x, y).questions) {
      if (q.a.thin || q.b.thin) {
        assert.equal(q.winner, "unknown", `${pairSlug(x, y)} ${q.id}: a thin score cannot win or tie a comparison`);
        if (q.a.score !== null && q.b.score !== null && !q.a.provisional && !q.b.provisional) {
          unknowns++;
          assert.match(q.verdict, /evidenced factors/);
        }
      }
    }
  assert.ok(unknowns > 0);
  // A best pick needs at least four solid areas.
  for (const slug of bestInClassSlugs(phones)) assert.ok(scorePhone(phones.find((p) => p.identity.slug === slug)!).thinAreas.length <= 1, `${slug}: best pick on thin evidence`);
  console.log(`✓ thin evidence: ${thinSeen} thin groups are labelled; none decides a comparison, a top use case or a best pick alone; ${unknowns} comparison questions are "not enough evidence" because of it`);
}
// Different priorities must be able to produce different winners (no single phone always wins).
const winners = new Set(PRIORITY_IDS.map((id) => matchPhones(phones, { [id]: 3 }).ranked[0].phone.identity.slug));
assert.ok(winners.size >= 3, `only ${winners.size} distinct winners across priorities`);
// Ties: equal rounded percentages are ordered by the unrounded fit, then evidence, then name, never by file order.
{
  const sel = { battery: 3, photography: 1 } as const;
  const res = matchPhones(phones, sel).ranked;
  for (let i = 1; i < res.length; i++) {
    const a = res[i - 1], b = res[i];
    assert.ok(a.exactFit >= b.exactFit - 1e-9, "ranked by the unrounded fit");
    assert.equal(a.fit, Math.round(a.exactFit), "the shown % is the rounded exact fit");
  }
  const reversed = matchPhones([...phones].reverse(), sel).ranked.map((r) => r.phone.identity.slug);
  assert.deepEqual(reversed, res.map((r) => r.phone.identity.slug), "order does not depend on the order of the phone files");
  // Phones with no evidence at all (every priority scores 0 for everyone) are also ordered stably, by name.
  const bare = phones.map((p) => ({ ...p, factors: {} }));
  const zeros = matchPhones([...bare].reverse(), { video: 3 }).ranked.map((r) => r.phone.identity.slug);
  assert.deepEqual(zeros, matchPhones(bare, { video: 3 }).ranked.map((r) => r.phone.identity.slug), "all-zero results are in a stable order too");
  console.log("✓ matcher ties: unrounded fit, then evidence, then name; independent of file order");
}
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
// One honest number: a comparison shows exactly the overall and area scores the phone's own page, card and library show.
for (const [a, b] of allPairs()) {
  const r = compare(a, b);
  const [ma, mb] = [scorePhone(a), scorePhone(b)];
  assert.equal(r.sa.inClass || r.sb.inClass, false, `${pairSlug(a, b)}: comparisons use the market scale`);
  assert.equal(r.sa.overall, ma.overall, `${pairSlug(a, b)}: compare overall equals the phone's overall`);
  assert.equal(r.sb.overall, mb.overall);
  for (const id of PRIORITY_IDS) assert.equal(r.sa.groups[id].score, ma.groups[id].score, `${pairSlug(a, b)} ${id}`);
}
// No surface may score on the class scale: only lib/scoring.ts (classStanding) and the history backfill do.
{
  const hits: string[] = [];
  const walk = (dir: string) => {
    for (const f of readdirSync(dir)) {
      if (["node_modules", ".next", "out", ".git", "supabase", ".claude"].includes(f)) continue;
      const p = join(dir, f);
      if (statSync(p).isDirectory()) walk(p);
      else if (/\.(ts|tsx)$/.test(f) && !/(^|\/)(scoring\.ts|changelog-backfill\.ts|test-scoring\.ts)$/.test(p.replaceAll("\\", "/")) && /scorePhone\([^)]*"class"\)/.test(readFileSync(p, "utf8"))) hits.push(p);
    }
  };
  walk(fileURLToPath(new URL("..", import.meta.url)));
  assert.deepEqual(hits, [], "headline scores must not be computed on the class scale");
}
// The secondary read: rank among phones in the same class, on the class scale, never the headline.
{
  const standings = phones.map((p) => ({ p, st: classStanding(p, phones) })).filter((x) => x.st);
  assert.ok(standings.length > 5, "some phones have a class standing");
  for (const { p, st } of standings) {
    assert.equal(st!.cls, classOf(p));
    assert.equal(st!.score, scorePhone(p, "class").overall);
    assert.ok(st!.rank >= 1 && st!.rank <= st!.of, `${p.identity.slug}: rank within the class`);
  }
  for (const p of phones) if (scorePhone(p).overall === null) assert.equal(classStanding(p, phones), null, `${p.identity.slug}: no overall, no standing`);
}
// The two lines on a phone page must not contradict: a phone has the best-pick badge exactly when it has the highest
// overall in its price class AND ranks first among phones at its price. Worked out here without lib/bestpick.ts.
{
  const badge = bestInClassSlugs(phones);
  const eligible = phones.map((p) => ({ p, cls: classOf(p), s: scorePhone(p) })).filter((x) => x.cls !== null && x.s.overall !== null && x.s.areasTotal - x.s.thinAreas.length >= MIN_SOLID_AREAS);
  const without: string[] = [];
  for (const cls of new Set(eligible.map((x) => x.cls))) {
    const peers = eligible.filter((x) => x.cls === cls);
    const max = Math.max(...peers.map((x) => x.s.overall as number));
    const winners = peers.filter((x) => x.s.overall === max && classStanding(x.p, phones)?.rank === 1);
    if (!winners.length) without.push(cls as string);
    for (const x of peers) assert.equal(badge.has(x.p.identity.slug), winners.includes(x), `${x.p.identity.slug}: the badge must mean first on both scales, and first on both scales must mean the badge`);
  }
  for (const slug of badge) assert.ok(eligible.some((x) => x.p.identity.slug === slug), `${slug}: badge without a class, an overall or enough solid areas`);
  console.log(`✓ best pick: first on both scales or no badge (price classes without one now: ${without.join(", ") || "none"})`);
}
console.log("✓ one number: comparisons, pages and cards share the market scale; the class standing is secondary only");

// 8. The margin is exact: a 0.3 lead names a winner, a 0.2 lead is a tie (scores have one decimal; no float drift).
assert.equal(withinMargin(7.0, 6.7), false, "7.0 vs 6.7 is a 0.3 lead, not a tie");
assert.equal(withinMargin(6.9, 6.7), true);
for (const [a, b] of allPairs())
  for (const q of compare(a, b).questions)
    if (q.a.confident !== null && q.b.confident !== null && Math.round(Math.abs(q.a.confident - q.b.confident) * 10) >= 3)
      assert.notEqual(q.winner, "tie", `${pairSlug(a, b)} ${q.id}: a lead of 0.3 or more is never a tie`);
console.log("✓ margin: leads of 0.3 or more are never called a tie");

// 8b. Two phones not tested the same way: the higher score names a winner only if that phone also leads on the factors
// evidenced for both. Worked out here from the raw factors, over every pair, in both orders.
{
  let held = 0;
  let uneven = 0;
  for (const [a, b] of allPairs()) {
    const back = compare(b, a).questions;
    for (const q of compare(a, b).questions) {
      const at = `${pairSlug(a, b)} ${q.id}`;
      const mirror = back.find((x) => x.id === q.id)!;
      assert.equal(mirror.winner, q.winner === "a" ? "b" : q.winner === "b" ? "a" : q.winner, `${at}: the order of the phones changed the answer`);
      assert.equal(q.uneven !== null, mirror.uneven !== null, `${at}: the order of the phones changed the reason`);
      const oneSided = q.a.factors.filter((f, i) => f.counted !== q.b.factors[i].counted);
      if (q.uneven) {
        uneven++;
        assert.equal(q.winner, "unknown", `${at}: an uneven lead must not name a winner`);
        assert.ok(oneSided.length > 0 && q.uneven.only.length === oneSided.length, `${at}: the one-sided factors must be listed`);
        assert.ok(q.uneven.only.every((r) => (r.a === null) !== (r.b === null)), `${at}: each is known for exactly one phone`);
        assert.notEqual(q.uneven.leader, (q.a.confident as number) > (q.b.confident as number) ? "a" : "b", `${at}: the higher score leads on shared factors too, so it should have won`);
      }
      if (q.winner !== "a" && q.winner !== "b") continue;
      const [w, l] = q.winner === "a" ? [q.a, q.b] : [q.b, q.a];
      assert.ok(leadHolds(w, l), `${at}: winner does not lead on the shared factors`);
      if (!oneSided.length) continue;
      held++;
      const both = w.factors.map((f, i) => [f, l.factors[i]] as const).filter(([x, y]) => x.counted && y.counted);
      assert.ok(both.some(([x, y]) => (x.rating as number) > (y.rating as number)), `${at}: the winner is ahead on no shared factor`);
    }
  }
  assert.ok(held > 0 && uneven > 0, "both outcomes occur in the real data");
  // Tested alike, the shared scores are the scores themselves.
  for (const p of phones) for (const g of Object.values(scorePhone(p).groups)) if (g.id !== "value" && g.confident !== null) assert.deepEqual(sharedScores(g, g), { a: g.confident, b: g.confident, even: true }, `${p.identity.slug} ${g.id}: shared score differs from the score`);
  console.log(`✓ not tested the same way: ${uneven} answers name no winner; ${held} uneven leads hold on the shared factors`);
}

// 9. Value: what the price curve says a phone's price usually buys, and how far the phone is above or below it.
{
  // 9a. The curve: exact on synthetic data, monotone, and refuses to guess on too little data.
  const exact = [100, 200, 400, 800, 1600].map((price) => ({ price, overall: 2 + 1.5 * Math.log(price / 100) }));
  const c = fitPriceCurve(exact)!;
  assert.ok(Math.abs(c.b - 1.5) < 1e-9 && Math.abs(c.a - (2 - 1.5 * Math.log(100))) < 1e-9, "least squares recovers a log-linear line");
  assert.ok(Math.abs(expectedOverall(c, 400) - (2 + 1.5 * Math.log(4))) < 1e-9);
  const falling = fitPriceCurve([100, 200, 400].map((price, i) => ({ price, overall: 8 - i })))!;
  assert.equal(falling.b, 0, "the slope never goes below zero: a dearer phone is not expected to be worse");
  assert.equal(fitPriceCurve([{ price: 100, overall: 5 }, { price: 200, overall: 6 }]), null, "two points are not a curve");
  assert.equal(buildValueModel(phones.slice(0, 3)), null, "too few phones to fit: Value stays pending rather than invented");

  // 9b. The real catalogue.
  const model = valueModel();
  assert.ok(model.n >= 20, "the curve is fitted on the phones with a price and a solid overall score");
  assert.ok(model.all.b > 0, "dearer phones score higher on average");
  const priced = phones.filter((p) => p.pricing.launchPriceUSD !== null);
  const reads: { slug: string; overall: number | null; value: number | null; price: number }[] = [];
  for (const p of phones) {
    const s = scorePhone(p);
    const v = s.groups.value;
    const price = p.pricing.launchPriceUSD;
    assert.equal(v.provisional, false);
    assert.equal(v.confident, v.score);
    if (price !== null && s.overall !== null) {
      assert.ok(v.score !== null, `${p.identity.slug}: a priced phone with a solid overall always gets a Value`);
      assert.ok((v.score as number) >= 0 && (v.score as number) <= 10);
      const r = valueAt(p, price)!;
      assert.equal(v.score, r.value);
      assert.equal(r.value, Math.round(Math.min(10, Math.max(0, 5 + VALUE_POINTS_PER_OVERALL_POINT * (r.overall - r.expected))) * 10) / 10);
      assert.ok(v.factors[0].counted && v.factors[0].rating === r.value);
      assert.match(v.explanation, /typically score/);
    } else {
      assert.equal(v.score, null, `${p.identity.slug}: no price or no solid overall means Value is pending`);
      assert.equal(v.coverage, 0);
    }
    reads.push({ slug: p.identity.slug, overall: s.overall, value: v.score, price: price ?? 0 });
  }
  // The point of the redesign: Value is not cheapness. It no longer moves against the overall score.
  const both = reads.filter((r) => r.overall !== null && r.value !== null && r.price > 0);
  const corr = (xs: number[], ys: number[]) => {
    const mx = xs.reduce((s, x) => s + x, 0) / xs.length, my = ys.reduce((s, y) => s + y, 0) / ys.length;
    return xs.reduce((s, x, i) => s + (x - mx) * (ys[i] - my), 0) / Math.sqrt(xs.reduce((s, x) => s + (x - mx) ** 2, 0) * ys.reduce((s, y) => s + (y - my) ** 2, 0));
  };
  const rOverall = corr(both.map((r) => r.overall as number), both.map((r) => r.value as number));
  const rPrice = corr(both.map((r) => Math.log(r.price)), both.map((r) => r.value as number));
  assert.ok(rPrice > -0.5, `Value must not simply fall as price rises (it did, r = -0.88, when it was cheapness): r = ${rPrice.toFixed(2)}`);
  assert.ok(rOverall > -0.5, `Value must not be the opposite of quality: r = ${rOverall.toFixed(2)}`);
  assert.ok(both.some((r) => (r.value as number) > 5) && both.some((r) => (r.value as number) < 5), "some phones beat their price, some do not");
  // A $199 phone is not a 10 for being cheap; the ranking is not price order.
  const cheapest = [...both].sort((a, b) => a.price - b.price)[0];
  assert.ok((cheapest.value as number) < 9.5, `${cheapest.slug}: the cheapest phone is not automatically the best value`);

  // The Arabic page rebuilds the Value sentence from the same numbers: the templates must match the scorer exactly.
  assert.deepEqual({ ...VALUE_KEYS }, { ...VALUE_TEXT }, "labels.ts and scoring.ts word Value the same");
  for (const p of phones) {
    const g = scorePhone(p).groups.value;
    assert.equal(explanation("en", g, MIN_COVERAGE), g.explanation);
    assert.ok(explanation("ar", g, MIN_COVERAGE).length > 20);
  }
  // 9c. Leave-one-out: a phone does not help set the line it is judged by.
  const probe = model.points.find((q) => q.price > 1000)!;
  const without = fitPriceCurve(model.points.filter((q) => q.slug !== probe.slug))!;
  assert.deepEqual(model.without.get(probe.slug), without);
  // 9d. Missing market fails loudly.
  registerMarket([]);
  assert.throws(() => scorePhone(phones[0]), /registerMarket/);
  registerMarket(phones); // restore
  assert.equal(scorePhone(phones[0], "market", { value: "skip" }).groups.value.score, null, "skip leaves Value uncomputed");

  // 9e. Value at local prices: cheapest in-stock configuration, converted at the dated rate, solid scores only.
  const solid = phones.filter((p) => scorePhone(p).overall !== null && p.pricing.launchPriceUSD !== null);
  const pending = phones.find((p) => scorePhone(p).overall === null);
  assert.ok(solid.length >= 2 && pending, "need two phones with an overall score and one without");
  const [a, b] = solid;
  const offer = (slug: string, price: number, inStock = true, variant = "256 GB") =>
    ({ slug, price, currency: "EGP", store: "Store", url: "https://example.com", variant, inStock, checked: "2026-10-01" }) as LocalOffer;
  const perUSD = rateFor("EGP")!.perUSD;
  const offers = [
    offer(a.identity.slug, 50_000, true, "512 GB"),
    offer(a.identity.slug, 40_000), // cheapest in stock: the one used
    offer(a.identity.slug, 20_000, false), // cheaper but out of stock: ignored
    offer(b.identity.slug, 10_000, false), // only out of stock: left out
    offer(pending!.identity.slug, 5_000), // priced but no overall score: never ranked
  ];
  const r = localValueRanking([a, b, pending!], offers, perUSD);
  assert.equal(r.ranked.length, 1, "only the phone with a solid overall score and an in-stock price ranks");
  assert.equal(r.ranked[0].offer.price, 40_000, "uses the cheapest in-stock configuration");
  const at = valueAt(a, 40_000 / perUSD)!;
  assert.equal(r.ranked[0].value, at.value, "Value at the converted local price");
  assert.equal(r.ranked[0].priceUSD, 40_000 / perUSD);
  assert.deepEqual(r.unscored.map((u) => u.phone.identity.slug), [pending!.identity.slug], "an unscored priced phone is listed, not ranked");
  // The same phone at a lower price is better value; order follows Value.
  const cheaper = valueAt(a, 20_000 / perUSD)!;
  assert.ok(cheaper.value >= at.value, "a lower price never lowers Value");
  const r2 = localValueRanking([a, b], [offer(a.identity.slug, 40_000), offer(b.identity.slug, 20_000)], perUSD);
  for (let i = 1; i < r2.ranked.length; i++) assert.ok(r2.ranked[i - 1].value >= r2.ranked[i].value, "ranking follows Value");
  // Real data: every ranked phone has a solid overall score and a real in-stock price.
  for (const currency of ["EGP", "SAR"] as const) {
    const real = localValueRanking(phones, PRICES_FRESH.filter((p) => p.currency === currency), rateFor(currency)!.perUSD);
    for (const x of real.ranked) assert.ok(x.overall === scorePhone(x.phone).overall && x.offer.inStock && x.offer.currency === currency, `${x.phone.identity.slug}: local value row`);
    for (const x of real.unscored) assert.equal(valueAt(x.phone, x.offer.price / rateFor(currency)!.perUSD), null);
    console.log(`✓ value at local prices (${currency}): ${real.ranked.map((x) => `${x.phone.identity.slug} ${x.value}`).join(", ") || "none ranked"}`);
  }
  console.log(`✓ value: curve through ${model.n} phones (expected overall = ${model.all.a.toFixed(2)} + ${model.all.b.toFixed(2)}·ln price), r(value, overall) = ${rOverall.toFixed(2)}, r(value, ln price) = ${rPrice.toFixed(2)}; ${priced.length} priced phones`);
}

// 10. Official listings come only from the price-source list, with or without a current price.
{
  const src = PRICE_SOURCES[0];
  assert.ok(officialListing(src.slug, src.market), "a phone with a price source is listed");
  assert.equal(officialListing(src.slug, src.market, [src], [])?.checked, null, "listed even before any price is read");
  assert.equal(officialListing(src.slug, src.market, [], []), null, "no price source, no listing");
  for (const p of phones)
    for (const m of ["EG", "SA"] as const)
      assert.equal(officialListing(p.identity.slug, m) !== null, PRICE_SOURCES.some((s) => s.slug === p.identity.slug && s.market === m), `${p.identity.slug} ${m}: listing follows price sources`);
  for (const m of ["EG", "SA"] as const) {
    const res = matchPhones(phones, { photography: 3 }, { officialIn: m });
    assert.ok(res.ranked.length > 0, `${m}: some phone is listed`);
    for (const r of res.ranked) assert.ok(officialListing(r.phone.identity.slug, m), `${m}: ${r.phone.identity.slug} kept without a listing`);
    assert.equal(res.ranked.length + res.filteredOut.length, phones.length);
  }
  console.log(`✓ official listings: ${PRICE_SOURCES.length} store pages, derived only from data/price-sources.ts; Find my phone filter keeps only listed phones`);
}
// 10b. Availability: unknown by default, strict shape, tracked store pages must agree, and the filter is honest.
{
  const ok = { status: "official" as const, url: "https://www.samsung.com/eg/smartphones/galaxy-s26/buy/", checked: "2026-10-27" };
  const slugs = ["a", "b"];
  const check = (table: Record<string, Record<string, unknown>>, sources: { slug: string; market: "EG" | "SA"; url: string }[] = []) =>
    checkAvailability(table as never, slugs, sources, "2026-11-04");
  assert.deepEqual(check({ a: { eg: ok } }), [], "a sourced official claim passes");
  assert.equal(availabilityOf("zzz", "EG").status, "unknown", "a phone with no entry is unknown");
  assert.equal(availabilityOf("a", "SA", { a: { eg: ok } }).status, "unknown", "a missing country is unknown");
  assert.ok(check({ zzz: { eg: ok } }).some((m) => /not a published phone/.test(m)));
  assert.ok(check({ a: { eg: { status: "official" } } }).length >= 2, "official without a URL and date fails");
  assert.ok(check({ a: { eg: { ...ok, checked: "2027-01-01" } } }).some((m) => /check date/.test(m)), "a future check date fails");
  assert.ok(check({ a: { sa: { ...ok } } }).some((m) => /country's own page/.test(m)), "an Egypt URL cannot back a Saudi claim");
  assert.deepEqual(check({ a: { sa: { ...ok, url: "https://sa.nothing.tech/products/phone-4a" } } }), [], "Nothing's Saudi store backs a Saudi claim");
  for (const url of ["https://ae.nothing.tech/products/phone-4a", "https://sa.nothing.tech.example.com/x", "https://sa.example.com/x"])
    assert.ok(check({ a: { sa: { ...ok, url } } }).some((m) => /country's own page/.test(m)), `${url} cannot back a Saudi claim`);
  assert.ok(check({ a: { eg: { ...ok, status: "not-sold" } } }).some((m) => /needs a note/.test(m)), "not-sold needs a note");
  assert.ok(check({ a: { sa: { status: "grey-import", url: "https://www.example.sa/x", checked: "2026-11-01" } } }).some((m) => /needs a note/.test(m)), "grey-import needs a cited note");
  assert.ok(check({ a: { eg: { status: "unknown", url: ok.url } } }).some((m) => /must not carry a source/.test(m)), "unknown carries no source");
  assert.ok(check({ a: { eg: { status: "maybe" } } }).some((m) => /bad status/.test(m)));
  assert.ok(check({ a: { fr: ok } }).some((m) => /unknown country/.test(m)));
  const src = [{ slug: "a", market: "EG" as const, url: ok.url }];
  assert.deepEqual(check({ a: { eg: ok } }, src), []);
  assert.ok(check({ a: { eg: { status: "unknown" } } }, src).some((m) => /must be "official"/.test(m)), "a tracked store page cannot be unknown");
  assert.ok(check({ a: { eg: { ...ok, url: "https://www.samsung.com/eg/other/" } } }, src).some((m) => /tracked store page/.test(m)));
  assert.deepEqual(checkAvailability(AVAILABILITY, phones.map((p) => p.identity.slug), PRICE_SOURCES, "2099-01-01"), [], "the real table passes");
  // The filter keeps only confirmed phones and words the reasons honestly (the real table has no not-sold entries yet).
  for (const m of ["EG", "SA"] as const) {
    const res = matchPhones(phones, { photography: 3 }, { officialSaleIn: m });
    assert.ok(res.ranked.length > 0 && res.filteredOut.length > 0, `${m}: some kept, some left out`);
    for (const r of res.ranked) assert.equal(availabilityOf(r.phone.identity.slug, m).status, "official");
    for (const f of res.filteredOut) assert.match(f.reason, /official sale in .* not confirmed/);
    assert.equal(res.ranked.length + res.filteredOut.length, phones.length);
    assert.equal(matchPhones(phones, { photography: 3 }, {}).ranked.length, phones.length, "no toggle, nobody left out");
  }
  assert.match(availabilityText("unknown", "EG"), /not confirmed/);
  assert.match(availabilityText("not-sold", "EG"), /warranty and update support may differ/);
  assert.match(availabilityText("official", "SA"), /yes/);
  assert.ok(availabilityText("not-sold", "EG", "ar") !== availabilityText("not-sold", "EG", "en"), "Arabic text exists");
  console.log("✓ availability: shape and source rules enforced, unknown by default, filter excludes unconfirmed phones with an honest reason");
}
// 11. Changelog: new evidence is logged as evidence, a rubric change as a method change, nothing else moves.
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

// 10. Ties show the values behind them; two phones maxed out say so, with the real 10/10 anchor.
{
  let ties = 0;
  let atTop = 0;
  for (const [a, b] of allPairs()) {
    const cls = null;
    for (const q of compare(a, b).questions) {
      const where = `${pairSlug(a, b)} ${q.id}`;
      if (q.winner !== "tie") {
        assert.equal(q.tie, null, `${where}: only ties carry tie detail`);
        continue;
      }
      ties++;
      assert.ok(q.tie, `${where}: a tie must carry its values`);
      assert.ok(q.tie.rows.length <= 3);
      if (q.tie.atTop) {
        atTop++;
        assert.ok((q.a.confident as number) >= AT_TOP && (q.b.confident as number) >= AT_TOP, `${where}: atTop needs both scores near 10`);
        assert.ok(q.tie.rows.length > 0 && q.tie.rows.every((r) => r.top && r.anchor !== null), `${where}: atTop rows must be maxed out with an anchor`);
        assert.ok(q.verdict.startsWith("Both at the top of our scale"), `${where}: atTop wording`);
      } else assert.ok(q.verdict.startsWith("Too close to call"), `${where}: tie wording`);
      for (const r of q.tie.rows) {
        const f = Object.values(FACTORS).find((d) => d.name === r.name)!;
        assert.equal(r.anchor, bestFor(f, cls)?.toLocaleString("en-US") ?? null, `${where} ${r.name}: anchor comes from the rubric on the scale used`);
      }
    }
  }
  console.log(`✓ ties: ${ties} tied questions carry their raw values; ${atTop} are both-at-the-top`);
}


// 12. Double counting and anchors (scoring method v2).
{
  const src = { id: "ok", name: "x", publisher: "Lab", url: "https://example.com", accessed: "2026-11", status: "verified" };
  const f = (measure: number | string, extra = {}) => ({ value: String(measure), measure, evidence: "Independent measurement", reportedBy: "independent", sourceId: "ok", date: "2026-11", ...extra });
  const pend = { value: "Data pending", measure: null, evidence: "Data pending", reportedBy: "none", sourceId: null, date: null };
  const battery = (factors: object) => ({ sources: [src], factors }) as unknown as PhoneData;
  const base = { "battery-capacity": f(6500), "wired-charging": f(100), "wireless-charging": f(50) };
  const withEnd = scoreGroup(battery({ ...base, "independent-endurance": f(27) }), "battery");
  const noEnd = scoreGroup(battery({ ...base, "independent-endurance": pend }), "battery");
  const w = (g: ReturnType<typeof scoreGroup>, k: string) => g.factors.find((x) => x.key === k)!.weight;
  assert.equal(w(withEnd, "battery-capacity"), 10, "capacity is a small share beside a measured endurance result");
  assert.equal(w(noEnd, "battery-capacity"), 40, "capacity carries more when endurance is not measured");
  assert.equal(withEnd.coverage, 100);
  // Coverage counts the base weights: stepping in for a missing measurement never makes a score look better evidenced.
  assert.equal(noEnd.coverage, 40, "capacity 10 + wired 20 + wireless 10 of 100: the substitute weight is not counted as evidence");
  assert.equal(noEnd.provisional, true);
  // Same capacity, same everything else: a measured endurance result decides the order, capacity does not.
  const bigCellPoor = scoreGroup(battery({ ...base, "battery-capacity": f(7500), "independent-endurance": f(12) }), "battery");
  const smallCellGood = scoreGroup(battery({ ...base, "battery-capacity": f(4500), "independent-endurance": f(22) }), "battery");
  assert.ok((smallCellGood.score as number) > (bigCellPoor.score as number), "a 4,500mAh phone that lasts longer beats a 7,500mAh phone that does not");
  // Travel: endurance, SIM and satellite, with satellite well under a third.
  const tw = GROUPS.travel.factors;
  assert.ok(tw.find((x) => x.key === "satellite-messaging")!.weight <= 20 && tw.find((x) => x.key === "independent-endurance")!.weight < 35);
  assert.ok(tw.find((x) => x.key === "esim-support")!.weight > tw.find((x) => x.key === "satellite-messaging")!.weight);
  // Optional factors change nothing while pending.
  for (const [id, g] of Object.entries(GROUPS)) for (const x of g.factors) if (x.weightWithout) assert.ok(GROUPS[id as keyof typeof GROUPS].factors.some((o) => o.key === x.weightWithout!.key), `${id}: stand-in names a factor of its own group`);

  // Anchors: one written rule. The 10/10 mark sits a little above the best result measured in the catalogue, so the
  // leader reads near 9, except where the top of the scale is a real ceiling (a physical limit or the longest option
  // the market offers). Those are listed here, and everything else must leave headroom.
  const CEILING = new Set(["telephoto-optical-zoom", "ultrawide-resolution", "max-4k-framerate", "display-refresh-rate", "sustained-performance", "wireless-charging", "wired-charging", "main-sensor-size", "ram", "base-storage"]);
  for (const def of Object.values(FACTORS)) {
    if (def.rubric.kind !== "numeric") continue;
    for (const [c, v] of Object.entries(def.rubric.classBest ?? {})) assert.ok(v <= def.rubric.best, `${def.key}: ${c} classBest must not exceed the whole-market anchor`);
    if (CEILING.has(def.key)) continue;
    const measures = phones.map((p) => scoreFactor(p, def.key, 1)).filter((x) => x.counted);
    if (!measures.length) continue;
    const ratings = measures.map((x) => x.rating as number);
    assert.ok(Math.max(...ratings) <= 9.7, `${def.key}: the best measured phone must not saturate at 10 (best ${Math.max(...ratings)})`);
    assert.ok(ratings.filter((r) => r >= 9.5).length / ratings.length <= 0.1, `${def.key}: no more than 10% of phones may sit at the top of the scale`);
  }
  console.log("✓ method v2: capacity yields to measured endurance, coverage uses base weights, anchors leave headroom except at real ceilings");
}


// 13. New optional factors (ip-rating, display-peak-brightness): pending changes nothing; evidenced enters the score.
{
  const optional = Object.values(GROUPS).flatMap((g) => g.factors.filter((f) => f.optional).map((f) => ({ group: g.id, key: f.key })));
  assert.deepEqual(optional.map((o) => o.key).sort(), ["display-peak-brightness", "ip-rating"], "the two new factors are the optional ones");
  // Real phones now carry evidence for these factors, so the "pending changes nothing" property is checked on copies
  // of the real phones with the two entries taken out (which is what "pending" means: no entry, or Data pending).
  const pendingPhones = phones.map((p) => {
    const factors = { ...p.factors };
    for (const o of optional) delete factors[o.key as keyof typeof factors];
    return { ...p, factors };
  });
  const snapshot = () =>
    pendingPhones.map((p) => {
      const s = scorePhone(p, "market", { value: "skip" });
      return { slug: p.identity.slug, overall: s.overall, coverage: s.coverage, groups: Object.values(s.groups).map((g) => [g.id, g.score, g.coverage, g.confident, g.evidenced, g.factorCount, g.thin, g.formula, g.explanation]) };
    });
  const withNew = snapshot();
  // Remove the optional factors from the registry altogether: every score, coverage, count and sentence is identical.
  const removed = optional.map((o) => ({ ...o, specs: GROUPS[o.group].factors.splice(GROUPS[o.group].factors.findIndex((f) => f.key === o.key), 1) }));
  try {
    assert.deepEqual(snapshot(), withNew, "while pending, the new factors change no score, coverage, factor count or explanation of any phone");
  } finally {
    for (const r of removed) GROUPS[r.group].factors.push(...r.specs);
  }
  for (const p of pendingPhones) for (const o of optional) assert.equal(scorePhone(p).groups[o.group].factors.find((f) => f.key === o.key)?.counted, false, `${p.identity.slug}: ${o.key} is pending when it has no entry`);

  // Evidenced: enters the score and the coverage, and counts as a factor.
  const base = pendingPhones.find((p) => scorePhone(p).groups.travel.confident !== null && scorePhone(p).groups.productivity.confident !== null)!;
  const src = { id: "maker", name: "Spec sheet", publisher: base.identity.brand, url: "https://example.com", accessed: "2026-11", status: "verified" } as const;
  const entry = (value: string, measure: number | string, evidence = "Official specification") => ({ value, measure, evidence, reportedBy: "manufacturer", sourceId: "maker", date: "2026-11" });
  const filled = { ...base, sources: [...base.sources, src], factors: { ...base.factors, "ip-rating": entry("IP68", "ip68"), "display-peak-brightness": entry("4,500 nits", 4500, "Manufacturer claim") } } as unknown as PhoneData;
  const [b, a] = [scorePhone(base, "market", { value: "skip" }), scorePhone(filled, "market", { value: "skip" })];
  assert.equal(a.groups.travel.evidenced, b.groups.travel.evidenced + 1);
  assert.equal(a.groups.productivity.evidenced, b.groups.productivity.evidenced + 1);
  const ip = a.groups.travel.factors.find((f) => f.key === "ip-rating")!;
  assert.ok(ip.counted && ip.rating === 8 && ip.weight === 10);
  const br = a.groups.productivity.factors.find((f) => f.key === "display-peak-brightness")!;
  assert.ok(br.counted && br.rating === 10, "4,500 nits rates 10");
  assert.notEqual(a.groups.travel.formula, b.groups.travel.formula, "an evidenced IP rating is in Travel\x27s formula");
  assert.match(a.groups.travel.formula, /10 × 8\.0/);
  // 'none' as an ordinary spec entry is a level too (rating 0); Confirmed absent needs a dated spec-sheet note (validate.ts).
  const none = scoreGroup({ ...filled, factors: { ...filled.factors, "ip-rating": entry("No IP rating listed", "none") } } as unknown as PhoneData, "travel");
  assert.equal(none.factors.find((f) => f.key === "ip-rating")!.rating, 0);
  // Brightness can never be 'Confirmed absent'; IP rating can (a yes/no feature).
  const absentBrightness = scoreGroup({ ...filled, factors: { ...filled.factors, "display-peak-brightness": { ...entry("none", 0, "Confirmed absent") } } } as unknown as PhoneData, "productivity");
  assert.equal(absentBrightness.factors.find((f) => f.key === "display-peak-brightness")!.counted, false);
  // Rubrics: levels ascend, the numeric anchor is sane, and out-of-range figures clamp.
  const ipLevels = (FACTORS["ip-rating"].rubric as { levels: Record<string, { rating: number }> }).levels;
  assert.deepEqual(Object.keys(ipLevels), ["none", "ip52", "ip53", "ip54", "ip48", "ip64", "ip65", "ip66", "ip67", "ip68", "ip69"]);
  const ratings = Object.values(ipLevels).map((l) => l.rating);
  assert.deepEqual([...ratings].sort((x, y) => x - y), ratings, "a more protected rating never scores lower");
  assert.equal(rateFactor(FACTORS["display-peak-brightness"], 600), 0);
  assert.equal(rateFactor(FACTORS["display-peak-brightness"], 9000), 10);
  console.log("✓ new factors: pending changes nothing (byte-identical scores, coverage and sentences with and without them); evidenced enters Travel and Productivity");
}

console.log("\nAll scoring tests passed.");

// Real phone: OPPO Find X10 does not get a perfect Travel score for lacking a satellite feature (it was 10.0 before the
// absence was confirmed; satellite is now 15% of Travel, not 30%).
{
  const p = phones.find((x) => x.identity.slug === "oppo-find-x10")!;
  assert.equal(p.factors["satellite-messaging"]?.evidence, "Confirmed absent");
  const travel = scorePhone(p, "market").groups.travel;
  const sat = travel.factors.find((f) => f.key === "satellite-messaging")!;
  assert.ok(sat.counted && sat.rating === 0 && sat.weight === 15, "confirmed absent scores 0 at a 15% weight");
  assert.ok((travel.score as number) < 10 && (travel.score as number) > 7, "a missing satellite feature costs at most 1.5 points");
  assert.equal(travel.coverage, 100);
  console.log("✓ OPPO Find X10 travel with confirmed-absent satellite:", travel.formula);
}

// Three-way comparison (lib/compare3.ts) never contradicts the two-phone comparison, over every triple of real phones:
// a named leader wins that area against each of the other two in compare(); a shared lead beats the third phone both
// times and ties with its partner; a provisional, thin or pending score never lets an area be called.
{
  const win = new Map<string, Map<string, string>>();
  const key = (x: PhoneData, y: PhoneData) => `${x.identity.slug}|${y.identity.slug}`;
  for (let i = 0; i < phones.length; i++)
    for (let j = i + 1; j < phones.length; j++) {
      const m = new Map<string, string>();
      for (const q of compare(phones[i], phones[j]).questions) m.set(q.id, q.winner === "a" ? phones[i].identity.slug : q.winner === "b" ? phones[j].identity.slug : q.winner);
      win.set(key(phones[i], phones[j]), m);
      win.set(key(phones[j], phones[i]), m);
    }
  let triples = 0;
  let called = 0;
  for (let i = 0; i < phones.length; i++)
    for (let j = i + 1; j < phones.length; j++)
      for (let k = j + 1; k < phones.length; k++) {
        const three: [PhoneData, PhoneData, PhoneData] = [phones[i], phones[j], phones[k]];
        triples++;
        for (const row of compareThree(three).rows) {
          const at = `${three.map((p) => p.identity.slug).join(" / ")} ${row.id}`;
          if (row.scores.some((g) => g.solid === null)) assert.equal(row.outcome, "unknown", `${at}: a provisional or thin score decided a three-way area`);
          if (row.outcome !== "lead" && row.outcome !== "shared") continue;
          called++;
          for (const l of row.leaders)
            for (let o = 0; o < 3; o++) {
              if (o === l) continue;
              const w = win.get(key(three[l], three[o]))!.get(row.id);
              if (row.leaders.includes(o)) assert.equal(w, "tie", `${at}: shared leaders must tie with each other in compare()`);
              else assert.equal(w, three[l].identity.slug, `${at}: three-way leader ${three[l].identity.slug} must beat ${three[o].identity.slug} in compare()`);
            }
        }
      }
  assert.ok(called > 0, "some three-way areas are called");
  console.log(`✓ Three-way comparisons agree with the two-phone comparison: ${triples} triples, ${called} areas called`);
}
