// Find my phone. Transparent, no hidden model:
//
//   weight: Most important = 3, Important = 2, Nice to have = 1
//   fit %  = Σ(weight × priority score) ÷ (10 × Σ weight)  × 100
//
// A priority only counts with a confident score (coverage ≥ MIN_COVERAGE). When a phone
// has no confident score for a selected priority, that priority contributes 0 — never a
// guess — while still counting in the denominator. So a phone can't win by missing the data
// for the area it would lose on, and one gap doesn't knock an otherwise strong phone out.

import { GROUPS } from "./rubrics.ts";
import { MIN_COVERAGE, scorePhone } from "./scoring.ts";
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
  /** Every selected priority has a confident score for this phone. */
  complete: boolean;
}

export interface MatchFilters {
  /** Upper limit on US launch price. Phones without a US price are kept and flagged. */
  maxPriceUSD?: number | null;
  /** Only these brands (lower-case). Empty/undefined = any. */
  brands?: string[];
  /** Never these brands (lower-case). */
  excludeBrands?: string[];
  /** Screen size limits in inches, from the phone's listed display size. */
  minDisplayIn?: number;
  maxDisplayIn?: number;
  /** Weight limit in grams, from the phone's listed weight (first figure). */
  maxWeightG?: number;
}

/** First number in a listed size/weight string, e.g. "6.78-inch LTPO" → 6.78, "211 g (…)" → 211. */
export const firstNumber = (s: string) => {
  const m = s.match(/\d+(?:\.\d+)?/);
  return m ? Number(m[0]) : null;
};

export interface FilteredOut {
  phone: PhoneData;
  reason: string;
}

function reasonFor(group: GroupScore): string {
  if (group.score === null) return `${group.name} has no scored evidence for this phone yet.`;
  if (group.provisional)
    return `only ${group.coverage}% of the evidence is in (Basis needs ${MIN_COVERAGE}%), so the provisional ${group.score.toFixed(1)} is left out of the fit.`;
  const best = group.factors
    .filter((f) => f.counted)
    .sort((a, b) => b.weight * (b.rating as number) - a.weight * (a.rating as number))[0];
  const pending = group.factors.filter((f) => !f.counted).map((f) => f.definition.name.toLowerCase());
  return `${group.score.toFixed(1)}/10, led by ${best.definition.name.toLowerCase()} (${best.entry?.value})${
    pending.length ? `; ${pending.join(", ")} still pending` : ""
  }.`;
}

export function applyFilters(phones: PhoneData[], filters: MatchFilters = {}) {
  const kept: PhoneData[] = [];
  const filteredOut: FilteredOut[] = [];
  for (const phone of phones) {
    const brand = phone.identity.brand.toLowerCase();
    const price = phone.pricing.launchPriceUSD;
    if (filters.brands?.length && !filters.brands.includes(brand)) filteredOut.push({ phone, reason: `not ${filters.brands.map(cap).join(" or ")}` });
    else if (filters.excludeBrands?.includes(brand)) filteredOut.push({ phone, reason: `you excluded ${phone.identity.brand}` });
    else if (filters.maxPriceUSD != null && price === null)
      filteredOut.push({ phone, reason: "no US launch price to check against your budget — compare local prices yourself" });
    else if (filters.maxPriceUSD != null && price !== null && price > filters.maxPriceUSD)
      filteredOut.push({ phone, reason: `launched at $${price.toLocaleString("en-US")}, over your $${filters.maxPriceUSD.toLocaleString("en-US")}` });
    else if (filters.maxDisplayIn != null && (firstNumber(phone.identity.displaySize) ?? 0) > filters.maxDisplayIn)
      filteredOut.push({ phone, reason: `${firstNumber(phone.identity.displaySize)}″ screen is bigger than you want` });
    else if (filters.minDisplayIn != null && (firstNumber(phone.identity.displaySize) ?? 99) < filters.minDisplayIn)
      filteredOut.push({ phone, reason: `${firstNumber(phone.identity.displaySize)}″ screen is smaller than you want` });
    else if (filters.maxWeightG != null && (firstNumber(phone.identity.weight) ?? 0) > filters.maxWeightG)
      filteredOut.push({ phone, reason: `${firstNumber(phone.identity.weight)} g is heavier than you want` });
    else kept.push(phone);
  }
  return { kept, filteredOut };
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function matchPhones(allPhones: PhoneData[], selection: Selection, filters: MatchFilters = {}) {
  const { kept: phones, filteredOut } = applyFilters(allPhones, filters);
  const chosen = (Object.entries(selection) as [PriorityId, number][]).filter(([, w]) => w > 0);
  // Priorities no phone (in the current filter) can be scored on yet.
  const unscored = chosen.map(([id]) => id).filter((id) => phones.every((p) => scorePhone(p).groups[id].confident === null));
  const results: MatchResult[] = phones.map((phone) => {
    const s = scorePhone(phone);
    const lines: PriorityLine[] = chosen.map(([id, weight]) => {
      const g = s.groups[id];
      return { id, name: GROUPS[id].name, weight, score: g.confident, coverage: g.coverage, reason: reasonFor(g) };
    });
    const scored = lines.filter((l) => l.score !== null);
    // Priorities that no phone can be scored on (e.g. AI today) are left out for everyone.
    // Anything else this phone lacks solid evidence for counts as 0: Basis can't vouch for it,
    // so it can't help the phone — but it doesn't knock the phone out of the running either.
    const counted = lines.filter((l) => !unscored.includes(l.id));
    const wCounted = counted.reduce((t, l) => t + l.weight, 0);
    const wScored = scored.reduce((t, l) => t + l.weight, 0);
    const wAll = lines.reduce((t, l) => t + l.weight, 0);
    const fit = wCounted ? Math.round((100 * scored.reduce((t, l) => t + l.weight * (l.score as number), 0)) / (10 * wCounted)) : 0;
    const formula = counted.length
      ? `(${counted.map((l) => `${l.weight} × ${l.score === null ? "0 [not measured]" : (l.score as number).toFixed(1)}`).join(" + ")}) ÷ (10 × ${wCounted}) = ${fit}%`
      : "No selected priority has scored data for any phone yet.";
    const compromise = [...scored].sort((a, b) => (a.score as number) - (b.score as number) || a.coverage - b.coverage)[0] ?? null;
    // Complete = confident on every selected priority that any phone can be scored on.
    const complete = chosen.length > 0 && lines.every((l) => l.score !== null || unscored.includes(l.id));
    return { phone, fit, dataCoverage: wAll ? Math.round((100 * wScored) / wAll) : 0, lines, formula, compromise, complete };
  });
  const ranked = results.sort((a, b) => b.fit - a.fit || b.dataCoverage - a.dataCoverage);
  return { ranked, unscored, filteredOut };
}
