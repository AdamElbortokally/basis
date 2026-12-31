// Explains a match in the visitor's own words: "You said 'dies by 3pm' → measured 15h 32m of active use".
// Uses only computed scores and the factor values on file — never adds claims of its own.
// answerText() builds every sentence of the Find my phone answer card, so the card (components/AnswerCard.tsx) and the
// synthetic-customer report (scripts/personas.ts) show exactly the same words.
import { msg, t, type Locale } from "./i18n.ts";
import { basisNote } from "./labels.ts";
import { launchPriceText, type MatchFilters, type MatchResult, type matchPhones } from "./matcher.ts";
import { fullName } from "./names.ts";
import { MARKETS, money, rateFor } from "./prices.ts";
import { GROUPS } from "./rubrics.ts";
import { classStanding, rankScore, scorePhone } from "./scoring.ts";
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
  kind: "budget" | "budget-mix" | "held-back" | "floor" | "ceiling" | "store-priced" | "tie" | "partial" | "gaps" | "low-fit" | "unpriced";
  text: string;
  /** A long list the card keeps folded under the note. */
  more?: { label: string; text: string };
}

/**
 * What a budget typed in pounds or riyals was compared with: the real official-store price in that currency when Basis
 * tracks one, otherwise the US launch price converted at the dated rate, which is not what a shop in Egypt or Saudi
 * Arabia charges. Said for the best match, and counted across the list, so nobody mistakes one for the other.
 */
function budgetLines(result: MatchOutcome, filters: MatchFilters, locale: Locale): AnswerLine[] {
  const best = result.top;
  const local = filters.budgetLocal;
  if (!best?.budget || !local) return [];
  const market = local.currency === "EGP" ? "EG" : "SA";
  const country = t(locale, MARKETS[market].name);
  const budget = money(local.amount, local.currency, locale);
  const lines: AnswerLine[] = [];
  const b = best.budget;
  if (b.against === "local-store")
    lines.push({ kind: "budget", text: t(locale, "Checked against its current price at {store}: {price}.", { store: t(locale, b.store ?? ""), price: money(b.price, b.currency, locale) }) });
  else if (b.against === "converted-launch" || b.against === "official-store") {
    // Not a US price at all: an official launch price from another country, or another country's store price, converted.
    const rate = rateFor(local.currency);
    const vars = {
      country,
      budget,
      original: launchPriceText(b.original!.amount, b.original!.currency, b.original!.taxRate, locale),
      store: t(locale, b.store ?? ""),
      usd: money(b.usd, "USD"),
      local: rate ? money(b.usd * rate.perUSD, local.currency, locale) : "",
      asOf: rate?.asOf ?? "",
    };
    lines.push({
      kind: "budget",
      text:
        b.against === "converted-launch"
          ? t(locale, "Basis tracks no official-store price in {country} for this phone and it had no US launch, so your {budget} was compared with its official launch price in another country, {original}, converted to {usd} (about {local} at the {asOf} rate). Prices in {country} are often higher, so check before you buy.", vars)
          : t(locale, "Basis tracks no official-store price in {country} for this phone, so your {budget} was compared with its price at {store}, {original}, converted to {usd} (about {local} at the {asOf} rate). Prices in {country} are often higher, so check before you buy.", vars),
    });
  } else if (b.against === "launch") {
    const rate = rateFor(local.currency);
    lines.push({
      kind: "budget",
      text: rate
        ? t(locale, "Basis tracks no official-store price in {country} for this phone, so your {budget} was compared with its US launch price, {usd} (about {local} at the {asOf} rate). Prices in {country} are often higher, so check before you buy.", {
            country,
            budget,
            usd: money(b.usd, "USD"),
            local: money(b.usd * rate.perUSD, local.currency, locale),
            asOf: rate.asOf,
          })
        : t(locale, "Basis tracks no official-store price in {country} for this phone, so your {budget} was compared with its US launch price, {usd}.", { country, budget, usd: money(b.usd, "USD") }),
    });
  }
  // Each kind counted on its own: a converted launch price from Malaysia is not a US launch price.
  const count = (k: string) => result.ranked.filter((r) => r.budget?.against === k).length;
  const parts = [
    [count("local-store"), msg("{n} against an official-store price in {country}")],
    [count("launch"), msg("{n} against the US launch price")],
    [count("converted-launch"), msg("{n} against an official launch price from another country, converted")],
    [count("official-store"), msg("{n} against an official-store price in another country, converted")],
  ] as const;
  const shown = parts.filter(([n]) => n > 0).map(([n, en]) => t(locale, en, { n, country }));
  if (result.ranked.length > 1 && count("local-store") < result.ranked.length)
    lines.push({
      kind: "budget-mix",
      text: t(locale, "Of the {n} phones within your budget, the price checked was: {parts}.", { n: result.ranked.length, parts: shown.join(locale === "ar" ? "؛ " : "; ") }),
    });
  return lines;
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
  /**
   * The phone page's labelled second line, "Among phones at its price: X/10, rank N of M" (lib/scoring.ts classStanding).
   * Never the headline: the fit and every score stay on the whole-market scale. null without a catalogue, a price class
   * or an overall score.
   */
  atItsPrice: string | null;
}

/** Every sentence the answer card shows about the best match; null when nothing matches. */
export function answerText(
  result: MatchOutcome,
  selection: Partial<Record<PriorityId, number>>,
  filters: MatchFilters,
  triggers: Partial<Record<PriorityId, string>> = {},
  locale: Locale = "en",
  catalogue: PhoneData[] = [],
): AnswerText | null {
  const best = result.top;
  if (!best) return null;
  const others = result.ranked.filter((r) => r !== best);
  const budgetSet = !!filters.maxPriceUSD;
  const lowFit = best.fit < 65;
  const label = filters.cheapest
    ? t(locale, "Cheapest decent phone on Basis")
    : budgetSet
      ? t(locale, "Best on Basis within your budget")
      : lowFit
        ? t(locale, "Best available — but a weak fit")
        : t(locale, "Your best fit on Basis");
  const notes: AnswerLine[] = budgetLines(result, filters, locale);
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
  // Two reasons to hold a phone back; one that has both is explained by the first.
  const provisional = result.heldBack.filter((r) => r.leansOnProvisional);
  const weak = result.heldBack.filter((r) => !r.leansOnProvisional);
  if (provisional.length)
    notes.push({
      kind: "held-back",
      text: t(locale, provisional.length > 1
        ? "{phones} have a higher fit (up to {fit}%), but part of each rests on a provisional score (under 60% of the evidence), so Basis never names them the best match. They are listed below."
        : "{phones} has a higher fit ({fit}%), but part of it rests on a provisional score (under 60% of the evidence), so Basis never names it the best match. It is listed below.", {
        phones: list(locale, provisional.map((r) => fullName(r.phone))),
        fit: provisional[0].fit,
      }),
    });
  if (weak.length)
    notes.push({
      kind: "held-back",
      text: t(locale, weak.length > 1
        ? "{phones} have a higher fit (up to {fit}%), but each is too weak in something you called most important: under 60% of the best score among these phones. They are listed below."
        : "{phones} has a higher fit ({fit}%), but it is too weak in something you called most important ({areas}): under 60% of the best score among these phones. It is listed below.", {
        phones: list(locale, weak.map((r) => fullName(r.phone))),
        fit: weak[0].fit,
        areas: list(locale, weak[0].weakIn.map((l) => l.name)),
      }),
    });
  const twin = others.find((r) => r.fit === best.fit);
  if (twin && !filters.cheapest && !result.heldBack.length)
    notes.push({
      kind: "tie",
      text: t(locale, "Tied on the same {fit}% as {other}: the order between them rests on evidence, then price.", { fit: best.fit, other: fullName(twin.phone) }),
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
  // Phones a price limit could not be checked against are out of the answer; say which, not only in the formula details.
  const unpriced = result.filteredOut.filter((f) => f.kind === "no-price").map((f) => fullName(f.phone));
  if (unpriced.length)
    notes.push({
      kind: "unpriced",
      text: t(locale, "Some phones were left out because Basis has no price for them. Compare their local prices yourself."),
      more: { label: t(locale, "See which phones ({n})", { n: unpriced.length }), text: list(locale, unpriced) },
    });
  const tradeOff =
    best.compromise && best.lines.filter((l) => l.score !== null).length > 1
      ? t(locale, "{area} is its weakest area for you ({score}/10).", { area: lower(locale, best.compromise.name), score: best.compromise.score?.toFixed(1) ?? "" })
      : null;
  const unscored = result.unscored.length
    ? t(locale, "{areas} isn't measured for any phone yet, so it's left out of every phone's fit.", { areas: list(locale, result.unscored.map((id) => t(locale, GROUPS[id].name))) })
    : null;
  const standing = catalogue.length ? classStanding(best.phone, catalogue) : null;
  const atItsPrice = standing
    ? t(locale, "Among phones at its price: {score}/10, rank {rank} of {of}", { score: standing.score.toFixed(1), rank: standing.rank, of: standing.of })
    : null;
  return { label, notes, reasons: reasonsFor(best.phone, selection, triggers, locale), tradeOff, unscored, atItsPrice };
}

export interface Reason {
  id: PriorityId;
  name: string;
  weight: number;
  /** What the visitor wrote that made this matter, if anything. */
  trigger?: string;
  /** Short verdict: "9.0/10", "9.1/10 · based on 2 of 3 factors", "provisional 5.5", "not measured yet". */
  scoreText: string;
  /** Plain-language evidence line. */
  detail: string;
  tone: "good" | "ok" | "weak" | "unknown";
  /** The score rests on fewer than 3 evidenced factors: shown, labelled, never the line a phone is praised for. */
  thin: boolean;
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
          thin: false,
        };
      const counted = g.factors.filter((f) => f.counted).sort((a, b) => b.weight - a.weight);
      // Lead with the heaviest evidenced factor (usually the independent test), then the next one.
      const facts = counted.slice(0, 2).map((f) => `${t(locale, f.definition.name)}: ${f.entry!.value}`);
      // What the ranking counts (lib/scoring.ts rankScore): the shown score pulled towards the typical phone by how little
      // evidence stands behind it. Said in the same words the matcher uses, so the card never contradicts the fit.
      const inFit = rankScore(g);
      if (g.provisional)
        return {
          id, name, weight, trigger: triggers[id],
          scoreText: t(locale, "provisional {score}", { score: g.score.toFixed(1) }),
          detail: t(locale, "Only {c}% of the evidence is in, so the fit counts it as {counted}, pulled towards the typical phone. What's known — {facts}.", {
            c: g.coverage,
            counted: inFit.toFixed(1),
            facts: facts.join(" · "),
          }),
          tone: "unknown" as const,
          thin: g.thin,
        };
      const score = g.confident as number;
      const basis = basisNote(locale, g);
      const shrunk = Math.abs(inFit - score) >= 0.05;
      return {
        id, name, weight, trigger: triggers[id],
        scoreText: basis ? `${score.toFixed(1)}/10 · ${basis}` : `${score.toFixed(1)}/10`,
        detail:
          facts.join(" · ") +
          "." +
          (shrunk ? " " + t(locale, "Counted as {counted} because it rests on {n} of {m} factors.", { counted: inFit.toFixed(1), n: g.evidenced, m: g.factorCount }) : ""),
        tone: score >= 7.5 ? ("good" as const) : score >= 5.5 ? ("ok" as const) : ("weak" as const),
        thin: g.thin,
      };
    });
}
