/**
 * The visitor's saved shortlist: up to six phone slugs, kept in this browser only (local storage key
 * `basis-shortlist`, never sent anywhere). This file is the pure logic (no browser, no React) so it can be
 * tested; lib/use-shortlist.ts reads and writes the storage.
 */
export const SHORTLIST_KEY = "basis-shortlist";
export const MAX_SHORTLIST = 6;

const SLUG = /^[a-z0-9][a-z0-9-]{0,80}$/;

/** Read what storage holds: a JSON array of slugs. Anything malformed is dropped; duplicates removed; capped at the limit. */
export function parseShortlist(raw: string | null | undefined): string[] {
  if (!raw) return [];
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return [];
  }
  if (!Array.isArray(data)) return [];
  const out: string[] = [];
  for (const x of data) if (typeof x === "string" && SLUG.test(x) && !out.includes(x)) out.push(x);
  return out.slice(0, MAX_SHORTLIST);
}

export type AddResult = { list: string[]; ok: boolean; reason?: "full" | "invalid" };

/** Add a phone to the end. Already saved: unchanged and ok. Full: unchanged, not ok. */
export function addToShortlist(list: string[], slug: string): AddResult {
  if (!SLUG.test(slug)) return { list, ok: false, reason: "invalid" };
  if (list.includes(slug)) return { list, ok: true };
  if (list.length >= MAX_SHORTLIST) return { list, ok: false, reason: "full" };
  return { list: [...list, slug], ok: true };
}

export const removeFromShortlist = (list: string[], slug: string): string[] => list.filter((x) => x !== slug);

export function toggleShortlist(list: string[], slug: string): AddResult {
  return list.includes(slug) ? { list: removeFromShortlist(list, slug), ok: true } : addToShortlist(list, slug);
}

/** Every pair among the first `n` saved phones, for "compare these two" shortcuts. */
export function shortlistPairs(list: string[], n = 3): [string, string][] {
  const head = list.slice(0, n);
  const out: [string, string][] = [];
  for (let i = 0; i < head.length; i++) for (let j = i + 1; j < head.length; j++) out.push([head[i], head[j]]);
  return out;
}
