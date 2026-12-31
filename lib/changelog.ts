// "What changed": a public log of how phones' scores and evidence move over time.
//
// Nothing here computes a score: every number comes from lib/scoring.ts. This file
//   1. reduces a phone to the state the log tracks (stateOf): its overall score, each area's
//      confident score, evidence coverage, and the measure of every factor that counts;
//   2. compares two such states and describes the difference as log entries (diffStates).
//
// scripts/changelog.ts runs this against the committed snapshot (data/changelog-snapshot.json) and
// appends the entries to data/changelog.ts. scripts/check-changelog.ts (part of npm run validate)
// fails the build when the snapshot no longer matches the computed scores, so a score can't shift
// without an entry.
//
// Scores are the ones each phone's own page shows: the whole-market scale.

import { FACTORS, GROUPS } from "./rubrics.ts";
import { scoreFactor, scorePhone } from "./scoring.ts";
import { fullName } from "./names.ts";
import type { FactorKey, PhoneData, PriorityId } from "./types.ts";

export type Measure = number | string;

export interface PhoneState {
  name: string;
  /** pricing.launchPriceUSD. */
  price: number | null;
  overall: number | null;
  coverage: number;
  /** Each area's confident score (null when it has no score or is provisional). */
  areas: Record<PriorityId, number | null>;
  /** The measure of every factor that counts towards the score. Missing = not counted. */
  factors: Partial<Record<FactorKey, Measure>>;
}

export interface Snapshot {
  /** Date of the run that wrote it. */
  asOf: string;
  phones: Record<string, PhoneState>;
}

export type ScoreField = PriorityId | "overall" | "coverage";
export interface ScoreMove {
  field: ScoreField;
  from: number | null;
  to: number | null;
}
export interface FactorMove {
  key: FactorKey;
  from: Measure | null;
  to: Measure | null;
}

interface Provenance {
  date: string;
  /** Set on entries reconstructed from the git history (scripts/changelog-backfill.ts). */
  commit?: string;
  /**
   * Backfilled evidence entries: the old data is re-scored with the current rubric, so a figure
   * that moved because the method changed later doesn't show up as new evidence.
   */
  rescored?: boolean;
}

export type ChangeEntry =
  | (Provenance & { type: "added"; phone: string; name: string; scores: ScoreMove[] })
  | (Provenance & { type: "removed"; phone: string; name: string })
  | (Provenance & { type: "evidence"; phone: string; name: string; factors: FactorMove[]; scores: ScoreMove[]; /** Why, when the figures alone would mislead (English; translated in lib/i18n-ar.ts). */ note?: string })
  | (Provenance & {
      type: "method";
      /** What changed in the method, in English (translated in lib/i18n-ar.ts). Null when not described. */
      note: string | null;
      /**
       * Backfilled method entries compare the scoring code before and after the change, each as it was
       * at the time, so their figures can differ from the re-scored evidence entries around them.
       */
      atTheTime?: boolean;
      phones: { phone: string; name: string; scores: ScoreMove[] }[];
    });

export const AREA_IDS = Object.keys(GROUPS) as PriorityId[];
/**
 * The areas the log tracks. Value is left out on purpose: it is judged against the whole catalogue, so adding
 * one phone nudges every phone's Value with no change to any phone's evidence or to the method. It is tested
 * in scripts/test-scoring.ts instead. Older entries that mention Value stay as they were.
 */
export const TRACKED_AREAS = AREA_IDS.filter((id) => id !== "value");
export const FACTOR_KEYS = Object.keys(FACTORS) as FactorKey[];

/** What the log tracks about one phone, from the scores lib/scoring.ts computes for its page. */
export function stateOf(phone: PhoneData): PhoneState {
  const s = scorePhone(phone, "market", { value: "skip" });
  const factors: Partial<Record<FactorKey, Measure>> = {};
  for (const key of FACTOR_KEYS) {
    const f = scoreFactor(phone, key, 1);
    if (f.counted && f.entry && f.entry.measure !== null) factors[key] = f.entry.measure;
  }
  return {
    name: fullName(phone),
    price: phone.pricing.launchPriceUSD,
    overall: s.overall,
    coverage: s.coverage,
    areas: Object.fromEntries(TRACKED_AREAS.map((id) => [id, s.groups[id].confident])) as Record<PriorityId, number | null>,
    factors,
  };
}

export function statesOf(phones: PhoneData[]): Record<string, PhoneState> {
  return Object.fromEntries([...phones].sort((a, b) => a.identity.slug.localeCompare(b.identity.slug)).map((p) => [p.identity.slug, stateOf(p)]));
}

/**
 * A phone carrying exactly the evidence a state records, so it can be re-scored with the current rubric.
 * Re-scoring a state's own inputs gives back its scores (scripts/check-changelog.ts checks this); when it
 * doesn't, the rubric or the scoring method has changed since the state was recorded.
 */
export function phoneFromState(slug: string, st: PhoneState): PhoneData {
  const factors = Object.fromEntries(
    Object.entries(st.factors).map(([k, m]) => [k, { value: String(m), measure: m, evidence: "Official specification", reportedBy: "manufacturer", sourceId: "state", date: null, note: null }]),
  );
  return {
    identity: { slug, brand: "", model: st.name },
    pricing: { launchPriceUSD: st.price },
    sources: [{ id: "state", status: "verified" }],
    factors,
  } as unknown as PhoneData;
}

const SCORE_FIELDS: ScoreField[] = ["overall", ...TRACKED_AREAS, "coverage"];
const scoreOf = (st: Pick<PhoneState, "overall" | "coverage" | "areas">, f: ScoreField) => (f === "overall" ? st.overall : f === "coverage" ? st.coverage : st.areas[f]);

export function scoreMoves(a: Pick<PhoneState, "overall" | "coverage" | "areas">, b: Pick<PhoneState, "overall" | "coverage" | "areas">): ScoreMove[] {
  return SCORE_FIELDS.flatMap((field) => {
    const from = scoreOf(a, field) ?? null;
    const to = scoreOf(b, field) ?? null;
    return from === to ? [] : [{ field, from, to }];
  });
}

/** The scores a new phone starts with: every field that has a value. */
export const startingScores = (st: PhoneState): ScoreMove[] => scoreMoves({ overall: null, coverage: 0, areas: {} as Record<PriorityId, null> }, st);

export function factorMoves(a: PhoneState, b: PhoneState): FactorMove[] {
  return FACTOR_KEYS.flatMap((key) => {
    const from = a.factors[key] ?? null;
    const to = b.factors[key] ?? null;
    return from === to ? [] : [{ key, from, to }];
  });
}

/**
 * Log entries for the step from `prev` to `next`. A score that moved although the phone's evidence didn't
 * is a method change (rubric or scoring code); everything else is new or changed evidence. When both happen
 * in one step, the old evidence is re-scored with the current method first, so each entry shows only its
 * own part of the move.
 */
export function diffStates(prev: Record<string, PhoneState>, next: Record<string, PhoneState>, date: string, note: string | null = null): ChangeEntry[] {
  const out: ChangeEntry[] = [];
  const method: Extract<ChangeEntry, { type: "method" }>["phones"] = [];
  const evidence: ChangeEntry[] = [];
  for (const [slug, b] of Object.entries(next)) {
    const a = prev[slug];
    if (!a) {
      evidence.push({ type: "added", date, phone: slug, name: b.name, scores: startingScores(b) });
      continue;
    }
    const rescored = stateOf(phoneFromState(slug, a));
    const byMethod = scoreMoves(a, rescored);
    if (byMethod.length) method.push({ phone: slug, name: b.name, scores: byMethod });
    const factors = factorMoves(a, b);
    const scores = scoreMoves(rescored, b);
    if (factors.length || scores.length) evidence.push({ type: "evidence", date, phone: slug, name: b.name, factors, scores });
  }
  for (const [slug, a] of Object.entries(prev)) if (!next[slug]) evidence.push({ type: "removed", date, phone: slug, name: a.name });
  if (method.length) out.push({ type: "method", date, note, phones: method });
  return [...out, ...evidence];
}

/** Phones an entry is about. */
export const entryPhones = (e: ChangeEntry): string[] => (e.type === "method" ? e.phones.map((p) => p.phone) : [e.phone]);

/** Stable anchor for an entry on /changes/: its date plus the phone (or "method"), numbered when repeated. */
export function entryIds(entries: ChangeEntry[]): string[] {
  const seen = new Map<string, number>();
  return entries.map((e) => {
    const base = `${e.date}-${e.type === "method" ? "method" : e.phone}`;
    const n = (seen.get(base) ?? 0) + 1;
    seen.set(base, n);
    return n === 1 ? base : `${base}-${n}`;
  });
}

/** Writes the log as a TypeScript module, one entry per line so each run shows as added lines in a diff. */
export function changelogSource(entries: ChangeEntry[]): string {
  return `// GENERATED by scripts/changelog.ts (npm run changelog) — do not edit by hand.
// Oldest first. Every figure here was computed by lib/scoring.ts; see lib/changelog.ts.
import type { ChangeEntry } from "../lib/changelog.ts";

export const CHANGELOG: ChangeEntry[] = [
${entries.map((e) => `  ${JSON.stringify(e)},`).join("\n")}
];
`;
}

export function snapshotSource(s: Snapshot): string {
  const phones = Object.keys(s.phones)
    .sort()
    .map((slug) => `    ${JSON.stringify(slug)}: ${JSON.stringify(s.phones[slug])}`);
  return `{\n  "asOf": ${JSON.stringify(s.asOf)},\n  "phones": {\n${phones.join(",\n")}\n  }\n}\n`;
}
