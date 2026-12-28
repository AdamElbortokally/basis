// The phone page's answer-first top (lib/area-answers.ts): the short reasons come only from counted facts, a weak fact is
// never called a strength, and a weak area is never sold as "Best for".
import assert from "node:assert/strict";
import { phones } from "../data/phones/index.ts";
import { WEAK_BELOW, areaReasons, bestForAreas } from "../lib/area-answers.ts";
import { areaLine, phrase } from "../lib/area-line.ts";
import { FACTORS } from "../lib/rubrics.ts";
import { rateFactor, scorePhone } from "../lib/scoring.ts";
import { CATEGORY_IDS, type FactorKey } from "../lib/types.ts";

let reasons = 0;
let none = 0;
for (const p of phones) {
  const s = scorePhone(p);
  const good = bestForAreas(s);
  if (!good.length) none++;
  for (const c of good) {
    assert.ok((s.groups[c].confident as number) >= WEAK_BELOW, `${p.identity.slug}: weak area ${c} sold as "Best for"`);
    assert.equal(s.groups[c].thin, false, `${p.identity.slug}: thin area ${c} sold as "Best for"`);
  }
  for (const c of CATEGORY_IDS) {
    const { helps, hurts } = areaReasons(s.groups[c]);
    for (const f of [helps, hurts]) if (f) assert.ok(f.counted && f.entry, `${p.identity.slug} ${c}: a reason from a fact that isn't counted`);
    if (helps) assert.ok((helps.rating as number) >= WEAK_BELOW, `${p.identity.slug} ${c}: weak fact shown as a strength`);
    if (hurts) assert.ok((hurts.rating as number) < WEAK_BELOW, `${p.identity.slug} ${c}: strong fact shown as a weakness`);
    if (s.groups[c].score !== null) assert.ok(helps || hurts, `${p.identity.slug} ${c}: a score with no reason`);
    reasons += (helps ? 1 : 0) + (hurts ? 1 : 0);
  }
}
// The library's "Best for" filter uses the same rule: no choice may come up empty.
for (const c of CATEGORY_IDS) assert.ok(phones.some((p) => bestForAreas(scorePhone(p)).includes(c)), `library filter: no phone is "Best for" ${c}`);
// ---------- The one plain line under each score (lib/area-line.ts) ----------

// Every phone has a line for every area in both languages, short enough for two lines on a 390px screen, with no hole left in it.
const MAX_LINE = 76;
for (const p of phones) {
  const s = scorePhone(p);
  for (const c of CATEGORY_IDS)
    for (const locale of ["en", "ar"] as const) {
      const line = areaLine(s.groups[c], locale);
      const at = `${p.identity.slug} ${c} ${locale}: "${line}"`;
      assert.ok(line.length >= 8 && line.length <= MAX_LINE, `${at} is ${line.length} characters (at most ${MAX_LINE})`);
      assert.doesNotMatch(line, /[{}]|undefined|NaN|null/, at);
      if (locale === "ar") assert.match(line, /[\u0600-\u06ff]/, `${at} is not in Arabic`);
    }
}

// The words follow the fact's own rating at every value on the scale: praise only from 5 up, a drawback only under 5.
const PRAISE = /\b(fast|large|strong|long|smooth|fair|fairly)\b/;
const DRAWBACK = /\b(no|only|slow|small|short|low|modest|loses)\b/;
const areaFactors = new Set(phones.flatMap((p) => CATEGORY_IDS.flatMap((c) => scorePhone(p).groups[c].factors.map((f) => f.key))));
for (const key of areaFactors) {
  const { rubric } = FACTORS[key as FactorKey];
  const measures = rubric.kind === "levels" ? Object.keys(rubric.levels) : rubric.kind === "numeric" ? Array.from({ length: 401 }, (_, i) => rubric.worst + ((rubric.best - rubric.worst) * i) / 400) : [];
  assert.ok(measures.length, `${key}: no wording can be tested`);
  for (const m of measures) {
    const rating = rateFactor(FACTORS[key as FactorKey], m) as number;
    const said = phrase(key as FactorKey, m, rating);
    assert.ok(said, `${key}: no plain words for ${m}`);
    const text = said.text.replace("steady but not fast", "steady");
    if (PRAISE.test(text)) assert.ok(rating >= WEAK_BELOW, `${key} ${m} (rated ${rating}): "${said.text}" says too much`);
    if (DRAWBACK.test(text)) assert.ok(rating < WEAK_BELOW, `${key} ${m} (rated ${rating}): "${said.text}" is unfair`);
  }
}
// "Over half" is only said when the stability figure is under 50%, and a phone that holds its speed is never said to lose it.
const kept = (m: number, r: number) => phrase("sustained-performance", m, r)!;
assert.match(kept(49.9, 1.7).text, /over half/);
assert.doesNotMatch(kept(50, 1.7).text, /over half/);
assert.equal(kept(50, 1.7).vars!.x, 50);
assert.equal(kept(54, 2.3).vars!.x, 46);
assert.match(kept(79.9, 3).text, /loses/);
assert.doesNotMatch(kept(80, 3).text, /loses/);
assert.doesNotMatch(kept(99, 0.4).text, /loses|keeps/);
// Hours and minutes never round to "60m".
assert.equal(phrase("independent-endurance", 15.999, 4.2)!.vars!.time, "16h 00m");

const a57 = scorePhone(phones.find((p) => p.identity.slug === "galaxy-a57")!);
assert.ok(!bestForAreas(a57).includes("gaming"), "Galaxy A57: Gaming is weak, so it is not 'Best for'");
console.log(`area answers: ${reasons} short reasons on ${phones.length} phones, all from counted facts; ${none} phones have no area good enough for "Best for"`);
