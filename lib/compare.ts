// Generates the question-by-question comparison from computed scores. No hand-written verdicts.
import { t, type Locale } from "./i18n.ts";
import { GROUPS } from "./rubrics.ts";
import { MIN_COVERAGE, THIN_FACTORS, bestFor, scorePhone } from "./scoring.ts";
import type { GroupScore, ScoredFactor } from "./scoring.ts";
import type { PhoneData, PriorityId } from "./types.ts";

export const MARGIN = 0.3;
/**
 * True when two scores are closer than the margin. Scores carry one decimal, so compare in tenths:
 * plain subtraction makes 7.0 - 6.7 = 0.2999…, which would wrongly call an exact 0.3 lead a tie.
 */
export const withinMargin = (a: number, b: number) => Math.round(Math.abs(a - b) * 10) < Math.round(MARGIN * 10);

/**
 * Both group scores at or above this count as "at the top of our scale" when a comparison is a tie.
 * Scores carry one decimal, so 9.5 means within half a point of the 10/10 mark.
 */
export const AT_TOP = 9.5;

export interface FactorEdge {
  name: string;
  a: string;
  b: string;
  edge: "a" | "b" | "even";
  /** The value that rates 10/10 for this factor on the scale used (numeric rubrics only), as text. */
  anchor: string | null;
  /** True when both phones rate 10/10 on this factor. */
  top: boolean;
}

/** What to show when a question is a tie: the raw values that were compared, side by side. */
export interface TieDetail {
  /** Both phones are at the top of the scale (so the honest answer is "both maxed out", not "too close"). */
  atTop: boolean;
  rows: FactorEdge[];
}

/** A higher score that names no winner, because it does not hold on the factors known for both phones. */
export interface UnevenDetail {
  /** Who leads on the shared factors alone. */
  leader: "a" | "b" | "level";
  /** Factors evidenced for both phones, biggest difference first. */
  shared: FactorEdge[];
  /** Factors evidenced for one phone only; the other phone's value is null. */
  only: { name: string; a: string | null; b: string | null }[];
}

/**
 * The two group scores worked out again from only the factors evidenced for both phones, to one decimal like every
 * score. `even` is true when no factor is evidenced for just one of them: then these are simply the group scores.
 * A stand-in weight (battery capacity without an endurance test) applies to both as soon as either phone needs it.
 */
export function sharedScores(a: GroupScore, b: GroupScore): { a: number; b: number; even: boolean } | null {
  let even = true;
  let weight = 0;
  let sumA = 0;
  let sumB = 0;
  a.factors.forEach((fa, i) => {
    const fb = b.factors[i];
    if (fa.counted !== fb.counted) even = false;
    if (!fa.counted || !fb.counted) return;
    const w = fa.weight !== fa.baseWeight ? fa.weight : fb.weight;
    weight += w;
    sumA += w * (fa.rating as number);
    sumB += w * (fb.rating as number);
  });
  if (!weight) return null;
  const round = (n: number) => Math.round((n / weight) * 10) / 10;
  return { a: round(sumA), b: round(sumB), even };
}

/** True when `x`'s higher score may name it the winner over `y`: tested alike, or also ahead on the shared factors. */
export function leadHolds(x: GroupScore, y: GroupScore): boolean {
  const s = sharedScores(x, y);
  return s !== null && (s.even || s.a > s.b);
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
  tie: TieDetail | null;
  /** Set when the higher score names no winner because the phones were not tested the same way. */
  uneven: UnevenDetail | null;
}

function edgesFor(a: GroupScore, b: GroupScore, locale: Locale): FactorEdge[] {
  const out: (FactorEdge & { size: number })[] = [];
  a.factors.forEach((fa: ScoredFactor, i) => {
    const fb = b.factors[i];
    if (!fa.counted || !fb.counted) return;
    const diff = fa.weight * ((fa.rating as number) - (fb.rating as number));
    out.push({
      name: t(locale, fa.definition.name),
      a: fa.entry!.value,
      b: fb.entry!.value,
      edge: Math.abs(fa.rating! - fb.rating!) < 0.5 ? "even" : diff > 0 ? "a" : "b",
      size: Math.abs(diff),
      anchor: bestFor(fa.definition)?.toLocaleString("en-US") ?? null,
      top: fa.rating === 10 && fb.rating === 10,
    });
  });
  return out.sort((x, y) => y.size - x.size).map(({ size: _s, ...e }) => e);
}

export function compare(pa: PhoneData, pb: PhoneData, locale: Locale = "en") {
  const T = (en: string, vars?: Record<string, string | number>) => t(locale, en, vars);
  const low = (s: string) => (locale === "en" ? s.toLowerCase() : s);
  const and = T(" and ");
  // Always the whole-market scale: the numbers on the two phones' own pages, in the library and in Find my phone.
  const sa = scorePhone(pa);
  const sb = scorePhone(pb);
  const nameA = pa.identity.model;
  const nameB = pb.identity.model;
  const ids: PriorityId[] = ["photography", "video", "gaming", "battery", "productivity", "travel", "value"];

  const questions: QuestionResult[] = ids.map((id) => {
    const a = sa.groups[id];
    const b = sb.groups[id];
    const edges = edgesFor(a, b, locale);
    const gaps = [
      ...a.factors.filter((f) => !f.counted).map((f) => T("{factor} is pending for the {phone}", { factor: T(f.definition.name), phone: nameA })),
      ...b.factors.filter((f) => !f.counted).map((f) => T("{factor} is pending for the {phone}", { factor: T(f.definition.name), phone: nameB })),
    ];
    let winner: QuestionResult["winner"];
    let verdict: string;
    let tie: TieDetail | null = null;
    let uneven: UnevenDetail | null = null;
    const ca = a.confident;
    const cb = b.confident;
    if (a.score === null && b.score === null) {
      winner = "unknown";
      verdict = T("Neither phone has scored evidence here yet, so Basis won't call it.");
    } else if (ca === null || cb === null) {
      winner = "unknown";
      const ev = (g: GroupScore) => (g.score === null ? T("no evidence") : T("{c}% evidence", { c: g.coverage }));
      const thin = [
        ...(ca === null ? [T("the {phone} ({ev})", { phone: nameA, ev: ev(a) })] : []),
        ...(cb === null ? [T("the {phone} ({ev})", { phone: nameB, ev: ev(b) })] : []),
      ];
      verdict = T(
        thin.length === 1
          ? "Not enough evidence to call this: Basis needs at least {min}% for both phones, and {who} falls short. Provisional numbers are shown below for reference only."
          : "Not enough evidence to call this: Basis needs at least {min}% for both phones, and {who} fall short. Provisional numbers are shown below for reference only.",
        { min: MIN_COVERAGE, who: thin.join(and) },
      );
    } else if (a.thin || b.thin) {
      // A score resting on fewer than three evidenced factors is shown, but it cannot name a winner by itself.
      winner = "unknown";
      const thin = [
        ...(a.thin ? [T("the {phone} ({n} of {m} factors)", { phone: nameA, n: a.evidenced, m: a.factorCount })] : []),
        ...(b.thin ? [T("the {phone} ({n} of {m} factors)", { phone: nameB, n: b.evidenced, m: b.factorCount })] : []),
      ];
      verdict = T(
        thin.length === 1
          ? "Not enough evidence to call this: Basis needs at least {min} evidenced factors for both phones, and {who} falls short. The scores are shown for reference only."
          : "Not enough evidence to call this: Basis needs at least {min} evidenced factors for both phones, and {who} fall short. The scores are shown for reference only.",
        { min: THIN_FACTORS, who: thin.join(and) },
      );
    } else if (withinMargin(ca, cb)) {
      winner = "tie";
      const topRows = edges.filter((e) => e.top && e.anchor !== null);
      const atTop = ca >= AT_TOP && cb >= AT_TOP && topRows.length > 0;
      tie = { atTop, rows: (atTop ? topRows : edges).slice(0, 3) };
      verdict = atTop
        ? T("Both at the top of our scale: {a} vs {b}. Each reaches the 10/10 mark on the factors below, so there is nothing left to separate them here.", { a: ca.toFixed(1), b: cb.toFixed(1) })
        : T("Too close to call: {a} vs {b} is inside Basis's {m}-point margin.", { a: ca.toFixed(1), b: cb.toFixed(1), m: String(MARGIN) });
    } else if (!(ca > cb ? leadHolds(a, b) : leadHolds(b, a))) {
      winner = "unknown";
      const s = sharedScores(a, b);
      const leader = s === null || s.a === s.b ? "level" : s.a > s.b ? "a" : "b";
      uneven = {
        leader,
        shared: edges,
        only: a.factors.flatMap((fa, i) => {
          const fb = b.factors[i];
          return fa.counted === fb.counted ? [] : [{ name: T(fa.definition.name), a: fa.counted ? fa.entry!.value : null, b: fb.counted ? fb.entry!.value : null }];
        }),
      };
      const vars = { phone: ca > cb ? nameA : nameB, hi: Math.max(ca, cb).toFixed(1), lo: Math.min(ca, cb).toFixed(1) };
      verdict =
        s === null || leader === "level"
          ? T("No winner here. The {phone} scores higher ({hi} to {lo}), but the two phones were not tested the same way, and on what is known for both they are level.", vars)
          : T("No winner here. The {phone} scores higher ({hi} to {lo}), but the two phones were not tested the same way, and on what is known for both the {other} leads {x} to {y}.", {
              ...vars,
              other: leader === "a" ? nameA : nameB,
              x: Math.max(s.a, s.b).toFixed(1),
              y: Math.min(s.a, s.b).toFixed(1),
            });
    } else {
      winner = ca > cb ? "a" : "b";
      const w = winner === "a" ? nameA : nameB;
      const lead = edges.find((e) => e.edge === winner);
      const hi = Math.max(ca, cb).toFixed(1);
      const lo = Math.min(ca, cb).toFixed(1);
      verdict = lead
        ? T("The {phone} leads {hi} to {lo}, mainly on {factor} ({x} vs {y}).", {
            phone: w,
            hi,
            lo,
            factor: low(lead.name),
            x: winner === "a" ? lead.a : lead.b,
            y: winner === "a" ? lead.b : lead.a,
          })
        : T("The {phone} leads {hi} to {lo}.", { phone: w, hi, lo });
    }
    return { id, question: T(GROUPS[id].question), a, b, winner, verdict, edges, gaps, tie, uneven };
  });

  const winsA = questions.filter((q) => q.winner === "a");
  const winsB = questions.filter((q) => q.winner === "b");
  const describe = (q: QuestionResult, side: "a" | "b") => {
    const e = q.edges.find((x) => x.edge === side);
    const area = low(T(GROUPS[q.id].name));
    return e
      ? T("{area} matters most — {factor}: {value}", { area, factor: low(e.name), value: side === "a" ? e.a : e.b })
      : T("{area} matters most", { area });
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
    tradeoff = T("The {a}'s biggest edge is {x}; the {b}'s is {y}. Decide which of those you use more.", {
      a: nameA,
      x: low(T(GROUPS[ba.id].name)),
      b: nameB,
      y: low(T(GROUPS[bb.id].name)),
    });
  else if (ba || bb) {
    const w = ba ? nameA : nameB;
    const l = ba ? nameB : nameA;
    tradeoff = T("On scored evidence the {w} wins every area that could be called. The {l} remains worth considering if price, size or ecosystem decide it for you.", { w, l });
  } else tradeoff = T("No area separates these two clearly on current evidence. Price, size and ecosystem will decide it.");
  const priceA = pa.pricing.launchPriceUSD;
  const priceB = pb.pricing.launchPriceUSD;
  if (priceA !== null && priceB !== null && priceA !== priceB)
    tradeoff +=
      pa.pricing.converted || pb.pricing.converted
        ? " " +
          T("At launch, the {phone} was about ${diff} cheaper (at least one price is converted from a non-US launch price).", {
            phone: priceA < priceB ? nameA : nameB,
            diff: Math.round(Math.abs(priceA - priceB)),
          })
        : " " + T("At US launch, the {phone} was ${diff} cheaper.", { phone: priceA < priceB ? nameA : nameB, diff: Math.round(Math.abs(priceA - priceB)) });

  return { sa, sb, questions, chooseA, chooseB, tradeoff };
}
