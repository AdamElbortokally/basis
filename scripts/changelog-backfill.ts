// One-off: rebuilds data/changelog.ts and data/changelog-snapshot.json from the git history.
//
//   node --experimental-strip-types --no-warnings scripts/changelog-backfill.ts [--until <commit>]
//
// It walks main's history (each merged branch commit by commit when it merged cleanly on top of
// main, otherwise the merge as one step), checks out every step's phone data and scoring code into
// a temp folder, and records:
//   - added / evidence / removed entries: that step's data scored with the CURRENT rubric and code,
//     so the figures chain from one entry to the next and match today's pages ("rescored");
//   - method entries, for steps that changed lib/rubrics.ts or lib/scoring.ts: the scoring code before
//     and after the change, each as it was then, run on that step's data ("atTheTime"), with a note
//     describing the change (METHOD_NOTES, written from the commit and its diff).
// Dates are the commits' dates. Nothing is typed by hand except the method notes.
//
// Needs git history, so it is never part of the build. Day-to-day, scripts/changelog.ts appends.
import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { fileURLToPath } from "node:url";
import {
  AREA_IDS,
  changelogSource,
  diffStates,
  scoreMoves,
  snapshotSource,
  statesOf,
  type ChangeEntry,
  type PhoneState,
} from "../lib/changelog.ts";
import type { PhoneData } from "../lib/types.ts";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const git = (...args: string[]) => execFileSync("git", ["-C", ROOT, ...args], { encoding: "utf8", maxBuffer: 1 << 28 }).trim();

/** What each method change did, from its commit message and diff. Translated in lib/i18n-ar.ts. */
export const METHOD_NOTES: Record<string, string> = {
  "971f00d": "Provisional rule: an area with under 60% evidence coverage is still shown but no longer counts towards rankings, comparisons or the overall score, and the overall score now needs every area to have enough evidence.",
  "2920a09": "Sustained performance can no longer rate higher than the graphics benchmark, and the price scale now gives 10 at $200 instead of $700.",
  "3bcd7ca": "Scoring ranges now start at the low end of phones on sale (for example, no ultra-wide camera rates 0 instead of 12MP), so mid-range phones no longer score near 0.",
  "5b2da3f": "Photography and video weights rebalanced: the independent lab test now counts for 35% instead of 50%, so those areas can reach the 60% evidence threshold without one.",
  "7a03b56": "Phone pages now rate each phone against phones at a similar price. Comparisons, rankings and Find my phone still use the full-market scale.",
};

const PATHS = ["data/phones", "lib/rubrics.ts", "lib/scoring.ts", "lib/types.ts"];

interface Step {
  commit: string;
  date: string;
}

/** main's history as steps, oldest first. */
function steps(until: string): Step[] {
  const out: string[] = [];
  for (const c of git("rev-list", "--first-parent", "--reverse", until).split("\n")) {
    const parents = git("rev-list", "--parents", "-n", "1", c).split(" ").slice(1);
    if (parents.length === 2) {
      const [main, branch] = parents;
      // A branch can be replayed commit by commit when main didn't change phone data or scoring while it
      // was open (its commits then hold exactly what main had, plus their own work); otherwise the merge
      // is one step.
      if (!git("diff", "--name-only", git("merge-base", main, branch), main, "--", ...PATHS)) {
        out.push(...git("rev-list", "--first-parent", "--reverse", `${main}..${branch}`).split("\n").filter(Boolean));
        continue;
      }
    }
    out.push(c);
  }
  // Keep only the steps that changed phone data or scoring.
  const kept: string[] = [];
  for (const c of out) {
    const prev = kept.at(-1);
    if (!prev || git("diff", "--name-only", prev, c, "--", ...PATHS)) kept.push(c);
  }
  return kept.map((c) => ({ commit: c, date: git("show", "-s", "--format=%ad", "--date=short", c) }));
}

const tmp = mkdtempSync(join(tmpdir(), "basis-changelog-"));
/** That commit's phone data and lib/ code, in its own folder (so its modules load separately). */
function extract(commit: string): string {
  const dir = join(tmp, commit.slice(0, 12));
  mkdirSync(dir, { recursive: true });
  const tar = execFileSync("git", ["-C", ROOT, "archive", commit, "data/phones", "lib"], { maxBuffer: 1 << 28 });
  execFileSync("tar", ["-x", "-C", dir], { input: tar });
  return dir;
}

async function loadPhones(dir: string): Promise<PhoneData[]> {
  const folder = join(dir, "data", "phones");
  const files = readdirSync(folder).filter((f) => f.endsWith(".ts") && f !== "index.ts" && !f.startsWith("_"));
  return Promise.all(files.map(async (f) => (await import(pathToFileURL(join(folder, f)).href)).default as PhoneData));
}

type Scores = Pick<PhoneState, "overall" | "coverage" | "areas">;
/** Scores as that version of lib/scoring.ts gave them on phone pages. */
async function scorerAt(dir: string): Promise<(p: PhoneData) => Scores> {
  const mod = await import(pathToFileURL(join(dir, "lib", "scoring.ts")).href);
  const pageScale = "classOf" in mod ? "class" : undefined;
  return (p) => {
    const s = mod.scorePhone(p, pageScale);
    // Before the provisional rule every area score counted.
    const conf = (g: { score: number | null; confident?: number | null }) => (g.confident === undefined ? g.score : g.confident);
    return { overall: s.overall, coverage: s.coverage, areas: Object.fromEntries(AREA_IDS.map((id) => [id, s.groups[id] ? conf(s.groups[id]) : null])) as Scores["areas"] };
  };
}

const until = process.argv.includes("--until") ? process.argv[process.argv.indexOf("--until") + 1] : "HEAD";
const log: ChangeEntry[] = [];
let prevState: Record<string, PhoneState> = {};
let prevDir: string | null = null;
let prevCommit: string | null = null;
const methodSteps: string[] = [];
const all = steps(until);
for (const { commit, date } of all) {
  const short = commit.slice(0, 7);
  const dir = extract(commit);
  const list = await loadPhones(dir);
  const state = statesOf(list);
  const entries: ChangeEntry[] = [];

  const scoringChanged = prevCommit !== null && git("diff", "--name-only", prevCommit, commit, "--", "lib/rubrics.ts", "lib/scoring.ts") !== "";
  if (scoringChanged) {
    const before = await scorerAt(prevDir as string);
    const after = await scorerAt(dir);
    const moved = list
      .filter((p) => prevState[p.identity.slug])
      .sort((a, b) => a.identity.slug.localeCompare(b.identity.slug))
      .flatMap((p) => {
        const scores = scoreMoves(before(p), after(p));
        return scores.length ? [{ phone: p.identity.slug, name: state[p.identity.slug].name, scores }] : [];
      });
    if (moved.length) {
      if (!METHOD_NOTES[short]) throw new Error(`Method change in ${short} has no note in METHOD_NOTES.`);
      entries.push({ type: "method", date, commit: short, atTheTime: true, note: METHOD_NOTES[short], phones: moved });
      methodSteps.push(short);
    }
  }
  // Evidence, additions and removals, re-scored on the current rubric (so no method part remains).
  for (const e of diffStates(prevState, state, date)) {
    if (e.type === "method") throw new Error(`${short}: the current rubric gave different scores for the same evidence; this should not happen.`);
    entries.push({ ...e, commit: short, ...(e.type === "removed" ? {} : { rescored: true }) });
  }
  console.log(`${short} ${date}: ${list.length} phones, ${entries.length} entries${scoringChanged ? " (scoring changed)" : ""}`);
  log.push(...entries);
  prevState = state;
  prevDir = dir;
  prevCommit = commit;
}
rmSync(tmp, { recursive: true, force: true });

writeFileSync(join(ROOT, "data", "changelog.ts"), changelogSource(log));
writeFileSync(join(ROOT, "data", "changelog-snapshot.json"), snapshotSource({ asOf: all.at(-1)!.date, phones: prevState }));
const commits = new Set(log.map((e) => e.commit));
console.log(`Backfill: ${log.length} entries from ${commits.size} commits (${all.length} steps); method changes in ${methodSteps.join(", ") || "none"}.`);
