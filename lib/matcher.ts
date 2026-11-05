// Find my phone. Transparent, no hidden model:
//
//   weight: Most important = 3, Important = 2, Nice to have = 1
//   fit %  = Σ(weight × counted score) ÷ (10 × Σ weight)  × 100
//
// "Counted score" is the displayed score for a well-evidenced area, and a score pulled towards
// the market median for a thinly evidenced one (lib/scoring.ts rankScore: trust × score +
// (1 − trust) × median, where trust grows with evidence coverage up to 80% and with the number
// of evidenced factors up to 3). So a 35%-coverage area is neither thrown away as 0 nor given
// full credit next to a 70% one, and a phone can't win by missing the data for the area it would
// lose on: an area with no score at all counts as 0, never a guess, and still counts in the
// denominator. The displayed scores are never changed; only the ranking uses the counted ones.

import { t, type Locale } from "./i18n.ts";
import { availabilityOf } from "./availability.ts";
import { MARKETS, localPrices, money, officialListing, type Market } from "./prices.ts";
import { GROUPS } from "./rubrics.ts";
import { MIN_COVERAGE, rankScore, scorePhone } from "./scoring.ts";
import type { GroupScore } from "./scoring.ts";
import type { PhoneData, PriorityId } from "./types.ts";

export const IMPORTANCE = [
  { value: 3, label: "Most important" },
  { value: 2, label: "Important" },
  { value: 1, label: "Nice to have" },
] as const;

export type Selection = Partial<Record<PriorityId, number>>;

export interface PriorityLine {
  id: PriorityId;
  name: string;
  weight: number;
  /** The displayed score when it is confident; null when the area has none or only a provisional one. */
  score: number | null;
  /** What the fit counts for this area: the score pulled towards the market median by how little evidence stands behind it (0 when there is no score). */
  counted: number;
  coverage: number;
  /** Fewer than 3 evidenced factors. */
  thin: boolean;
  reason: string;
}

export interface MatchResult {
  phone: PhoneData;
  fit: number;
  /** Share of selected weight that had scored data for this phone. */
  dataCoverage: number;
  lines: PriorityLine[];
  formula: string;
  compromise: PriorityLine | null;
  /** Every selected priority has a confident score for this phone. */
  complete: boolean;
  /** The fit before rounding, used only to order phones whose rounded % is equal. */
  exactFit: number;
}

export interface MatchFilters {
  /** Upper limit on US launch price. Phones without one are left out (with the reason) unless a local budget check applies. */
  maxPriceUSD?: number | null;
  /**
   * The budget as typed in pounds or riyals. Where Basis tracks a fresh official-store price in that market,
   * the budget is checked against that real local price instead of the converted US launch price.
   */
  budgetLocal?: { amount: number; currency: "EGP" | "SAR" };
  /** Only these brands (lower-case). Empty/undefined = any. */
  brands?: string[];
  /** Never these brands (lower-case). */
  excludeBrands?: string[];
  /** Screen size limits in inches, from the phone's listed display size. */
  minDisplayIn?: number;
  maxDisplayIn?: number;
  /** Weight limit in grams, from the phone's listed weight (first figure). */
  maxWeightG?: number;
  /** Only phones with an official brand-store page Basis tracks in this market (data/price-sources.ts). */
  officialIn?: Market;
  /**
   * Only phones Basis has confirmed as officially sold in this market (data/availability.ts). Phones whose
   * status is unknown are left out too, and the reason says "not confirmed", not "not sold".
   */
  officialSaleIn?: Market;
}

/** First number in a listed size/weight string, e.g. "6.78-inch LTPO" → 6.78, "211 g (…)" → 211. */
export const firstNumber = (s: string) => {
  const m = s.match(/\d+(?:\.\d+)?/);
  return m ? Number(m[0]) : null;
};

export interface FilteredOut {
  phone: PhoneData;
  reason: string;
}

function reasonFor(group: GroupScore, counted: number, locale: Locale): string {
  const lower = (s: string) => (locale === "en" ? s.toLowerCase() : s);
  if (group.score === null) return t(locale, "{name} has no scored evidence for this phone yet.", { name: t(locale, group.name) });
  if (group.provisional)
    return t(locale, "only {c}% of the evidence is in (Basis needs {min}%): the provisional {score} is pulled towards the typical phone and counted as {counted}.", {
      c: group.coverage,
      min: MIN_COVERAGE,
      score: group.score.toFixed(1),
      counted: counted.toFixed(1),
    });
  const best = group.factors
    .filter((f) => f.counted)
    .sort((a, b) => b.weight * (b.rating as number) - a.weight * (a.rating as number))[0];
  const pending = group.factors.filter((f) => !f.counted).map((f) => lower(t(locale, f.definition.name)));
  const led = t(locale, "{score}/10, led by {factor} ({value})", {
    score: group.score.toFixed(1),
    factor: lower(t(locale, best.definition.name)),
    value: best.entry?.value ?? "",
  });
  const shrunk = Math.abs(counted - group.score) >= 0.05;
  const tail = shrunk ? " " + t(locale, "Counted as {counted} because it rests on {n} of {m} factors.", { counted: counted.toFixed(1), n: group.evidenced, m: group.factorCount }) : "";
  return (pending.length ? t(locale, "{led}; {pending} still pending.", { led, pending: pending.join(locale === "ar" ? "، " : ", ") }) : `${led}.`) + tail;
}

export function applyFilters(phones: PhoneData[], filters: MatchFilters = {}, locale: Locale = "en") {
  const kept: PhoneData[] = [];
  const filteredOut: FilteredOut[] = [];
  for (const phone of phones) {
    const brand = phone.identity.brand.toLowerCase();
    const price = phone.pricing.launchPriceUSD;
    if (filters.brands?.length && !filters.brands.includes(brand)) filteredOut.push({ phone, reason: t(locale, "not {brands}", { brands: filters.brands.map(cap).join(t(locale, " or ")) }) });
    else if (filters.excludeBrands?.includes(brand)) filteredOut.push({ phone, reason: t(locale, "you excluded {brand}", { brand: phone.identity.brand }) });
    else if (filters.officialIn && !officialListing(phone.identity.slug, filters.officialIn))
      filteredOut.push({ phone, reason: t(locale, "no official listing found in {country}", { country: t(locale, MARKETS[filters.officialIn].name) }) });
    else if (filters.officialSaleIn && availabilityOf(phone.identity.slug, filters.officialSaleIn).status !== "official") {
      const country = t(locale, MARKETS[filters.officialSaleIn].name);
      const status = availabilityOf(phone.identity.slug, filters.officialSaleIn).status;
      filteredOut.push({
        phone,
        reason: status === "not-sold" ? t(locale, "not officially sold in {country}", { country }) : t(locale, "official sale in {country} not confirmed", { country }),
      });
    } else if (filters.budgetLocal && local(phone, filters.budgetLocal.currency)) {
      const lp = local(phone, filters.budgetLocal.currency)!;
      if (lp.price > filters.budgetLocal.amount)
        filteredOut.push({
          phone,
          reason: t(locale, "{price} at {store}, over your {budget}", {
            price: money(lp.price, lp.currency),
            store: t(locale, lp.store),
            budget: money(filters.budgetLocal.amount, filters.budgetLocal.currency),
          }),
        });
      else if (!passesOther(phone, filters, filteredOut, locale)) continue;
      else kept.push(phone);
    } else if (filters.maxPriceUSD != null && price === null)
      filteredOut.push({ phone, reason: t(locale, "no US launch price to check against your budget — compare local prices yourself") });
    else if (filters.maxPriceUSD != null && price !== null && price > filters.maxPriceUSD)
      filteredOut.push({
        phone,
        reason: t(locale, "launched at ${price}, over your ${budget}", { price: price.toLocaleString("en-US"), budget: filters.maxPriceUSD.toLocaleString("en-US") }),
      });
    else if (passesOther(phone, filters, filteredOut, locale)) kept.push(phone);
  }
  return { kept, filteredOut };
}

const local = (phone: PhoneData, currency: "EGP" | "SAR") => localPrices(phone.identity.slug, currency === "EGP" ? "EG" : "SA")[0];

/** Size and weight limits. Records the reason and returns false when the phone is filtered out. */
function passesOther(phone: PhoneData, filters: MatchFilters, filteredOut: FilteredOut[], locale: Locale) {
  const size = firstNumber(phone.identity.displaySize);
  const weight = firstNumber(phone.identity.weight);
  if (filters.maxDisplayIn != null && (size ?? 0) > filters.maxDisplayIn) filteredOut.push({ phone, reason: t(locale, "{size}″ screen is bigger than you want", { size: String(size) }) });
  else if (filters.minDisplayIn != null && (size ?? 99) < filters.minDisplayIn) filteredOut.push({ phone, reason: t(locale, "{size}″ screen is smaller than you want", { size: String(size) }) });
  else if (filters.maxWeightG != null && (weight ?? 0) > filters.maxWeightG) filteredOut.push({ phone, reason: t(locale, "{weight} g is heavier than you want", { weight: String(weight) }) });
  else return true;
  return false;
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function matchPhones(allPhones: PhoneData[], selection: Selection, filters: MatchFilters = {}, locale: Locale = "en") {
  const { kept: phones, filteredOut } = applyFilters(allPhones, filters, locale);
  const chosen = (Object.entries(selection) as [PriorityId, number][]).filter(([, w]) => w > 0);
  // Priorities no phone (in the current filter) can be scored on yet.
  const unscored = chosen.map(([id]) => id).filter((id) => phones.every((p) => scorePhone(p).groups[id].score === null));
  const results: MatchResult[] = phones.map((phone) => {
    const s = scorePhone(phone);
    const lines: PriorityLine[] = chosen.map(([id, weight]) => {
      const g = s.groups[id];
      const counted = rankScore(g);
      return { id, name: t(locale, GROUPS[id].name), weight, score: g.confident, counted, coverage: g.coverage, thin: g.thin, reason: reasonFor(g, counted, locale) };
    });
    const scored = lines.filter((l) => l.score !== null);
    // Priorities that no phone can be scored on (e.g. AI today) are left out for everyone.
    // Anything this phone has no score for counts as 0: Basis can't vouch for it, so it can't help
    // the phone, but it doesn't knock it out of the running either. A thin or provisional score
    // counts as its shrunk value (rankScore).
    const counted = lines.filter((l) => !unscored.includes(l.id));
    const wCounted = counted.reduce((t, l) => t + l.weight, 0);
    const wScored = scored.reduce((t, l) => t + l.weight, 0);
    const wAll = lines.reduce((t, l) => t + l.weight, 0);
    const exactFit = wCounted ? (100 * counted.reduce((t, l) => t + l.weight * l.counted, 0)) / (10 * wCounted) : 0;
    const fit = Math.round(exactFit);
    const formula = counted.length
      ? `(${counted.map((l) => `${l.weight} × ${l.score === null && l.counted === 0 ? `0 [${t(locale, "not measured")}]` : l.counted.toFixed(1)}`).join(" + ")}) ÷ (10 × ${wCounted}) = ${fit}%`
      : t(locale, "No selected priority has scored data for any phone yet.");
    const compromise = [...scored].sort((a, b) => (a.score as number) - (b.score as number) || a.coverage - b.coverage)[0] ?? null;
    // Complete = confident on every selected priority that any phone can be scored on.
    const complete = chosen.length > 0 && lines.every((l) => l.score !== null || unscored.includes(l.id));
    return { phone, fit, exactFit, dataCoverage: wAll ? Math.round((100 * wScored) / wAll) : 0, lines, formula, compromise, complete };
  });
  // Equal rounded % are common (two phones at 95%): order by the unrounded fit, then evidence, then name, so the
  // order never depends on the order of the data files.
  const ranked = results.sort((a, b) => b.exactFit - a.exactFit || b.dataCoverage - a.dataCoverage || a.phone.identity.slug.localeCompare(b.phone.identity.slug));
  return { ranked, unscored, filteredOut };
}
