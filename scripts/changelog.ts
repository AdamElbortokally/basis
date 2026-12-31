// npm run changelog [-- --date YYYY-MM-DD] [--note "What changed in the method"] [--evidence-note "Why the figures moved"]
//
// Compares every phone's computed scores and evidence with the last snapshot
// (data/changelog-snapshot.json), appends what moved to data/changelog.ts as dated entries,
// and writes the new snapshot. Run it after changing phone data or the rubric, before
// npm run build: the build fails while the snapshot is out of date (scripts/check-changelog.ts).
//
// It reads only the files in the repo, never git, so it works anywhere. --note describes a
// rubric or scoring change in plain English (it then needs Arabic in lib/i18n-ar.ts). --evidence-note does the same for
// this run's evidence entries, for when the figures alone would mislead (a corrected price is not a price cut).
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { phones } from "../data/phones/index.ts";
import { CHANGELOG } from "../data/changelog.ts";
import { changelogSource, diffStates, snapshotSource, statesOf, type Snapshot } from "../lib/changelog.ts";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const SNAPSHOT = join(ROOT, "data", "changelog-snapshot.json");
const LOG = join(ROOT, "data", "changelog.ts");

const arg = (name: string) => {
  const i = process.argv.indexOf(name);
  return i > -1 ? (process.argv[i + 1] ?? null) : null;
};
const date = arg("--date") ?? new Date().toISOString().slice(0, 10);
const note = arg("--note");
if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error(`--date must be YYYY-MM-DD, got ${date}`);
const last = CHANGELOG.at(-1)?.date;
if (last && date < last) throw new Error(`--date ${date} is before the last entry (${last}); the log only moves forward.`);

if (!existsSync(SNAPSHOT)) throw new Error("data/changelog-snapshot.json is missing. It is committed; restore it from git rather than starting a new log.");
const prev: Snapshot = JSON.parse(readFileSync(SNAPSHOT, "utf8"));
const next = statesOf(phones);
const evidenceNote = arg("--evidence-note");
const entries = diffStates(prev.phones, next, date, note).map((e) => (e.type === "evidence" && evidenceNote ? { ...e, note: evidenceNote } : e));

if (!entries.length) {
  console.log(`Changelog: no score or evidence changes since ${prev.asOf}.`);
  if (note) console.warn("--note ignored: no method change found.");
} else {
  writeFileSync(LOG, changelogSource([...CHANGELOG, ...entries]));
  writeFileSync(SNAPSHOT, snapshotSource({ asOf: date, phones: next }));
  const count = (t: string) => entries.filter((e) => e.type === t).length;
  console.log(
    `Changelog: ${entries.length} entr${entries.length === 1 ? "y" : "ies"} for ${date} — ${count("added")} added, ${count("evidence")} evidence, ${count("removed")} removed, ${count("method")} method.`,
  );
  const m = entries.find((e) => e.type === "method");
  if (m && m.type === "method" && !note)
    console.warn(`Scores of ${m.phones.length} phone(s) moved without new evidence (a rubric or scoring change). Describe it: set that entry's "note" in data/changelog.ts and add its Arabic to lib/i18n-ar.ts.`);
}
