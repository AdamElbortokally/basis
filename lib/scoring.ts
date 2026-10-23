// Scores are computed here and nowhere else.
//
//   factor rating  r_i = rubric(measure_i), clamped to 0–10
//   group score       = Σ(w_i × r_i) / Σ(w_i)      over evidenced factors only
//   evidence coverage = Σ(w_i evidenced) / Σ(w_i all) × 100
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
  factors: ScoredFactor[];
  /** Human-readable formula with the actual numbers. */
  formula: string;
  /** One-sentence explanation for hover/tap. */
  explanation: string;
}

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
  const counted = factors.filter((f) => f.counted);
  const totalWeight = factors.reduce((s, f) => s + f.weight, 0);
  const countedWeight = counted.reduce((s, f) => s + f.weight, 0);
  const coverage = totalWeight ? Math.round((100 * countedWeight) / totalWeight) : 0;
  const score = countedWeight ? round1(counted.reduce((s, f) => s + f.weight * (f.rating as number), 0) / countedWeight) : null;

  const formula = counted.length
    ? `(${counted.map((f) => `${f.weight} × ${(f.rating as number).toFixed(1)}`).join(" + ")}) ÷ ${countedWeight} = ${(score as number).toFixed(1)}`
    : "No evidenced factors yet, so no score.";

  const pending = factors.filter((f) => !f.counted);
  const explanation =
    score === null
      ? `${group.name} is not scored yet: none of its factors has verified evidence.`
      : `${score.toFixed(1)}/10 is the weighted average of ${counted.length} evidenced factor${counted.length === 1 ? "" : "s"}${
          pending.length ? `; ${pending.length} pending factor${pending.length === 1 ? " is" : "s are"} excluded, so coverage is ${coverage}%` : ", with full evidence coverage"
        }.`;

  return { id, name: group.name, score, coverage, factors, formula, explanation };
}

export function scorePhone(phone: PhoneData) {
  const groups = Object.fromEntries(
    (Object.keys(GROUPS) as PriorityId[]).map((id) => [id, scoreGroup(phone, id)]),
  ) as Record<PriorityId, GroupScore>;
  const cats = CATEGORY_IDS.map((id) => groups[id]);
  const scored = cats.filter((g) => g.score !== null);
  const overall = scored.length ? round1(scored.reduce((s, g) => s + (g.score as number), 0) / scored.length) : null;
  const coverage = Math.round(cats.reduce((s, g) => s + g.coverage, 0) / cats.length);
  const topUseCases = [...scored]
    .sort((a, b) => (b.score as number) - (a.score as number) || b.coverage - a.coverage)
    .slice(0, 3)
    .map((g) => g.id as CategoryId);
  return { groups, overall, coverage, topUseCases };
}

export type PhoneScore = ReturnType<typeof scorePhone>;

export function assessmentLabel(score: number | null): string {
  if (score === null) return "Not yet scored";
  if (score >= 8) return "Excellent on evidence so far";
  if (score >= 6.5) return "Strong on evidence so far";
  if (score >= 5) return "Mixed on evidence so far";
  return "Limited on evidence so far";
}
