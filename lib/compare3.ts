// Three phones side by side, area by area, on the same rules as a two-phone comparison (lib/compare.ts).
//
// Built on top of the pairwise rules, not instead of them: an area names a leader only when every one of the
// three scores is solid (at least MIN_COVERAGE evidence and not thin) and the leader is more than the margin
// ahead of each of the other two, also on the factors known for both (leadHolds). Then compare() names the same phone the winner against each of the others,
// so a three-way view can never contradict a /vs/ page or the two-phone picker (scripts/test-scoring.ts checks it).
import { leadHolds, withinMargin } from "./compare.ts";
import { scorePhone, type GroupScore, type PhoneScore } from "./scoring.ts";
import type { PhoneData, PriorityId } from "./types.ts";

export const AREAS: PriorityId[] = ["photography", "video", "gaming", "battery", "productivity", "travel", "value"];

export interface AreaRow {
  id: PriorityId;
  /** The three phones' scores in this area, in the order given. */
  scores: GroupScore[];
  /**
   * "lead": one phone is more than the margin ahead of both others (leaders has one index).
   * "shared": two phones are within the margin of each other and both more than the margin ahead of the third.
   * "close": all three are within the margin of the top score.
   * "uneven": a phone scores highest, but not on the factors known for both it and a phone below it.
   * "unknown": at least one of the three scores is provisional, thin or pending, so Basis won't call it.
   */
  outcome: "lead" | "shared" | "close" | "uneven" | "unknown";
  /** Indexes (0–2) of the phones at the top, for "lead" and "shared"; empty otherwise. */
  leaders: number[];
}

export function compareThree(phones: [PhoneData, PhoneData, PhoneData]): { scores: PhoneScore[]; rows: AreaRow[] } {
  const scores = phones.map((p) => scorePhone(p));
  const rows = AREAS.map((id): AreaRow => {
    const g = scores.map((s) => s.groups[id]);
    if (g.some((x) => x.solid === null)) return { id, scores: g, outcome: "unknown", leaders: [] };
    const solid = g.map((x) => x.solid as number);
    const top = Math.max(...solid);
    const atTop = solid.map((v, i) => i).filter((i) => solid[i] === top || withinMargin(solid[i], top));
    // Everyone near the top must also be clear of everyone below it, or the order is not settled.
    const rest = solid.map((_, i) => i).filter((i) => !atTop.includes(i));
    const clear = atTop.every((i) => rest.every((j) => !withinMargin(solid[i], solid[j])));
    if (atTop.length === 3 || !clear) return { id, scores: g, outcome: "close", leaders: [] };
    if (!atTop.every((i) => rest.every((j) => leadHolds(g[i], g[j])))) return { id, scores: g, outcome: "uneven", leaders: [] };
    return { id, scores: g, outcome: atTop.length === 1 ? "lead" : "shared", leaders: atTop };
  });
  return { scores, rows };
}
