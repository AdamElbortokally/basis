// Filtering the "What changed" page by type and phone. Pure: the page keeps every entry in its HTML
// (so it reads fully without JavaScript) and components/ChangesFilter.tsx hides the ones that don't match.
// The state lives only in the address bar (?type=added,method&q=pixel); nothing is stored on the device.
import type { ChangeEntry } from "./changelog.ts";

export type Kind = ChangeEntry["type"];
export const KINDS: Kind[] = ["added", "evidence", "method", "removed"];

export interface Filter {
  kinds: Kind[];
  q: string;
}

const MAX_Q = 80;
const clean = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim().slice(0, MAX_Q).trim();

/** The filter in a query string ("?type=added,method&q=pixel"); anything unknown is ignored. */
export function parseFilter(search: string): Filter {
  const params = new URLSearchParams(search);
  const wanted = (params.get("type") ?? "").split(",");
  return { kinds: KINDS.filter((k) => wanted.includes(k)), q: clean(params.get("q") ?? "") };
}

/** The query string for a filter: "" when it filters nothing. Round-trips through parseFilter. */
export function filterQuery(f: Filter): string {
  const params = new URLSearchParams();
  const kinds = KINDS.filter((k) => f.kinds.includes(k));
  if (kinds.length) params.set("type", kinds.join(","));
  const q = clean(f.q);
  if (q) params.set("q", q);
  const s = params.toString();
  return s ? `?${s}` : "";
}

/** Lower-case names and slugs of the phones an entry is about: what the search box looks through. */
export function searchText(e: ChangeEntry): string {
  const phones = e.type === "method" ? e.phones : [e];
  return phones.map((p) => `${p.name} ${p.phone}`).join(" ").toLowerCase();
}

/** Every typed word must appear in the entry's phones; no chips selected means every type. */
export function matches(f: Filter, kind: string, text: string): boolean {
  if (f.kinds.length && !f.kinds.includes(kind as Kind)) return false;
  const hay = text.toLowerCase();
  return f.q.split(" ").every((w) => !w || hay.includes(w));
}

/** Whether the filter filters anything. */
export const isActive = (f: Filter) => f.kinds.length > 0 || f.q !== "";
