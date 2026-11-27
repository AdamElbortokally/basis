// What the landing page's scroll tour shows, picked from Basis's own computed data so nothing on it is a
// placeholder: the four phones whose bars grow in the matcher scene (with their real group scores), and the
// phones in the closing ring.
import { phones } from "./phones.ts";
import { scorePhone } from "./scoring.ts";
import type { PriorityId } from "./types.ts";

/** The six chips, in order: Photos, Video, Gaming, Battery life, Work & school, Travel. */
export const DEMO_PRIORITIES: PriorityId[] = ["photography", "video", "gaming", "battery", "productivity", "travel"];

/** Phones named in the closing ring, in this order (missing ones are skipped). */
const RING = ["iphone-17-pro", "iphone-17-pro-max", "galaxy-s26-ultra", "galaxy-s26", "pixel-10-pro-xl", "pixel-10-pro", "oneplus-15", "xiaomi-17-ultra"];

export interface CineDemoPhone {
  name: string;
  /** Its page, where every score is shown with its evidence. */
  slug: string;
  /** One 0–10 score per DEMO_PRIORITIES entry (full-market scale, evidence coverage at least the minimum). */
  s: number[];
}

/**
 * Phones with solid evidence in every one of the six areas, then the four that differ most from each other
 * (starting from the strongest on average), so different priorities pick different winners.
 */
export function cineDemo(count = 4): CineDemoPhone[] {
  const pool = phones
    .map((p) => {
      const groups = scorePhone(p, "market").groups;
      const s = DEMO_PRIORITIES.map((id) => groups[id].confident);
      return { name: p.identity.model, slug: p.identity.slug, s: s as (number | null)[] };
    })
    .filter((x): x is CineDemoPhone => x.s.every((n) => n !== null));
  if (pool.length <= count) return pool;
  const mean = (x: CineDemoPhone) => x.s.reduce((a, b) => a + b, 0) / x.s.length;
  const dist = (a: CineDemoPhone, b: CineDemoPhone) => a.s.reduce((t, v, i) => t + Math.abs(v - b.s[i]), 0);
  const chosen = [[...pool].sort((a, b) => mean(b) - mean(a) || a.name.localeCompare(b.name))[0]];
  while (chosen.length < count) {
    const next = pool
      .filter((c) => !chosen.includes(c))
      .map((c) => ({ c, d: Math.min(...chosen.map((x) => dist(c, x))) }))
      .sort((a, b) => b.d - a.d || a.c.name.localeCompare(b.c.name))[0];
    chosen.push(next.c);
  }
  return chosen;
}

export function cineRing(): string[] {
  const bySlug = new Map(phones.map((p) => [p.identity.slug, p.identity.model]));
  const named = RING.flatMap((s) => (bySlug.has(s) ? [bySlug.get(s) as string] : []));
  return named.length >= 4 ? named : phones.slice(0, 8).map((p) => p.identity.model);
}
