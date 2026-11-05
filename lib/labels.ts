// Display wording that the scoring and comparison code produces, in either language. The numbers come
// from lib/scoring.ts unchanged; only the words around them are translated here.
import { msg, t, type Locale } from "./i18n.ts";
import { FACTORS, GROUPS } from "./rubrics.ts";
import { valueVars, type GroupScore } from "./scoring.ts";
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

/** Value's explanation templates: the same English as VALUE_TEXT in lib/scoring.ts (a test checks they match), marked for the Arabic check. */
export const VALUE_KEYS = {
  more: msg("{value}/10: the phone scores {overall} overall, and phones at {price} typically score {expected} on Basis's price curve (fitted without this phone), so it delivers {delta} more than its price usually buys. 5 is fair; it is not a measure of how cheap the phone is."),
  less: msg("{value}/10: the phone scores {overall} overall, and phones at {price} typically score {expected} on Basis's price curve (fitted without this phone), so it delivers {delta} less than its price usually buys. 5 is fair; it is not a measure of how cheap the phone is."),
  none: msg("Value is not scored yet: it needs the phone's launch price and a solid overall score (every use case at {min}% evidence or more)."),
};

/** Same wording as GroupScore.explanation in lib/scoring.ts, rebuilt from its numbers. */
export function explanation(locale: Locale, g: GroupScore, minCoverage: number): string {
  if (locale === "en") return g.explanation;
  if (g.id === "value") return g.value ? t(locale, g.value.delta >= 0 ? VALUE_KEYS.more : VALUE_KEYS.less, valueVars(g.value)) : t(locale, VALUE_KEYS.none, { min: minCoverage });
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

/** Every headline score is on the whole-market scale, so one phone has one number everywhere. */
export const scaleLabel = (locale: Locale) => t(locale, "Scored on the whole-market scale: the same number on every page");
