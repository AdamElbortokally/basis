// Explains a match in the visitor's own words: "You said 'dies by 3pm' → measured 15h 32m of active use".
// Uses only computed scores and the factor values on file — never adds claims of its own.
// answerText() builds every sentence of the Find my phone answer card, so the card (components/AnswerCard.tsx) and the
// synthetic-customer report (scripts/personas.ts) show exactly the same words.
import { t, type Locale } from "./i18n.ts";
import type { MatchFilters, MatchResult, matchPhones } from "./matcher.ts";
import { fullName } from "./names.ts";
import { GROUPS } from "./rubrics.ts";
import { scorePhone } from "./scoring.ts";
import type { PhoneData, PriorityId } from "./types.ts";

export { fullName };

/** What matchPhones returns. */
export type MatchOutcome = ReturnType<typeof matchPhones>;

const list = (locale: Locale, xs: string[]) => xs.join(locale === "ar" ? "، " : ", ");
const lower = (locale: Locale, s: string) => (locale === "en" ? s.toLowerCase() : s);
const usd = (n: number) => `$${n.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;

/** Areas nothing is known about for this phone (they count as 0). */
export const gapAreas = (r: MatchResult, unscored: PriorityId[], locale: Locale) =>
  r.lines.filter((l) => l.score === null && l.counted === 0 && !unscored.includes(l.id)).map((l) => lower(locale, l.name));
/** Areas only partly known (a provisional score, counted pulled towards the typical phone). */
export const partialAreas = (r: MatchResult, unscored: PriorityId[], locale: Locale) =>
  r.lines.filter((l) => l.score === null && l.counted > 0 && !unscored.includes(l.id)).map((l) => lower(locale, l.name));

export interface AnswerLine {
  kind: "floor" | "ceiling" | "store-priced" | "tie" | "partial" | "gaps" | "low-fit";
  text: string;
}
export interface AnswerText {
  /** The small label above the phone's name. */
  label: string;
  /** The short notes under the price, in the order the card shows them. */
  notes: AnswerLine[];
  /** One line per priority, most important first. */
  reasons: Reason[];
  /** "{area} is its weakest area for you", when more than one area is scored. */
  tradeOff: string | null;
  /** Priorities no phone can be scored on yet. */
  unscored: string | null;
}

/** Every sentence the answer card shows about the best match; null when nothing matches. */
export function answerText(
  result: MatchOutcome,
  selection: Partial<Record<PriorityId, number>>,
  filters: MatchFilters,
  triggers: Partial<Record<PriorityId, string>> = {},
  locale: Locale = "en",
): AnswerText | null {
  const best = result.ranked[0];
  if (!best) return null;
  const budgetSet = !!filters.maxPriceUSD;
  const lowFit = best.fit < 65;
  const label = filters.cheapest
    ? t(locale, "Cheapest decent phone on Basis")
    : budgetSet
      ? t(locale, "Best on Basis within your budget")
      : lowFit
        ? t(locale, "Best available — but a weak fit")
        : t(locale, "Your best fit on Basis");
  const notes: AnswerLine[] = [];
  if (filters.cheapest && result.decentFloor !== null)
    notes.push({
      kind: "floor",
      text: t(
        locale,
        "Ordered by price among phones whose overall score is at least {floor}, so not in the weakest quarter of phones Basis scores. The fit % is shown for reference and does not order them.",
        { floor: result.decentFloor.toFixed(1) },
      ),
    });
  if (filters.cheap && result.cheapCeilingUSD !== null)
    notes.push({ kind: "ceiling", text: t(locale, "Limited to the cheapest third of the phones Basis can price (up to about {price}).", { price: usd(result.cheapCeilingUSD) }) });
  if (best.price && best.price.source === "official-store")
    notes.push({ kind: "store-priced", text: t(locale, "No US launch price: priced from its official store listing, about {price}.", { price: usd(best.price.usd) }) });
  if (best.tied && !filters.cheapest && result.ranked[1])
    notes.push({
      kind: "tie",
      text: t(locale, "Tied on the same {fit}% as {other}: the order between them rests on evidence, then price.", { fit: best.fit, other: fullName(result.ranked[1].phone) }),
    });
  const partial = partialAreas(best, result.unscored, locale);
  if (partial.length)
    notes.push({
      kind: "partial",
      text: t(locale, "Only partly measured for this phone: {areas} — counted at a value pulled towards the typical phone, not at the shown score.", { areas: list(locale, partial) }),
    });
  const gaps = gapAreas(best, result.unscored, locale);
  if (gaps.length) notes.push({ kind: "gaps", text: t(locale, "Not measured yet for this phone: {areas} — counted as 0 rather than guessed.", { areas: list(locale, gaps) }) });
  if (budgetSet && lowFit)
    notes.push({
      kind: "low-fit",
      text: t(locale, "Scores are measured against the best phones on the market, so a lower % at this price is normal — it's still the strongest option within your budget."),
    });
  const tradeOff =
    best.compromise && best.lines.filter((l) => l.score !== null).length > 1
      ? t(locale, "{area} is its weakest area for you ({score}/10).", { area: lower(locale, best.compromise.name), score: best.compromise.score?.toFixed(1) ?? "" })
      : null;
  const unscored = result.unscored.length
    ? t(locale, "{areas} isn't measured for any phone yet, so it's left out of every phone's fit.", { areas: list(locale, result.unscored.map((id) => t(locale, GROUPS[id].name))) })
    : null;
  return { label, notes, reasons: reasonsFor(best.phone, selection, triggers, locale), tradeOff, unscored };
}

export interface Reason {
  id: PriorityId;
  name: string;
  weight: number;
  /** What the visitor wrote that made this matter, if anything. */
  trigger?: string;
  /** Short verdict: "9.0/10", "provisional", "not measured yet". */
  scoreText: string;
  /** Plain-language evidence line. */
  detail: string;
  tone: "good" | "ok" | "weak" | "unknown";
}

export function reasonsFor(
  phone: PhoneData,
  selection: Partial<Record<PriorityId, number>>,
  triggers: Partial<Record<PriorityId, string>> = {},
  locale: Locale = "en",
): Reason[] {
  const s = scorePhone(phone);
  return (Object.entries(selection) as [PriorityId, number][])
    .filter(([, w]) => w > 0)
    .sort((a, b) => b[1] - a[1])
    .map(([id, weight]) => {
      const g = s.groups[id];
      const name = t(locale, GROUPS[id].name);
      if (g.score === null)
        return {
          id, name, weight, trigger: triggers[id],
          scoreText: t(locale, "not measured yet"),
          detail: t(locale, "Basis has no verified {area} evidence for this phone yet.", { area: locale === "en" ? name.toLowerCase() : name }),
          tone: "unknown" as const,
        };
      const counted = g.factors.filter((f) => f.counted).sort((a, b) => b.weight - a.weight);
      // Lead with the heaviest evidenced factor (usually the independent test), then the next one.
      const facts = counted.slice(0, 2).map((f) => `${t(locale, f.definition.name)}: ${f.entry!.value}`);
      if (g.provisional)
        return {
          id, name, weight, trigger: triggers[id],
          scoreText: t(locale, "provisional {score}", { score: g.score.toFixed(1) }),
          detail: t(locale, "Only {c}% of the evidence is in, so this isn't counted. What's known — {facts}.", { c: g.coverage, facts: facts.join(" · ") }),
          tone: "unknown" as const,
        };
      const score = g.confident as number;
      return {
        id, name, weight, trigger: triggers[id],
        scoreText: `${score.toFixed(1)}/10`,
        detail: facts.join(" · ") + ".",
        tone: score >= 7.5 ? ("good" as const) : score >= 5.5 ? ("ok" as const) : ("weak" as const),
      };
    });
}
