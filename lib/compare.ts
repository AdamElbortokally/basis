// Generates the question-by-question comparison from computed scores. No hand-written verdicts.
import { GROUPS } from "./rubrics.ts";
import { MIN_COVERAGE, classOf, scorePhone } from "./scoring.ts";
import type { GroupScore, ScoredFactor } from "./scoring.ts";
import type { PhoneData, PriorityId } from "./types.ts";

export const MARGIN = 0.3;
/**
 * True when two scores are closer than the margin. Scores carry one decimal, so compare in tenths:
 * plain subtraction makes 7.0 - 6.7 = 0.2999…, which would wrongly call an exact 0.3 lead a tie.
 */
export const withinMargin = (a: number, b: number) => Math.round(Math.abs(a - b) * 10) < Math.round(MARGIN * 10);

export interface FactorEdge {
  name: string;
  a: string;
  b: string;
  edge: "a" | "b" | "even";
}

export interface QuestionResult {
  id: PriorityId;
  question: string;
  a: GroupScore;
  b: GroupScore;
  winner: "a" | "b" | "tie" | "unknown";
  verdict: string;
  edges: FactorEdge[];
  gaps: string[];
}

function edgesFor(a: GroupScore, b: GroupScore): FactorEdge[] {
  const out: (FactorEdge & { size: number })[] = [];
  a.factors.forEach((fa: ScoredFactor, i) => {
    const fb = b.factors[i];
    if (!fa.counted || !fb.counted) return;
    const diff = fa.weight * ((fa.rating as number) - (fb.rating as number));
    out.push({
      name: fa.definition.name,
      a: fa.entry!.value,
      b: fb.entry!.value,
      edge: Math.abs(fa.rating! - fb.rating!) < 0.5 ? "even" : diff > 0 ? "a" : "b",
      size: Math.abs(diff),
    });
  });
  return out.sort((x, y) => y.size - x.size).map(({ size: _s, ...e }) => e);
}

export function compare(pa: PhoneData, pb: PhoneData) {
  // Two phones from the same price class are compared on that class's scale (the numbers on their
  // own pages); phones from different classes, or with no class, on the full-market scale.
  const sameClass = classOf(pa) !== null && classOf(pa) === classOf(pb);
  const scale = sameClass ? "class" : "market";
  const sa = scorePhone(pa, scale);
  const sb = scorePhone(pb, scale);
  const nameA = pa.identity.model;
  const nameB = pb.identity.model;
  const ids: PriorityId[] = ["photography", "video", "gaming", "battery", "productivity", "travel", "value", "ai"];

  const questions: QuestionResult[] = ids.map((id) => {
    const a = sa.groups[id];
    const b = sb.groups[id];
    const edges = edgesFor(a, b);
    const gaps = [
      ...a.factors.filter((f) => !f.counted).map((f) => `${f.definition.name} is pending for the ${nameA}`),
      ...b.factors.filter((f) => !f.counted).map((f) => `${f.definition.name} is pending for the ${nameB}`),
    ];
    let winner: QuestionResult["winner"];
    let verdict: string;
    const ca = a.confident;
    const cb = b.confident;
    if (a.score === null && b.score === null) {
      winner = "unknown";
      verdict = "Neither phone has scored evidence here yet, so Basis won't call it.";
    } else if (ca === null || cb === null) {
      winner = "unknown";
      const thin = [
        ...(ca === null ? [`the ${nameA} (${a.score === null ? "no evidence" : `${a.coverage}% evidence`})`] : []),
        ...(cb === null ? [`the ${nameB} (${b.score === null ? "no evidence" : `${b.coverage}% evidence`})`] : []),
      ];
      verdict = `Not enough evidence to call this: Basis needs at least ${MIN_COVERAGE}% for both phones, and ${thin.join(" and ")} ${
        thin.length === 1 ? "falls" : "fall"
      } short. Provisional numbers are shown below for reference only.`;
    } else if (withinMargin(ca, cb)) {
      winner = "tie";
      verdict = `Too close to call: ${ca.toFixed(1)} vs ${cb.toFixed(1)} is inside Basis's ${MARGIN}-point margin.`;
    } else {
      winner = ca > cb ? "a" : "b";
      const w = winner === "a" ? nameA : nameB;
      const lead = edges.find((e) => e.edge === winner);
      verdict = `The ${w} leads ${Math.max(ca, cb).toFixed(1)} to ${Math.min(ca, cb).toFixed(1)}${
        lead ? `, mainly on ${lead.name.toLowerCase()} (${winner === "a" ? lead.a : lead.b} vs ${winner === "a" ? lead.b : lead.a})` : ""
      }.`;
    }
    return { id, question: GROUPS[id].question, a, b, winner, verdict, edges, gaps };
  });

  const winsA = questions.filter((q) => q.winner === "a");
  const winsB = questions.filter((q) => q.winner === "b");
  const describe = (q: QuestionResult, side: "a" | "b") => {
    const e = q.edges.find((x) => x.edge === side);
    return `${GROUPS[q.id].name.toLowerCase()} matters most${e ? ` — ${e.name.toLowerCase()}: ${side === "a" ? e.a : e.b}` : ""}`;
  };
  const chooseA = winsA.map((q) => describe(q, "a"));
  const chooseB = winsB.map((q) => describe(q, "b"));
  chooseA.push(pa.verdict.bestFor[0]);
  chooseB.push(pb.verdict.bestFor[0]);

  const biggest = (wins: QuestionResult[]) =>
    [...wins].sort((x, y) => Math.abs((y.a.confident ?? 0) - (y.b.confident ?? 0)) - Math.abs((x.a.confident ?? 0) - (x.b.confident ?? 0)))[0];
  const ba = biggest(winsA);
  const bb = biggest(winsB);
  let tradeoff: string;
  if (ba && bb)
    tradeoff = `The ${nameA}'s biggest edge is ${GROUPS[ba.id].name.toLowerCase()}; the ${nameB}'s is ${GROUPS[bb.id].name.toLowerCase()}. Decide which of those you use more.`;
  else if (ba || bb) {
    const w = ba ? nameA : nameB;
    const l = ba ? nameB : nameA;
    tradeoff = `On scored evidence the ${w} wins every area that could be called. The ${l} remains worth considering if price, size or ecosystem decide it for you.`;
  } else tradeoff = "No area separates these two clearly on current evidence. Price, size and ecosystem will decide it.";
  const priceA = pa.pricing.launchPriceUSD;
  const priceB = pb.pricing.launchPriceUSD;
  if (priceA !== null && priceB !== null && priceA !== priceB)
    tradeoff +=
      pa.pricing.converted || pb.pricing.converted
        ? ` At launch, the ${priceA < priceB ? nameA : nameB} was about $${Math.round(Math.abs(priceA - priceB))} cheaper (at least one price is converted from a non-US launch price).`
        : ` At US launch, the ${priceA < priceB ? nameA : nameB} was $${Math.round(Math.abs(priceA - priceB))} cheaper.`;

  return { sa, sb, questions, chooseA, chooseB, tradeoff, sameClass, unclassed: classOf(pa) === null || classOf(pb) === null };
}
