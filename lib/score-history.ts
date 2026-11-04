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
 * The points where `slug`'s overall score was set or moved, oldest first. Takes the log oldest first,
 * with each entry's id. Gives nothing unless there are at least two points, because one point is not a
 * history.
 */
export function scoreHistory(log: { entry: ChangeEntry; id: string }[], slug: string): HistoryPoint[] {
  const points: HistoryPoint[] = [];
  for (const { entry, id } of log) {
    if (entry.type === "removed") continue;
    const scores = entry.type === "method" ? entry.phones.find((p) => p.phone === slug)?.scores : entry.phone === slug ? entry.scores : undefined;
    if (!scores) continue;
    const move = scores.find((s) => s.field === "overall");
    // A new phone starts the line even when it has no overall score yet ("pending").
    if (move) points.push({ date: entry.date, id, entry, overall: move.to });
    else if (entry.type === "added") points.push({ date: entry.date, id, entry, overall: null });
  }
  return points.length >= 2 ? points : [];
}
