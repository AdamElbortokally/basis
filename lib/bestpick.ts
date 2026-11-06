// Which phones are the best overall pick at their price. Computed from scorePhone(), never typed.
// The ranking number is the whole-market overall, the same one every page shows; the price class only
// decides who is compared with whom.
import { classOf, scorePhone } from "./scoring.ts";
import type { PhoneData } from "./types.ts";

/** A best pick needs at least this many of its five areas on solid (not thin) evidence. */
export const MIN_SOLID_AREAS = 4;

/**
 * Slugs of the phones with the highest overall score in their price class (ties share the title). Needs a class, an
 * overall score, and at least MIN_SOLID_AREAS of the five areas resting on three or more evidenced factors: an overall
 * propped up by thin areas can be shown, but it cannot take a title by itself.
 */
export function bestInClassSlugs(phones: PhoneData[]): Set<string> {
  const top = new Map<string, { score: number; slugs: string[] }>();
  for (const p of phones) {
    const cls = classOf(p);
    const s = scorePhone(p);
    const overall = s.overall;
    if (cls === null || overall === null || s.areasTotal - s.thinAreas.length < MIN_SOLID_AREAS) continue;
    const cur = top.get(cls);
    if (!cur || overall > cur.score) top.set(cls, { score: overall, slugs: [p.identity.slug] });
    else if (overall === cur.score) cur.slugs.push(p.identity.slug);
  }
  return new Set([...top.values()].flatMap((v) => v.slugs));
}
