// The phone page's answer-first top (lib/area-answers.ts): the short reasons come only from counted facts, a weak fact is
// never called a strength, and a weak area is never sold as "Best for".
import assert from "node:assert/strict";
import { phones } from "../data/phones/index.ts";
import { WEAK_BELOW, areaReasons, bestForAreas } from "../lib/area-answers.ts";
import { scorePhone } from "../lib/scoring.ts";
import { CATEGORY_IDS } from "../lib/types.ts";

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
const a57 = scorePhone(phones.find((p) => p.identity.slug === "galaxy-a57")!);
assert.ok(!bestForAreas(a57).includes("gaming"), "Galaxy A57: Gaming is weak, so it is not 'Best for'");
console.log(`area answers: ${reasons} short reasons on ${phones.length} phones, all from counted facts; ${none} phones have no area good enough for "Best for"`);
