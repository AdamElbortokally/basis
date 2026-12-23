// Tests for the easy picks (/easy/): easyMiss reports the FIRST failing criterion in the documented order,
// easyPicks only lists phones that meet every criterion, ordered by battery rankScore, and checkEasyModes
// rejects bad entries in data/easy-modes.ts.
import assert from "node:assert/strict";
import { phones } from "../data/phones/index.ts";
import { EASY_MODES, type EasyMode } from "../data/easy-modes.ts";
import { OFFICIAL_DOMAINS } from "../lib/official-domains.ts";
import { MIN_SUPPORT_YEARS, checkEasyModes, easyMiss, easyPicks, type EasyMiss } from "../lib/easy.ts";
import { rankScore, scoreFactor, scorePhone, valueModel } from "../lib/scoring.ts";
import type { PhoneData } from "../lib/types.ts";

const BRANDS = [...new Set(phones.map((p) => p.identity.brand))];
const TODAY = new Date().toISOString().slice(0, 10);

// A modes table that gives every brand in the catalogue a documented mode.
const MODE: EasyMode = { name: "Easy mode", url: "https://example.com/x", checked: "2026-12-01" };
const modeFor = (b: string): EasyMode => ({ ...MODE, url: `https://www.${OFFICIAL_DOMAINS[b][0]}/help/easy` });
const ALL_MODES: Record<string, EasyMode> = Object.fromEntries(BRANDS.map((b) => [b, modeFor(b)]));

// The spec, independently: null exactly when support is evidenced with measure >= MIN_SUPPORT_YEARS and the
// battery group is solid and at least the market median; otherwise the first failing reason in order.
function expectedMiss(p: PhoneData, modes: Record<string, EasyMode>): EasyMiss | null {
  const m = modes[p.identity.brand];
  if (!m || (m.only && !m.only.includes(p.identity.slug))) return "no-mode";
  const sup = scoreFactor(p, "software-support-years", 1);
  if (!sup.counted || typeof sup.entry?.measure !== "number") return "support-pending";
  if (sup.entry.measure < MIN_SUPPORT_YEARS) return "support-short";
  const bat = scorePhone(p).groups.battery;
  if (bat.solid === null) return "battery-not-solid";
  const median = valueModel().medians.battery;
  if (median === undefined || bat.solid < median) return "battery-below-median";
  return null;
}

// 1. With every brand covered, easyMiss is null exactly when both criteria hold, and each miss is the
//    first failing criterion in the order no-mode, support-pending, support-short, battery-not-solid,
//    battery-below-median.
for (const p of phones) {
  const want = expectedMiss(p, ALL_MODES);
  assert.equal(easyMiss(p, ALL_MODES), want, `${p.identity.slug}: miss reason`);
  const sup = scoreFactor(p, "software-support-years", 1);
  const bat = scorePhone(p).groups.battery;
  const okA = sup.counted && typeof sup.entry?.measure === "number" && sup.entry.measure >= MIN_SUPPORT_YEARS;
  const median = valueModel().medians.battery;
  const okB = bat.solid !== null && median !== undefined && bat.solid >= median;
  assert.equal(want === null, okA && okB, `${p.identity.slug}: null exactly when both criteria hold`);
}

// 2. With no modes at all, there are no picks and every phone misses on "no-mode".
assert.deepEqual(easyPicks(phones, {}), []);
for (const p of phones) assert.equal(easyMiss(p, {}), "no-mode", `${p.identity.slug}: no-mode`);

// 3. easyPicks with the all-brands table: every pick meets the criteria, the list is sorted by battery
//    rankScore descending (ties: support years, then model name), no phone twice, mode is the table entry.
const picks = easyPicks(phones, ALL_MODES);
assert.ok(picks.length > 0, "at least one easy pick");
const seen = new Set<string>();
for (const pick of picks) {
  assert.equal(easyMiss(pick.phone, ALL_MODES), null, `${pick.phone.identity.slug}: listed but misses`);
  assert.ok(!seen.has(pick.phone.identity.slug), `${pick.phone.identity.slug}: listed twice`);
  seen.add(pick.phone.identity.slug);
  assert.equal(pick.mode, ALL_MODES[pick.phone.identity.brand], `${pick.phone.identity.slug}: mode entry`);
  const g = scorePhone(pick.phone).groups.battery;
  assert.equal(pick.battery, g.solid, `${pick.phone.identity.slug}: battery is the solid score`);
  assert.equal(pick.supportYears, pick.phone.factors["software-support-years"]!.measure, `${pick.phone.identity.slug}: supportYears`);
}
const expectedOrder = phones
  .filter((p) => easyMiss(p, ALL_MODES) === null)
  .map((p) => {
    const g = scorePhone(p).groups.battery;
    return { slug: p.identity.slug, rank: rankScore(g), supportYears: p.factors["software-support-years"]!.measure as number, model: p.identity.model };
  })
  .sort((a, b) => b.rank - a.rank || b.supportYears - a.supportYears || a.model.localeCompare(b.model))
  .map((x) => x.slug);
assert.deepEqual(picks.map((x) => x.phone.identity.slug), expectedOrder, "picks are sorted by battery rankScore, then support years, then model");

// 4. A pending support factor reports "support-pending"; a short one reports "support-short".
const base = phones.find((p) => scoreFactor(p, "software-support-years", 1).counted)!;
assert.ok(base, "a phone with a counted support factor exists");
const pending = structuredClone(base);
pending.factors["software-support-years"] = { ...pending.factors["software-support-years"]!, evidence: "Data pending" };
assert.equal(easyMiss(pending, ALL_MODES), "support-pending", `${base.identity.slug}: pending support`);
const short = structuredClone(base);
short.factors["software-support-years"] = { ...short.factors["software-support-years"]!, measure: 4 };
assert.equal(easyMiss(short, ALL_MODES), "support-short", `${base.identity.slug}: short support`);

// 5. checkEasyModes: a valid table passes; each bad entry is rejected with one message.
assert.deepEqual(checkEasyModes(ALL_MODES, BRANDS, TODAY), []);
const REAL_BRAND = BRANDS[0];
const oneMessage = (modes: Record<string, EasyMode>, brands: string[] = BRANDS) => {
  const messages = checkEasyModes(modes, brands, TODAY);
  assert.equal(messages.length, 1, `one message, got ${JSON.stringify(messages)}`);
};
const GOOD = modeFor(REAL_BRAND);
oneMessage({ NoSuchBrand: GOOD });
oneMessage({ [REAL_BRAND]: { ...GOOD, name: "  " } });
oneMessage({ [REAL_BRAND]: { ...GOOD, url: "http://example.com/x" } });
oneMessage({ [REAL_BRAND]: MODE }); // https, but not the brand's official domain
oneMessage({ [REAL_BRAND]: { ...GOOD, checked: "2999-01-01" } });
oneMessage({ [REAL_BRAND]: { ...GOOD, checked: "2026/12/01" } });
oneMessage({ [REAL_BRAND]: { ...GOOD, only: [] } });
assert.equal(checkEasyModes({ [REAL_BRAND]: { ...GOOD, only: ["no-such-phone"] } }, BRANDS, TODAY, phones.map((p) => p.identity.slug)).length, 1);

// 5b. `only` limits a mode to the listed phones.
const brandPhones = phones.filter((p) => p.identity.brand === REAL_BRAND);
const limited = { ...ALL_MODES, [REAL_BRAND]: { ...GOOD, only: [brandPhones[0].identity.slug] } };
for (const p of brandPhones.slice(1)) assert.equal(easyMiss(p, limited), "no-mode", `${p.identity.slug}: not in only`);

// 6. The real EASY_MODES table passes checkEasyModes against the real brands.
assert.deepEqual(checkEasyModes(EASY_MODES, BRANDS, TODAY), []);

console.log(`✓ easy: ${phones.length} phones checked, ${picks.length} easy picks`);
