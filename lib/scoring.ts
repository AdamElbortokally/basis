// Scores are computed here and nowhere else.
//
//   factor rating  r_i = rubric(measure_i), clamped to 0–10
//   group score       = Σ(w_i × r_i) / Σ(w_i)      over evidenced factors only
//   evidence coverage = Σ(w_i evidenced) / Σ(w_i all) × 100
//
// A group whose coverage is below MIN_COVERAGE is "provisional": its number is
// still shown (with that label), but it is never used to rank phones, call a
// comparison winner, pick a phone's top use cases or build the overall score.
// Without this rule a phone with less evidence could outscore a phone with
// more evidence, because pending factors are dropped rather than guessed.
//
// A factor counts as evidenced when its evidence type is not "Data pending",
// it has a measure, and its source is verified. Everything else is excluded
// from the score and lowers coverage instead of being guessed.

import { FACTORS, GROUPS } from "./rubrics.ts";
import type { FactorDefinition } from "./rubrics.ts";
import type { CategoryId, FactorEntry, FactorKey, PhoneData, PriorityId, Source } from "./types.ts";
import { CATEGORY_IDS } from "./types.ts";

export interface ScoredFactor {
  key: FactorKey;
  definition: FactorDefinition;
  weight: number;
  entry: FactorEntry | null;
  source: Source | null;
  rating: number | null;
  counted: boolean;
  /** Why the factor is excluded, when it is. */
  exclusion: string | null;
}

export interface GroupScore {
  id: PriorityId;
  name: string;
  score: number | null;
  coverage: number;
  /** True when a score exists but coverage is below MIN_COVERAGE. */
  provisional: boolean;
  /** The score when it is solid enough to rank and compare on; otherwise null. */
  confident: number | null;
  factors: ScoredFactor[];
  /** Human-readable formula with the actual numbers. */
  formula: string;
  /** One-sentence explanation for hover/tap. */
  explanation: string;
}

/** Minimum evidence coverage (%) before a group score is used for rankings and verdicts. */
export const MIN_COVERAGE = 60;

const round1 = (n: number) => Math.round(n * 10) / 10;
const clamp = (n: number) => Math.min(10, Math.max(0, n));

export function rateFactor(def: FactorDefinition, measure: number | string | null): number | null {
  if (measure === null) return null;
  const r = def.rubric;
  if (r.kind === "numeric") {
    if (typeof measure !== "number" || !Number.isFinite(measure)) return null;
    return round1(clamp((10 * (measure - r.worst)) / (r.best - r.worst)));
  }
  if (typeof measure !== "string") return null;
  const level = r.levels[measure];
  return level ? level.rating : null;
}

export function findSource(phone: PhoneData, id: string | null): Source | null {
  if (!id) return null;
  return phone.sources.find((s) => s.id === id) ?? null;
}

export function scoreFactor(phone: PhoneData, key: FactorKey, weight: number): ScoredFactor {
  const definition = FACTORS[key];
  const entry = phone.factors[key] ?? null;
  const source = entry ? findSource(phone, entry.sourceId) : null;
  let exclusion: string | null = null;
  let rating: number | null = null;
  if (!entry) exclusion = "No entry for this phone.";
  else if (entry.evidence === "Data pending") exclusion = "Data pending.";
  else if (!source) exclusion = "No source attached.";
  else if (source.status !== "verified") exclusion = "Source could not be verified.";
  else {
    rating = rateFactor(definition, entry.measure);
    if (rating === null) exclusion = "Value could not be rated by the rubric.";
  }
  return { key, definition, weight, entry, source, rating, counted: exclusion === null, exclusion };
}

export function scoreGroup(phone: PhoneData, id: PriorityId): GroupScore {
  const group = GROUPS[id];
  const factors = group.factors.map((f) => scoreFactor(phone, f.key, f.weight));
  for (const f of factors) {
    const cap = f.definition.cappedBy ? factors.find((o) => o.key === f.definition.cappedBy) : undefined;
    if (f.counted && cap?.counted && (f.rating as number) > (cap.rating as number)) f.rating = cap.rating;
  }
  const counted = factors.filter((f) => f.counted);
  const totalWeight = factors.reduce((s, f) => s + f.weight, 0);
  const countedWeight = counted.reduce((s, f) => s + f.weight, 0);
  const coverage = totalWeight ? Math.round((100 * countedWeight) / totalWeight) : 0;
  const score = countedWeight ? round1(counted.reduce((s, f) => s + f.weight * (f.rating as number), 0) / countedWeight) : null;

  const formula = counted.length
    ? `(${counted.map((f) => `${f.weight} × ${(f.rating as number).toFixed(1)}`).join(" + ")}) ÷ ${countedWeight} = ${(score as number).toFixed(1)}`
    : "No evidenced factors yet, so no score.";

  const pending = factors.filter((f) => !f.counted);
  const provisional = score !== null && coverage < MIN_COVERAGE;
  let explanation =
    score === null
      ? `${group.name} is not scored yet: none of its factors has verified evidence.`
      : `${score.toFixed(1)}/10 is the weighted average of ${counted.length} evidenced factor${counted.length === 1 ? "" : "s"}${
          pending.length ? `; ${pending.length} pending factor${pending.length === 1 ? " is" : "s are"} excluded, so coverage is ${coverage}%` : ", with full evidence coverage"
        }.`;
  if (provisional)
    explanation += ` That is below Basis's ${MIN_COVERAGE}% threshold, so this score is provisional: it is shown, but not used for rankings, comparisons or the overall score.`;

  return { id, name: group.name, score, coverage, provisional, confident: provisional ? null : score, factors, formula, explanation };
}

export function scorePhone(phone: PhoneData) {
  const groups = Object.fromEntries(
    (Object.keys(GROUPS) as PriorityId[]).map((id) => [id, scoreGroup(phone, id)]),
  ) as Record<PriorityId, GroupScore>;
  const cats = CATEGORY_IDS.map((id) => groups[id]);
  const ready = cats.filter((g) => g.confident !== null);
  // The overall score is only given when every use case has enough evidence.
  // Averaging only the areas we happen to have would reward missing data.
  const overall = ready.length === cats.length ? round1(ready.reduce((s, g) => s + (g.confident as number), 0) / ready.length) : null;
  const coverage = Math.round(cats.reduce((s, g) => s + g.coverage, 0) / cats.length);
  const topUseCases = [...ready]
    .sort((a, b) => (b.confident as number) - (a.confident as number) || b.coverage - a.coverage)
    .slice(0, 3)
    .map((g) => g.id as CategoryId);
  return { groups, overall, coverage, topUseCases, areasReady: ready.length, areasTotal: cats.length };
}

export type PhoneScore = ReturnType<typeof scorePhone>;

export function assessmentLabel(score: number | null, ready?: { areasReady: number; areasTotal: number }): string {
  if (score === null)
    return ready ? `Overall pending: ${ready.areasReady} of ${ready.areasTotal} areas have enough evidence` : "Not yet scored";
  if (score >= 8) return "Excellent on evidence so far";
  if (score >= 6.5) return "Strong on evidence so far";
  if (score >= 5) return "Mixed on evidence so far";
  return "Limited on evidence so far";
}
