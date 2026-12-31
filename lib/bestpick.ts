// Which phones are the best overall pick at their price. Computed from scorePhone(), never typed.
// Two numbers can name different phones: the whole-market overall every page shows, and the score among phones at its
// price that a phone page adds below it. A pick is named only when both put the same phone first.
import { classOf, classStanding, scorePhone } from "./scoring.ts";
import type { PhoneData } from "./types.ts";

/** A best pick needs at least this many of its five areas on solid (not thin) evidence. */
export const MIN_SOLID_AREAS = 4;

/**
 * Slugs of the phones with the highest overall score in their price class (ties share the title). Needs a class, an
 * overall score, and at least MIN_SOLID_AREAS of the five areas resting on three or more evidenced factors: an overall
 * propped up by thin areas can be shown, but it cannot take a title by itself. The phone must also rank first among
 * phones at its price (classStanding); when the two disagree, the class has no best pick.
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
  const first = new Set([...top.values()].flatMap((v) => v.slugs));
  return new Set(phones.filter((p) => first.has(p.identity.slug) && classStanding(p, phones)?.rank === 1).map((p) => p.identity.slug));
}
