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
//
// Prices. A budget is checked against, in order: an official-store price in the budget's own currency
// (cheapest configuration in stock), the US launch price, then any official-store price converted to
// dollars with the dated rate in data/fx.ts. "Cheapest decent phone" is not a weight: it orders the
// phones above a quality floor by that price; "cheap" keeps the cheapest third of the priced phones.

import { t, type Locale } from "./i18n.ts";
import { availabilityOf } from "./availability.ts";
import { MARKETS, PRICES_FRESH, money, officialListing, rateFor, type LocalCurrency, type LocalPrice, type Market } from "./prices.ts";
import { GROUPS } from "./rubrics.ts";
import { MIN_COVERAGE, ensureMarket, rankScore, scoreFactor, scorePhone } from "./scoring.ts";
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
  /** The phone's dollar price and where it comes from (US launch price, else a converted official-store price). null when Basis has none. */
  price: PriceBasis | null;
  /** With a budget: the price the budget was actually checked against for this phone. null without a budget. */
  budget: BudgetCheck | null;
  /** The rounded fit equals a neighbour's, so the order between them rests on the tie-break (evidence, then price, then name). */
  tied: boolean;
  fit: number;
  /** Share of selected weight that had scored data for this phone. */
  dataCoverage: number;
  lines: PriorityLine[];
  formula: string;
  compromise: PriorityLine | null;
  /** Every selected priority has a confident score for this phone. */
  complete: boolean;
  /** Part of this fit rests on a provisional score (under MIN_COVERAGE evidence): it may be listed, never named the best match. */
  leansOnProvisional: boolean;
  /**
   * The most important areas asked for in which this phone is under NEAR_BEST of the best phone allowed. Such a phone may
   * be listed, never named the best match: a great battery must not hide a poor camera from someone who asked for both.
   */
  weakIn: PriorityLine[];
  /** The fit before rounding, used only to order phones whose rounded % is equal. */
  exactFit: number;
}

/** The best match must reach this share of the best counted score among the allowed phones, in every most important area. */
export const NEAR_BEST = 0.6;

export interface MatchFilters {
  /** Upper limit in dollars: the US launch price, or for a phone without one its official-store price converted at the dated rate. */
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
  /**
   * "waterproof": only phones whose maker rates them IP67 or better (dust-tight and survive a dunk), read from an evidenced
   * ip-rating factor. A phone whose rating is not on file is left out, and the reason says "not on file", not "not rated".
   */
  waterproof?: boolean;
  /** "cheap": only the cheapest third of the phones Basis can price. */
  cheap?: boolean;
  /** "cheapest decent phone": ordered by price among phones not in the weakest quarter overall; the fit is shown but does not order. */
  cheapest?: boolean;
}

/** First number in a listed size/weight string, e.g. "6.78-inch LTPO" → 6.78, "211 g (…)" → 211. */
export const firstNumber = (s: string) => {
  const m = s.match(/\d+(?:\.\d+)?/);
  return m ? Number(m[0]) : null;
};

export interface FilteredOut {
  phone: PhoneData;
  reason: string;
  /** Which rule left it out (the reason is the sentence shown). */
  kind: "brand" | "official-listing" | "official-sale" | "over-budget" | "no-price" | "not-cheap" | "not-decent" | "size" | "weight" | "water";
}

/**
 * What a budget was compared with for one phone: "local-store" is the official-store price in the budget's own
 * currency (pounds or riyals); "launch" the US launch price; "converted-launch" an official launch price from another
 * country (pricing.converted, e.g. RM1,999) converted to dollars; "official-store" an official-store price in another
 * currency converted to dollars at the dated rate.
 */
export interface BudgetCheck {
  against: "local-store" | "launch" | "converted-launch" | "official-store";
  /** For "converted-launch": the official launch price as announced; for "official-store": the store's own figure. */
  original?: { amount: number; currency: string; taxRate?: number };
  /** The price compared, in `currency`: the store's own figure for "local-store", dollars otherwise. */
  price: number;
  currency: "USD" | "EGP" | "SAR";
  /** The same price in dollars. */
  usd: number;
  store?: string;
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

/** Where Basis's price for a phone comes from. */
export interface PriceBasis {
  usd: number;
  source: "launch" | "official-store";
  /** For an official-store price: what the store lists, before conversion. */
  local?: { price: number; currency: LocalCurrency; store: string };
}

/** What the matcher reads besides the phones: tracked store prices and the dated exchange rates. Injected so tests can set both. */
export interface MatchContext {
  prices: LocalPrice[];
  perUSD: (currency: LocalCurrency) => number | null;
}
export const DEFAULT_CONTEXT: MatchContext = { prices: PRICES_FRESH, perUSD: (c) => rateFor(c)?.perUSD ?? null };

/** The cheapest configuration in stock at an official store in this currency (out-of-stock listings are not a price). */
function storePrice(phone: PhoneData, currency: LocalCurrency, ctx: MatchContext): LocalPrice | undefined {
  return ctx.prices.filter((p) => p.slug === phone.identity.slug && p.currency === currency && p.inStock && p.price > 0).sort((a, b) => a.price - b.price)[0];
}

/**
 * The dollar price a phone is judged by: its US launch price (a converted official launch price counts), otherwise the
 * cheapest in-stock official-store price converted with the dated rate. null when Basis has neither.
 */
export function priceBasis(phone: PhoneData, ctx: MatchContext = DEFAULT_CONTEXT): PriceBasis | null {
  const launch = phone.pricing.launchPriceUSD;
  if (launch !== null) return { usd: launch, source: "launch" };
  let best: PriceBasis | null = null;
  for (const currency of ["EGP", "SAR"] as const) {
    const lp = storePrice(phone, currency, ctx);
    const rate = ctx.perUSD(currency);
    if (!lp || !rate) continue;
    const usd = lp.price / rate;
    if (!best || usd < best.usd) best = { usd, source: "official-store", local: { price: lp.price, currency, store: lp.store } };
  }
  return best;
}

const quantile = (xs: number[], q: number) => {
  const s = [...xs].sort((a, b) => a - b);
  if (!s.length) return null;
  const i = (s.length - 1) * q;
  const lo = Math.floor(i);
  return s[lo] + (s[Math.min(s.length - 1, lo + 1)] - s[lo]) * (i - lo);
};

/** "Cheap" means the cheapest third of the phones Basis can price (checked against the whole catalogue, not the filtered list). */
export const CHEAP_QUANTILE = 1 / 3;
/** "Decent" means not in the weakest quarter of the phones that have an overall score. */
export const DECENT_QUANTILE = 1 / 4;

export function cheapCeilingUSD(phones: PhoneData[], ctx: MatchContext = DEFAULT_CONTEXT): number | null {
  return quantile(phones.map((p) => priceBasis(p, ctx)?.usd).filter((x): x is number => x !== undefined), CHEAP_QUANTILE);
}
export function decentFloor(phones: PhoneData[]): number | null {
  return quantile(phones.map((p) => scorePhone(p).overall).filter((x): x is number => x !== null), DECENT_QUANTILE);
}

export function applyFilters(phones: PhoneData[], filters: MatchFilters = {}, locale: Locale = "en", ctx: MatchContext = DEFAULT_CONTEXT) {
  const kept: PhoneData[] = [];
  const filteredOut: FilteredOut[] = [];
  const ceiling = filters.cheap ? cheapCeilingUSD(phones, ctx) : null;
  const floor = filters.cheapest ? decentFloor(phones) : null;
  const usd = (n: number) => Math.round(n).toLocaleString("en-US");
  for (const phone of phones) {
    const brand = phone.identity.brand.toLowerCase();
    const basis = priceBasis(phone, ctx);
    const budgetLocal = filters.budgetLocal ? storePrice(phone, filters.budgetLocal.currency, ctx) : undefined;
    const needsPrice = filters.maxPriceUSD != null || filters.cheap || filters.cheapest;
    if (filters.brands?.length && !filters.brands.includes(brand))
      filteredOut.push({ phone, kind: "brand", reason: t(locale, "not {brands}", { brands: filters.brands.map(cap).join(t(locale, " or ")) }) });
    else if (filters.excludeBrands?.includes(brand)) filteredOut.push({ phone, kind: "brand", reason: t(locale, "you excluded {brand}", { brand: phone.identity.brand }) });
    else if (filters.officialIn && !officialListing(phone.identity.slug, filters.officialIn))
      filteredOut.push({ phone, kind: "official-listing", reason: t(locale, "no official listing found in {country}", { country: t(locale, MARKETS[filters.officialIn].name) }) });
    else if (filters.officialSaleIn && availabilityOf(phone.identity.slug, filters.officialSaleIn).status !== "official") {
      const country = t(locale, MARKETS[filters.officialSaleIn].name);
      const status = availabilityOf(phone.identity.slug, filters.officialSaleIn).status;
      filteredOut.push({
        phone,
        kind: "official-sale",
        reason: status === "not-sold" ? t(locale, "not officially sold in {country}", { country }) : t(locale, "official sale in {country} not confirmed", { country }),
      });
    } else {
      // Price first (a budget in pounds or riyals is checked against the real store price in that currency, otherwise
      // the dollar price), then the cheap and cheapest rules for EVERY surviving phone, then size and weight.
      const own = filters.budgetLocal && budgetLocal ? budgetLocal : null;
      let reason: string | null = null;
      let kind: FilteredOut["kind"] = "over-budget";
      if (own && filters.budgetLocal) {
        if (own.price > filters.budgetLocal.amount)
          reason = t(locale, "{price} at {store}, over your {budget}", {
            price: money(own.price, own.currency, locale),
            store: t(locale, own.store),
            budget: money(filters.budgetLocal.amount, filters.budgetLocal.currency, locale),
          });
      } else if (needsPrice && basis === null) {
        reason = t(locale, "no US launch price or official-store price to check against your budget — compare local prices yourself");
        kind = "no-price";
      } else if (filters.maxPriceUSD != null && basis!.usd > filters.maxPriceUSD) {
        // A budget typed in pounds or riyals is answered in pounds or riyals: the converted launch price beside the budget as typed.
        const rate = filters.budgetLocal ? ctx.perUSD(filters.budgetLocal.currency) : null;
        const conv = basis!.source === "launch" ? phone.pricing.converted : undefined;
        const launch = conv ? launchPriceText(conv.amount, conv.currency, conv.tax?.rate, locale) : "";
        reason =
          conv && filters.budgetLocal && rate
            ? t(locale, "official launch price {launch} in another country, about {local}, over your {budget}", {
                launch,
                local: money(basis!.usd * rate, filters.budgetLocal.currency, locale),
                budget: money(filters.budgetLocal.amount, filters.budgetLocal.currency, locale),
              })
            : conv
              ? t(locale, "official launch price {launch} in another country, about ${price}, over your ${budget}", { launch, price: usd(basis!.usd), budget: usd(filters.maxPriceUSD) })
              : basis!.source === "launch" && filters.budgetLocal && rate
            ? t(locale, "US launch price ${price} (about {local}), over your {budget}", {
                price: usd(basis!.usd),
                local: money(basis!.usd * rate, filters.budgetLocal.currency, locale),
                budget: money(filters.budgetLocal.amount, filters.budgetLocal.currency, locale),
              })
            : basis!.source === "launch"
              ? t(locale, "launched at ${price}, over your ${budget}", { price: usd(basis!.usd), budget: usd(filters.maxPriceUSD) })
              : t(locale, "about ${price} at its official store, over your ${budget}", { price: usd(basis!.usd), budget: usd(filters.maxPriceUSD) });
      }
      if (!reason && ceiling !== null) {
        if (basis === null) {
          reason = t(locale, "no US launch price or official-store price to check against your budget — compare local prices yourself");
          kind = "no-price";
        } else if (basis.usd > ceiling) {
          reason = t(locale, "about ${price}, not among the cheapest third (up to ${ceiling})", { price: usd(basis.usd), ceiling: usd(ceiling) });
          kind = "not-cheap";
        }
      }
      if (!reason && floor !== null) {
        const overall = scorePhone(phone).overall;
        kind = "not-decent";
        if (overall === null) reason = t(locale, "no overall score yet, so Basis cannot call it decent");
        else if (overall < floor) reason = t(locale, "overall {score} is in the weakest quarter (below {floor}), so not decent", { score: overall.toFixed(1), floor: floor.toFixed(1) });
      }
      if (reason) filteredOut.push({ phone, reason, kind });
      else if (passesOther(phone, filters, filteredOut, locale)) kept.push(phone);
    }
  }
  return { kept, filteredOut, ceiling, floor };
}

/** IP67, IP68, and IP68 with IP69: dust-tight and rated to survive immersion (lib/rubrics.ts ip-rating levels). */
const WATERPROOF = new Set(["ip67", "ip68", "ip69"]);

/** Size, weight and water-resistance limits. Records the reason and returns false when the phone is filtered out. */
function passesOther(phone: PhoneData, filters: MatchFilters, filteredOut: FilteredOut[], locale: Locale) {
  const size = firstNumber(phone.identity.displaySize);
  const weight = firstNumber(phone.identity.weight);
  if (filters.maxDisplayIn != null && (size ?? 0) > filters.maxDisplayIn)
    filteredOut.push({ phone, kind: "size", reason: t(locale, "{size}″ screen is bigger than you want", { size: String(size) }) });
  else if (filters.minDisplayIn != null && (size ?? 99) < filters.minDisplayIn)
    filteredOut.push({ phone, kind: "size", reason: t(locale, "{size}″ screen is smaller than you want", { size: String(size) }) });
  else if (filters.maxWeightG != null && (weight ?? 0) > filters.maxWeightG)
    filteredOut.push({ phone, kind: "weight", reason: t(locale, "{weight} g is heavier than you want", { weight: String(weight) }) });
  else if (filters.waterproof && !WATERPROOF.has(String(scoreFactor(phone, "ip-rating", 1).counted ? phone.factors["ip-rating"]?.measure : ""))) {
    const ip = scoreFactor(phone, "ip-rating", 1);
    filteredOut.push({
      phone,
      kind: "water",
      reason: ip.counted ? t(locale, "rated {rating}, below IP67", { rating: ip.entry!.value }) : t(locale, "IP rating not on file yet, so water resistance is not confirmed"),
    });
  }
  else return true;
  return false;
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** An official launch price as announced, e.g. "1,999 MYR"; a price whose tax was taken out before converting says so. */
export const launchPriceText = (amount: number, currency: string, taxRate: number | undefined, locale: Locale) => {
  const price = `${amount.toLocaleString("en-US")} ${currency}`;
  return taxRate ? t(locale, "{price} (compared without its {rate}% tax)", { price, rate: taxRate }) : price;
};

/** The price a budget is checked against for this phone: the same order applyFilters uses. null without a budget or a price. */
export function budgetCheck(phone: PhoneData, filters: MatchFilters, ctx: MatchContext = DEFAULT_CONTEXT): BudgetCheck | null {
  if (filters.maxPriceUSD == null) return null;
  const local = filters.budgetLocal ? storePrice(phone, filters.budgetLocal.currency, ctx) : undefined;
  if (local) {
    const rate = ctx.perUSD(local.currency);
    return { against: "local-store", price: local.price, currency: local.currency, usd: rate ? local.price / rate : Number.NaN, store: local.store };
  }
  const basis = priceBasis(phone, ctx);
  if (!basis) return null;
  if (basis.source === "official-store" && basis.local)
    return { against: "official-store", price: basis.usd, currency: "USD", usd: basis.usd, store: basis.local.store, original: { amount: basis.local.price, currency: basis.local.currency } };
  const conv = phone.pricing.converted;
  if (conv) return { against: "converted-launch", price: basis.usd, currency: "USD", usd: basis.usd, original: { amount: conv.amount, currency: conv.currency, taxRate: conv.tax?.rate } };
  return { against: "launch", price: basis.usd, currency: "USD", usd: basis.usd };
}

export function matchPhones(allPhones: PhoneData[], selection: Selection, filters: MatchFilters = {}, locale: Locale = "en", ctx: MatchContext = DEFAULT_CONTEXT) {
  ensureMarket(allPhones);
  const { kept: phones, filteredOut, ceiling, floor } = applyFilters(allPhones, filters, locale, ctx);
  const chosen = (Object.entries(selection) as [PriorityId, number][]).filter(([, w]) => w > 0);
  // Priorities no phone (in the current filter) can be scored on yet.
  const unscored = chosen.map(([id]) => id).filter((id) => phones.length > 0 && phones.every((p) => scorePhone(p).groups[id].score === null));
  // Every priority asked for is one nobody has evidence for: there is nothing to rank, and the answer says so
  // instead of listing every phone at 0%.
  const noEvidence = chosen.length > 0 && unscored.length === chosen.length;
  const results: MatchResult[] = phones.map((phone) => {
    const s = scorePhone(phone);
    const lines: PriorityLine[] = chosen.map(([id, weight]) => {
      const g = s.groups[id];
      const counted = rankScore(g);
      return { id, name: t(locale, GROUPS[id].name), weight, score: g.confident, counted, coverage: g.coverage, thin: g.thin, reason: reasonFor(g, counted, locale) };
    });
    const scored = lines.filter((l) => l.score !== null);
    // Priorities that no phone can be scored on are left out for everyone.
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
    return {
      phone,
      price: priceBasis(phone, ctx),
      budget: budgetCheck(phone, filters, ctx),
      tied: false,
      fit,
      exactFit,
      dataCoverage: wAll ? Math.round((100 * wScored) / wAll) : 0,
      lines,
      formula,
      compromise,
      complete,
      leansOnProvisional: lines.some((l) => l.score === null && l.counted > 0 && !unscored.includes(l.id)),
      weakIn: [],
    };
  });
  // Most important = the highest weight the visitor gave. The yardstick is what the fit counts, not a place in a list,
  // so adding phones to the catalogue changes nothing unless one of them is the new best.
  const highest = Math.max(0, ...chosen.map(([, w]) => w));
  for (const [id] of chosen.filter(([id, w]) => w === highest && !unscored.includes(id))) {
    const line = (r: MatchResult) => r.lines.find((l) => l.id === id)!;
    const best = Math.max(...results.map((r) => line(r).counted));
    for (const r of results) if (line(r).counted < NEAR_BEST * best) r.weakIn.push(line(r));
  }
  // Equal rounded % are common (two phones at 95%): order by the unrounded fit, then evidence, then the lower price
  // (when both are known), then name, so the order never depends on the order of the data files.
  const byFit = (a: MatchResult, b: MatchResult) =>
    b.exactFit - a.exactFit ||
    b.dataCoverage - a.dataCoverage ||
    ((a.price?.usd ?? Infinity) - (b.price?.usd ?? Infinity) || 0) ||
    a.phone.identity.slug.localeCompare(b.phone.identity.slug);
  // "Cheapest decent phone": the price orders, the fit breaks ties. Everything here is already above the quality floor.
  const byPrice = (a: MatchResult, b: MatchResult) => (a.price as PriceBasis).usd - (b.price as PriceBasis).usd || byFit(a, b);
  const ranked = results.sort(filters.cheapest ? byPrice : byFit);
  ranked.forEach((r, i) => {
    r.tied = (i > 0 && ranked[i - 1].fit === r.fit) || (i < ranked.length - 1 && ranked[i + 1].fit === r.fit);
  });
  // The best match is never decided by a provisional score (CLAUDE.md: provisional scores never rank). The list keeps
  // its fit order; #1 is the first phone whose fit rests on no provisional area and that is not weak in a most important
  // one (weakIn), and the phones ranked above it are returned as heldBack so the answer can say why. When no phone passes
  // both, the first without a provisional area is named; with nothing but provisional phones, the first one (labelled).
  // "Cheapest decent" orders by price, so no score decides its #1.
  const solid = ranked.findIndex((r) => !r.leansOnProvisional);
  const strong = ranked.findIndex((r) => !r.leansOnProvisional && !r.weakIn.length);
  const firstSolid = filters.cheapest ? 0 : Math.max(0, strong >= 0 ? strong : solid);
  const top = (ranked[firstSolid] as MatchResult | undefined) ?? null;
  const heldBack = ranked.slice(0, firstSolid);
  return { ranked, top, heldBack, unscored, noEvidence, filteredOut, cheapCeilingUSD: ceiling, decentFloor: floor };
}
