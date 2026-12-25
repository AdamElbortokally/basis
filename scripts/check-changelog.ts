// Part of npm run validate. Keeps the "What changed" log honest:
//   - the snapshot must equal the scores lib/scoring.ts computes now, so no score can shift without an
//     entry (fix: npm run changelog);
//   - re-scoring the snapshot's own evidence must give back its scores (the method-change detection in
//     lib/changelog.ts depends on it);
//   - every phone's latest logged figures must equal its current ones, entries must be dated and in
//     order, and they may only name real factors and areas.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { phones } from "../data/phones/index.ts";
import { CHANGELOG } from "../data/changelog.ts";
import { AREA_IDS, FACTOR_KEYS, phoneFromState, scoreMoves, stateOf, statesOf, type Snapshot } from "../lib/changelog.ts";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const errors: string[] = [];
const snap: Snapshot = JSON.parse(readFileSync(join(ROOT, "data", "changelog-snapshot.json"), "utf8"));
const now = statesOf(phones);

const stale = [
  ...Object.keys(now).filter((s) => JSON.stringify(now[s]) !== JSON.stringify(snap.phones[s])),
  ...Object.keys(snap.phones).filter((s) => !now[s]),
];
if (stale.length)
  errors.push(
    `The changelog snapshot is out of date for ${stale.length} phone(s): ${stale.slice(0, 8).join(", ")}${stale.length > 8 ? ", …" : ""}. Run \`npm run changelog\` to log what changed, then commit data/changelog.ts and data/changelog-snapshot.json.`,
  );

for (const [slug, st] of Object.entries(snap.phones)) {
  if (scoreMoves(st, stateOf(phoneFromState(slug, st))).length) errors.push(`changelog: re-scoring ${slug}'s recorded evidence doesn't reproduce its scores (lib/changelog.ts phoneFromState is out of step with lib/scoring.ts).`);
}

const today = new Date().toISOString().slice(0, 10);
const fields = new Set<string>(["overall", "coverage", ...AREA_IDS]);
const factorKeys = new Set<string>(FACTOR_KEYS);
let prevDate = "";
CHANGELOG.forEach((e, i) => {
  const at = `data/changelog.ts entry ${i + 1} (${e.date})`;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(e.date) || e.date > today) errors.push(`${at}: bad date.`);
  if (e.date < prevDate) errors.push(`${at}: out of date order.`);
  prevDate = e.date;
  const moves = e.type === "method" ? e.phones.flatMap((p) => p.scores) : e.type === "removed" ? [] : e.scores;
  for (const m of moves) if (!fields.has(m.field)) errors.push(`${at}: unknown score field "${m.field}".`);
  if (e.type === "evidence") for (const f of e.factors) if (!factorKeys.has(f.key)) errors.push(`${at}: unknown factor "${f.key}".`);
  if (e.type === "method" && !e.phones.length) errors.push(`${at}: a method entry must list the phones it moved.`);
});

// Each phone's latest logged value of every figure is its current value. Backfilled method entries are
// left out: they show the scoring code as it was at the time, not today's.
for (const [slug, st] of Object.entries(snap.phones)) {
  if (!CHANGELOG.some((e) => e.type === "added" && e.phone === slug)) errors.push(`changelog: ${slug} has no "added" entry.`);
  const latest = new Map<string, number | null>();
  for (const e of CHANGELOG) {
    const moves =
      e.type === "method" ? (e.atTheTime ? [] : (e.phones.find((p) => p.phone === slug)?.scores ?? [])) : e.type !== "removed" && e.phone === slug ? e.scores : [];
    for (const m of moves) latest.set(m.field, m.to);
  }
  const current = { overall: st.overall, coverage: st.coverage, ...st.areas } as Record<string, number | null>;
  for (const [field, to] of latest) if (field !== "value" && to !== current[field]) errors.push(`changelog: ${slug}'s latest logged ${field} is ${to}, but it is now ${current[field]}.`);
}

if (errors.length) {
  for (const e of errors) console.error(`✗ ${e}`);
  process.exit(1);
}
console.log(`Changelog: ${CHANGELOG.length} entries, snapshot matches the computed scores of ${Object.keys(now).length} phones.`);
