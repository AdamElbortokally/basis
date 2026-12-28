// The short reasons under each area score on a phone page (components/AreaAnswers.tsx), and which areas a phone may be
// called "Best for". Computed from counted factors only: nothing is typed by hand, and a pending fact is never used.
import type { GroupScore, PhoneScore, ScoredFactor } from "./scoring.ts";
import type { CategoryId } from "./types.ts";

/** Below this the site calls a score "Limited" (assessment in lib/labels.ts), so it is a weak point, not a strength. */
export const WEAK_BELOW = 5;

/**
 * The counted factor that lifts the area's score most, and the one that pulls it down most: weight × distance from the
 * weak line. `helps` is always rated at least WEAK_BELOW and `hurts` always under it, so a weak fact is never sold as
 * a strength, and a strong one is never called a weakness.
 */
export function areaReasons(g: GroupScore): { helps: ScoredFactor | null; hurts: ScoredFactor | null } {
  const counted = g.factors.filter((f) => f.counted && f.rating !== null);
  const pull = (f: ScoredFactor) => f.weight * ((f.rating as number) - WEAK_BELOW);
  const pick = (list: ScoredFactor[]) => list.sort((a, b) => Math.abs(pull(b)) - Math.abs(pull(a)) || b.weight - a.weight)[0] ?? null;
  return {
    helps: pick(counted.filter((f) => (f.rating as number) >= WEAK_BELOW)),
    hurts: pick(counted.filter((f) => (f.rating as number) < WEAK_BELOW)),
  };
}

/** The top use cases that are good enough to be sold as "Best for". Empty when even the strongest area is weak. */
export const bestForAreas = (s: PhoneScore): CategoryId[] => s.topUseCases.filter((c) => (s.groups[c].confident ?? 0) >= WEAK_BELOW);
