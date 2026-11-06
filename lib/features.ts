// The pure parts of the "Explore" feature index: how a typed query matches a feature, and when a feature
// still counts as new. Kept free of data and React imports so scripts/test-features.ts can run it on its own.
// The registry itself is data/features.ts; the panel is components/ExploreMenu.tsx; the full page is
// views/FeaturesView.tsx.

export type FeatureGroupId = "find" | "understand" | "track" | "ask";

/** One feature as the panel and the /features/ page show it: text already in the page's language. */
export interface FeatureItem {
  id: string;
  group: FeatureGroupId;
  name: string;
  blurb: string;
  /** Where it lives, in words ("On every phone page") or the page's address. */
  where: string;
  /** Whether `where` is an address (shown left-to-right in mono) rather than a sentence. */
  whereIsPath: boolean;
  href: string;
  /** Computed at build from the entry's `added` date; the page never reads the clock for it. */
  isNew: boolean;
  /** Normalised name and description in English and Arabic, so one box matches both languages. */
  hay: string;
}

/** How many days after its `added` date a feature carries the "New" badge. */
export const NEW_DAYS = 30;

const DAY = 86_400_000;

/** Whole days from one YYYY-MM-DD date to another (both read as UTC midnight). */
export function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY);
}

/** True for the 30 days starting on `added`; false before it and from day 30 on. `today` is the build date. */
export function isNew(added: string | undefined, today: string): boolean {
  if (!added) return false;
  const d = daysBetween(added, today);
  return Number.isFinite(d) && d >= 0 && d < NEW_DAYS;
}

/**
 * Lower-cases and flattens text so a typed query matches however it was written: accents and Arabic vowel
 * marks are dropped, the stretching tatweel is dropped, and the common Arabic letter variants are folded
 * together (the alef forms, final yeh, teh marbuta).
 */
export function normalize(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/[̀-ًͯ-ٰٟـ]/g, "")
    .replace(/[آأإٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

/** The searchable text for a feature: every language's name and description, normalised. */
export const searchText = (...parts: string[]) => normalize(parts.join(" "));

/** Every word of the query must appear somewhere in the text; an empty query matches everything. */
export function matchesQuery(hay: string, query: string): boolean {
  const words = normalize(query).split(" ").filter(Boolean);
  return words.every((w) => hay.includes(w));
}

/** The features that match, in their original order. */
export function filterFeatures<T extends { hay: string }>(items: readonly T[], query: string): T[] {
  return items.filter((i) => matchesQuery(i.hay, query));
}

/** Same lightweight-device rule the page transitions and the home tour use; only reads, never writes. */
export function calmMotion(): boolean {
  try {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return true;
    const stored = localStorage.getItem("basis-lite");
    if (stored === "1") return true;
    if (stored === null) {
      const n = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
      return !!((n.deviceMemory && n.deviceMemory <= 4) || (n.hardwareConcurrency && n.hardwareConcurrency <= 4) || n.connection?.saveData);
    }
  } catch {
    /* storage blocked: motion stays on */
  }
  return false;
}
