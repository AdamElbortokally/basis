// Display wording that the scoring and comparison code produces, in either language. The numbers come
// from lib/scoring.ts unchanged; only the words around them are translated here.
import { t, type Locale } from "./i18n.ts";
import { FACTORS, GROUPS } from "./rubrics.ts";
import type { GroupScore } from "./scoring.ts";
import type { FactorKey, PriorityId } from "./types.ts";

export const groupName = (locale: Locale, id: PriorityId) => t(locale, GROUPS[id].name);
export const groupQuestion = (locale: Locale, id: PriorityId) => t(locale, GROUPS[id].question);
export const factorName = (locale: Locale, key: FactorKey) => t(locale, FACTORS[key].name);
export const factorMeaning = (locale: Locale, key: FactorKey) => t(locale, FACTORS[key].meaning);
export const rubricNote = (locale: Locale, key: FactorKey) => t(locale, FACTORS[key].rubricNote);

/** Same wording as assessmentLabel in lib/scoring.ts. */
export function assessment(locale: Locale, score: number | null, ready?: { areasReady: number; areasTotal: number }): string {
  if (score === null)
    return ready
      ? t(locale, "Overall pending: {ready} of {total} areas have enough evidence", { ready: ready.areasReady, total: ready.areasTotal })
      : t(locale, "Not yet scored");
  if (score >= 8) return t(locale, "Excellent on evidence so far");
  if (score >= 6.5) return t(locale, "Strong on evidence so far");
  if (score >= 5) return t(locale, "Mixed on evidence so far");
  return t(locale, "Limited on evidence so far");
}

/** Same wording as GroupScore.explanation in lib/scoring.ts, rebuilt from its numbers. */
export function explanation(locale: Locale, g: GroupScore, minCoverage: number): string {
  if (locale === "en") return g.explanation;
  const counted = g.factors.filter((f) => f.counted).length;
  const pending = g.factors.length - counted;
  if (g.score === null) return t(locale, "{name} is not scored yet: none of its factors has verified evidence.", { name: groupName(locale, g.id) });
  let s =
    pending === 0
      ? t(locale, "{score}/10 is the weighted average of {n} evidenced factors, with full evidence coverage.", { score: g.score.toFixed(1), n: counted })
      : t(locale, "{score}/10 is the weighted average of {n} evidenced factors; {p} pending factors are excluded, so coverage is {c}%.", {
          score: g.score.toFixed(1),
          n: counted,
          p: pending,
          c: g.coverage,
        });
  if (g.provisional)
    s +=
      " " +
      t(locale, "That is below Basis's {min}% threshold, so this score is provisional: it is shown, but not used for rankings, comparisons or the overall score.", {
        min: minCoverage,
      });
  return s;
}

/** Why a factor isn't counted, in the page's language (lib/scoring.ts sets the English reason). */
export const exclusion = (locale: Locale, reason: string | null) => (reason ? t(locale, reason) : null);

/** Class note from lib/scoring.ts ("Against phones at a similar price, X rates 10 instead."). */
export function classNote(locale: Locale, note: string | null): string | null {
  if (!note) return null;
  const m = /^Against phones at a similar price, (.+) rates 10 instead\.$/.exec(note);
  return m ? t(locale, "Against phones at a similar price, {v} rates 10 instead.", { v: m[1] }) : t(locale, note);
}

/** Which scale an overall score was computed on (lib/scoring.ts `inClass`), in plain words. */
export const scaleLabel = (locale: Locale, inClass: boolean) =>
  inClass ? t(locale, "Scored against phones at its price") : t(locale, "Scored on the whole-market scale");
