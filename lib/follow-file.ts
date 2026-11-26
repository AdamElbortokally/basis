// "Follow this phone": the public file the browser compares a visitor's follows with (/data/follow.json), and
// the comparison itself. Each phone lists its latest changelog entries, newest first, with the one-line summary
// in both languages. The file is the same for every visitor; the follow list never leaves the device.
import { CHANGELOG } from "../data/changelog.ts";
import { entryPhones, entryIds, type ChangeEntry } from "./changelog.ts";
import { entrySummary } from "./changelog-text.ts";

/** Entries kept per phone: enough to cover a few weeks between visits. */
export const FOLLOW_KEEP = 6;

export interface FollowItem {
  id: string;
  date: string;
  en: string;
  ar: string;
}
export interface FollowFile {
  phones: Record<string, { name: string; items: FollowItem[] }>;
}
export interface Follow {
  slug: string;
  /** The newest entry about the phone when the visitor followed it or last pressed "Got it" (null: none yet). */
  seen: string | null;
  /** The day the visitor followed it (YYYY-MM-DD). */
  since: string;
}

export function followFile(log: ChangeEntry[] = CHANGELOG): FollowFile {
  const ids = entryIds(log);
  const phones: FollowFile["phones"] = {};
  for (let i = log.length - 1; i >= 0; i--) {
    const e = log[i];
    for (const slug of entryPhones(e)) {
      const one = e.type === "method" ? { ...e, phones: e.phones.filter((p) => p.phone === slug) } : e;
      const name = e.type === "method" ? (e.phones.find((p) => p.phone === slug)?.name ?? slug) : e.name;
      const row = (phones[slug] ??= { name, items: [] });
      if (row.items.length < FOLLOW_KEEP) row.items.push({ id: ids[i], date: e.date, en: entrySummary("en", one), ar: entrySummary("ar", one) });
    }
  }
  return { phones };
}

/** What changed since the visitor last looked: entries newer than `seen`, or, if `seen` dropped out of the file, after `since`. */
export function newSince(follows: Follow[], file: FollowFile): { slug: string; name: string; items: FollowItem[] }[] {
  return follows.flatMap((f) => {
    const row = file.phones[f.slug];
    if (!row) return [];
    const at = f.seen ? row.items.findIndex((x) => x.id === f.seen) : -1;
    const items = at >= 0 ? row.items.slice(0, at) : row.items.filter((x) => x.date > f.since);
    return items.length ? [{ slug: f.slug, name: row.name, items }] : [];
  });
}
