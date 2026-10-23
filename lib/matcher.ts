// Find My Phone. Transparent, no hidden model:
//
//   weight: Most important = 3, Important = 2, Nice to have = 1
//   fit %  = Σ(weight × priority score) ÷ (10 × Σ weight)  × 100
//
// Only priorities the phone has a computed score for are included. Priorities
// without scored data are listed, never guessed.

import { GROUPS } from "./rubrics.ts";
import { scorePhone } from "./scoring.ts";
import type { GroupScore } from "./scoring.ts";
import type { PhoneData, PriorityId } from "./types.ts";

export const IMPORTANCE = [
  { value: 3, label: "Most important" },
  { value: 2, label: "Important" },
  { value: 1, label: "Nice to have" },
] as const;

export type Selection = Partial<Record<PriorityId, number>>;

export interface PriorityLine {
  id: PriorityId;
  name: string;
  weight: number;
  score: number | null;
  coverage: number;
  reason: string;
}

export interface MatchResult {
  phone: PhoneData;
  fit: number;
  /** Share of selected weight that had scored data for this phone. */
  dataCoverage: number;
  lines: PriorityLine[];
  formula: string;
  compromise: PriorityLine | null;
}

function reasonFor(group: GroupScore): string {
  if (group.score === null) return `${group.name} has no scored evidence for this phone yet.`;
  const best = group.factors
    .filter((f) => f.counted)
    .sort((a, b) => b.weight * (b.rating as number) - a.weight * (a.rating as number))[0];
  const pending = group.factors.filter((f) => !f.counted).map((f) => f.definition.name.toLowerCase());
  return `${group.score.toFixed(1)}/10, led by ${best.definition.name.toLowerCase()} (${best.entry?.value})${
    pending.length ? `; ${pending.join(", ")} still pending` : ""
  }.`;
}

export function matchPhones(phones: PhoneData[], selection: Selection) {
  const chosen = (Object.entries(selection) as [PriorityId, number][]).filter(([, w]) => w > 0);
  const results: MatchResult[] = phones.map((phone) => {
    const s = scorePhone(phone);
    const lines: PriorityLine[] = chosen.map(([id, weight]) => {
      const g = s.groups[id];
      return { id, name: GROUPS[id].name, weight, score: g.score, coverage: g.coverage, reason: reasonFor(g) };
    });
    const scored = lines.filter((l) => l.score !== null);
    const wScored = scored.reduce((t, l) => t + l.weight, 0);
    const wAll = lines.reduce((t, l) => t + l.weight, 0);
    const fit = wScored ? Math.round((100 * scored.reduce((t, l) => t + l.weight * (l.score as number), 0)) / (10 * wScored)) : 0;
    const formula = scored.length
      ? `(${scored.map((l) => `${l.weight} × ${(l.score as number).toFixed(1)}`).join(" + ")}) ÷ (10 × ${wScored}) = ${fit}%`
      : "No selected priority has scored data for this phone.";
    const compromise = [...scored].sort((a, b) => (a.score as number) - (b.score as number) || a.coverage - b.coverage)[0] ?? null;
    return { phone, fit, dataCoverage: wAll ? Math.round((100 * wScored) / wAll) : 0, lines, formula, compromise };
  });
  const ranked = results.sort((a, b) => b.fit - a.fit || b.dataCoverage - a.dataCoverage);
  const unscored = chosen.map(([id]) => id).filter((id) => phones.every((p) => scorePhone(p).groups[id].score === null));
  return { ranked, unscored };
}
