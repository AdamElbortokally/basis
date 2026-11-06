// A phone's overall score over time, read straight from the change log (data/changelog.ts). Only
// logged changes appear: nothing is interpolated or filled in.
import type { ChangeEntry } from "./changelog.ts";

export interface HistoryPoint {
  date: string;
  /** Anchor of the entry on /changes/. */
  id: string;
  entry: ChangeEntry;
  /** The overall score after the change; null = no confident overall score ("pending"). */
  overall: number | null;
}

/**
 * Dates of method changes that changed what the overall number MEANS (not just a figure inside it), so
 * earlier points are not comparable with later ones. A history starts at the latest such date: showing
 * 7.1 → 2.4 as one line would read as a collapse when it is a change of scale. 2026-11-05 is Scoring method v2
 * (one whole-market scale instead of the price-class one on phone pages).
 */
export const SCALE_BREAKS = ["2026-11-05"];

/**
 * The points where `slug`'s overall score was set or moved, oldest first. Takes the log oldest first,
 * with each entry's id. Gives nothing unless there are at least two points, because one point is not a
 * history.
 */
export function scoreHistory(log: { entry: ChangeEntry; id: string }[], slug: string, breaks: string[] = SCALE_BREAKS): HistoryPoint[] {
  const points: HistoryPoint[] = [];
  const since = breaks.length ? [...breaks].sort().at(-1)! : "";
  for (const { entry, id } of log) {
    if (entry.type === "removed" || entry.date < since) continue;
    const scores = entry.type === "method" ? entry.phones.find((p) => p.phone === slug)?.scores : entry.phone === slug ? entry.scores : undefined;
    if (!scores) continue;
    const move = scores.find((s) => s.field === "overall");
    // A new phone starts the line even when it has no overall score yet ("pending").
    if (move) points.push({ date: entry.date, id, entry, overall: move.to });
    else if (entry.type === "added") points.push({ date: entry.date, id, entry, overall: null });
  }
  return points.length >= 2 ? points : [];
}
