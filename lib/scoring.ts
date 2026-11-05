// Scores are computed here and nowhere else.
//
//   factor rating  r_i = rubric(measure_i), clamped to 0–10
//   group score       = Σ(w_i × r_i) / Σ(w_i)      over evidenced factors only
//   evidence coverage = Σ(w_i evidenced) / Σ(w_i all) × 100
//
// A group whose coverage is below MIN_COVERAGE is "provisional": its number is
// still shown (with that label), but it is never used to rank phones, call a
// comparison winner, pick a phone's top use cases or build the overall score.
// Without this rule a phone with less evidence could outscore a phone with
// more evidence, because pending factors are dropped rather than guessed.
//
// A factor counts as evidenced when its evidence type is not "Data pending",
// it has a measure, and its source is verified. "Confirmed absent" is evidence too: for a yes/no
// feature (the rubric's `absent` measure), an official full spec sheet that lists the category and
// not the feature scores the rubric's own "none" level and counts towards coverage. It is refused
// for any other factor, or any other measure. Everything else is excluded
// from the score and lowers coverage instead of being guessed.
//
// Scale: every headline number on every surface (phone page, cards, library, Compare, Best, Find
// my phone, the advisor, the home tour) is on the whole-market scale, so one phone has one number.
// scorePhone(p, "class") exists only to feed `classStanding`, the clearly labelled secondary read
// on a phone page ("among phones at its price"): it rates the phone against its own price class
// (see classOf), where numeric factors use the rubric's classBest as the 10/10 mark.

import { FACTORS, GROUPS } from "./rubrics.ts";
import type { FactorDefinition } from "./rubrics.ts";
import type { CategoryId, ClassId, FactorEntry, FactorKey, PhoneData, PriorityId, Source } from "./types.ts";
import { CATEGORY_IDS } from "./types.ts";

export interface ScoredFactor {
  key: FactorKey;
  definition: FactorDefinition;
  weight: number;
  entry: FactorEntry | null;
  source: Source | null;
  rating: number | null;
  counted: boolean;
  /** Why the factor is excluded, when it is. */
  exclusion: string | null;
  /** Set when the phone is rated against its price class and that moves this factor's 10/10 mark. */
  classNote: string | null;
}

export interface GroupScore {
  id: PriorityId;
  name: string;
  score: number | null;
  coverage: number;
  /** True when a score exists but coverage is below MIN_COVERAGE. */
  provisional: boolean;
  /** The score when it is solid enough to rank and compare on; otherwise null. */
  confident: number | null;
  factors: ScoredFactor[];
  /** Human-readable formula with the actual numbers. */
  formula: string;
  /** One-sentence explanation for hover/tap. */
  explanation: string;
}

/** Minimum evidence coverage (%) before a group score is used for rankings and verdicts. */
export const MIN_COVERAGE = 60;

const round1 = (n: number) => Math.round(n * 10) / 10;
const clamp = (n: number) => Math.min(10, Math.max(0, n));

/** The value that rates 10/10 for this factor on the given scale (null = full market). */
export function bestFor(def: FactorDefinition, cls: ClassId | null = null): number | null {
  const r = def.rubric;
  return r.kind === "numeric" ? ((cls && r.classBest?.[cls]) ?? r.best) : null;
}

export function rateFactor(def: FactorDefinition, measure: number | string | null, cls: ClassId | null = null): number | null {
  if (measure === null) return null;
  const r = def.rubric;
  if (r.kind === "numeric") {
    if (typeof measure !== "number" || !Number.isFinite(measure)) return null;
    const best = bestFor(def, cls) as number;
    return round1(clamp((10 * (measure - r.worst)) / (best - r.worst)));
  }
  if (typeof measure !== "string") return null;
  const level = r.levels[measure];
  return level ? level.rating : null;
}

export function findSource(phone: PhoneData, id: string | null): Source | null {
  if (!id) return null;
  return phone.sources.find((s) => s.id === id) ?? null;
}

export function scoreFactor(phone: PhoneData, key: FactorKey, weight: number, cls: ClassId | null = null): ScoredFactor {
  const definition = FACTORS[key];
  const entry = phone.factors[key] ?? null;
  const source = entry ? findSource(phone, entry.sourceId) : null;
  let exclusion: string | null = null;
  let rating: number | null = null;
  if (!entry) exclusion = "No entry for this phone.";
  else if (entry.evidence === "Data pending") exclusion = "Data pending.";
  else if (entry.evidence === "Confirmed absent" && (definition.absent === undefined || entry.measure !== definition.absent))
    exclusion = "Absence can only be confirmed for a yes/no feature.";
  else if (!source) exclusion = "No source attached.";
  else if (source.status !== "verified") exclusion = "Source could not be verified.";
  else {
    rating = rateFactor(definition, entry.measure, cls);
    if (rating === null) exclusion = "Value could not be rated by the rubric.";
  }
  const best = bestFor(definition, cls);
  const classNote =
    cls && best !== null && definition.rubric.kind === "numeric" && best !== definition.rubric.best
      ? `Against phones at a similar price, ${best.toLocaleString("en-US")} rates 10 instead.`
      : null;
  return { key, definition, weight, entry, source, rating, counted: exclusion === null, exclusion, classNote };
}

export function scoreGroup(phone: PhoneData, id: PriorityId, cls: ClassId | null = null): GroupScore {
  const group = GROUPS[id];
  const factors = group.factors.map((f) => scoreFactor(phone, f.key, f.weight, cls));
  for (const f of factors) {
    const cap = f.definition.cappedBy ? factors.find((o) => o.key === f.definition.cappedBy) : undefined;
    if (f.counted && cap?.counted && (f.rating as number) > (cap.rating as number)) f.rating = cap.rating;
  }
  const counted = factors.filter((f) => f.counted);
  const totalWeight = factors.reduce((s, f) => s + f.weight, 0);
  const countedWeight = counted.reduce((s, f) => s + f.weight, 0);
  const coverage = totalWeight ? Math.round((100 * countedWeight) / totalWeight) : 0;
  const score = countedWeight ? round1(counted.reduce((s, f) => s + f.weight * (f.rating as number), 0) / countedWeight) : null;

  const formula = counted.length
    ? `(${counted.map((f) => `${f.weight} × ${(f.rating as number).toFixed(1)}`).join(" + ")}) ÷ ${countedWeight} = ${(score as number).toFixed(1)}`
    : "No evidenced factors yet, so no score.";

  const pending = factors.filter((f) => !f.counted);
  const provisional = score !== null && coverage < MIN_COVERAGE;
  let explanation =
    score === null
      ? `${group.name} is not scored yet: none of its factors has verified evidence.`
      : `${score.toFixed(1)}/10 is the weighted average of ${counted.length} evidenced factor${counted.length === 1 ? "" : "s"}${
          pending.length ? `; ${pending.length} pending factor${pending.length === 1 ? " is" : "s are"} excluded, so coverage is ${coverage}%` : ", with full evidence coverage"
        }.`;
  if (provisional)
    explanation += ` That is below Basis's ${MIN_COVERAGE}% threshold, so this score is provisional: it is shown, but not used for rankings, comparisons or the overall score.`;

  return { id, name: group.name, score, coverage, provisional, confident: provisional ? null : score, factors, formula, explanation };
}

/** Upper price bound (USD, exclusive) of each class but the last. */
export const CLASS_PRICE_LIMITS: [ClassId, number][] = [["budget", 400], ["mid", 800], ["lower-flagship", 1100]];
/** For phones without an official price: Geekbench 6 multi-core lower bound of each class above budget. */
export const CLASS_CPU_FLOORS: [ClassId, number][] = [["flagship", 10000], ["lower-flagship", 6000], ["mid", 3000]];

/**
 * A phone's price class: by launch price when there is one (converted prices included), otherwise by its
 * measured Geekbench 6 multi-core score, which places it next to priced phones with similar chips.
 * null when neither is known; such a phone is scored on the full-market scale everywhere.
 */
export function classOf(phone: PhoneData): ClassId | null {
  const price = phone.pricing.launchPriceUSD;
  if (price !== null) return CLASS_PRICE_LIMITS.find(([, limit]) => price < limit)?.[0] ?? "flagship";
  const cpu = scoreFactor(phone, "cpu-benchmark", 1);
  if (!cpu.counted || typeof cpu.entry?.measure !== "number") return null;
  const gb = cpu.entry.measure;
  return CLASS_CPU_FLOORS.find(([, floor]) => gb >= floor)?.[0] ?? "budget";
}

export type Scale = "market" | "class";

export function scorePhone(phone: PhoneData, scale: Scale = "market") {
  const cls = scale === "class" ? classOf(phone) : null;
  const groups = Object.fromEntries(
    (Object.keys(GROUPS) as PriorityId[]).map((id) => [id, scoreGroup(phone, id, cls)]),
  ) as Record<PriorityId, GroupScore>;
  const cats = CATEGORY_IDS.map((id) => groups[id]);
  const ready = cats.filter((g) => g.confident !== null);
  // The overall score is only given when every use case has enough evidence.
  // Averaging only the areas we happen to have would reward missing data.
  const overall = ready.length === cats.length ? round1(ready.reduce((s, g) => s + (g.confident as number), 0) / ready.length) : null;
  const coverage = Math.round(cats.reduce((s, g) => s + g.coverage, 0) / cats.length);
  const topUseCases = [...ready]
    .sort((a, b) => (b.confident as number) - (a.confident as number) || b.coverage - a.coverage)
    .slice(0, 3)
    .map((g) => g.id as CategoryId);
  return { groups, overall, coverage, topUseCases, areasReady: ready.length, areasTotal: cats.length, inClass: cls !== null };
}

export type PhoneScore = ReturnType<typeof scorePhone>;

/**
 * The secondary, clearly labelled read on a phone page: how the phone does among phones at its price.
 * `score` is its overall on the class scale (each factor's 10/10 mark is what the best phones in that
 * class reach); `rank` counts the class peers with a better class score, plus one (ties share a rank),
 * out of `of` peers that have one. null when the phone has no class or no overall score. This never
 * replaces the headline overall, which is always the whole-market number.
 */
export function classStanding(phone: PhoneData, phones: PhoneData[]): { cls: ClassId; score: number; rank: number; of: number } | null {
  const cls = classOf(phone);
  if (cls === null) return null;
  const own = scorePhone(phone, "class").overall;
  if (own === null) return null;
  const peers: number[] = [];
  for (const p of phones) {
    if (classOf(p) !== cls) continue;
    const o = scorePhone(p, "class").overall;
    if (o !== null) peers.push(o);
  }
  return { cls, score: own, rank: peers.filter((o) => o > own).length + 1, of: peers.length };
}

export function assessmentLabel(score: number | null, ready?: { areasReady: number; areasTotal: number }): string {
  if (score === null)
    return ready ? `Overall pending: ${ready.areasReady} of ${ready.areasTotal} areas have enough evidence` : "Not yet scored";
  if (score >= 8) return "Excellent on evidence so far";
  if (score >= 6.5) return "Strong on evidence so far";
  if (score >= 5) return "Mixed on evidence so far";
  return "Limited on evidence so far";
}

// Value at local prices: the full-market overall score per fixed amount of a market's currency, at the
// phone's current official-store price. Pure: the caller passes the dated prices (lib/prices.ts decides
// which are fresh); this file reads no price data itself. The overall score leaves out the Value group,
// so the launch price is not counted twice.

/** A price read from an official store, in the shape lib/prices.ts keeps (structural, so this file stays self-contained). */
export interface LocalOffer {
  slug: string;
  price: number;
  currency: string;
  store: string;
  url: string;
  variant: string;
  inStock: boolean;
  checked: string;
}

/** Points are counted per this much of each currency: 10,000 EGP and 1,000 SAR are each a few hundred dollars. */
export const LOCAL_VALUE_UNIT: Record<string, number> = { EGP: 10_000, SAR: 1_000 };

export interface LocalValueRow {
  phone: PhoneData;
  /** Full-market overall score (every use case has solid evidence). */
  overall: number;
  /** The cheapest configuration in stock: the one the ranking uses. */
  offer: LocalOffer;
  /** overall ÷ (price ÷ unit), to two decimals. */
  points: number;
  unit: number;
}

/**
 * Ranks phones by overall score per `unit` of local currency at their cheapest in-stock official price.
 * Only phones with a solid full-market overall score rank; phones with a current price but no overall
 * score are returned separately (never ranked), and phones with only out-of-stock listings are left out.
 * Ties on points go to the higher overall score, then the lower price.
 */
export function localValueRanking(phones: PhoneData[], offers: LocalOffer[], unit: number) {
  const ranked: LocalValueRow[] = [];
  const unscored: { phone: PhoneData; offer: LocalOffer }[] = [];
  for (const phone of phones) {
    const offer = offers
      .filter((o) => o.slug === phone.identity.slug && o.inStock && o.price > 0)
      .sort((a, b) => a.price - b.price)[0];
    if (!offer) continue;
    const overall = scorePhone(phone, "market").overall;
    if (overall === null) unscored.push({ phone, offer });
    else ranked.push({ phone, overall, offer, unit, points: Math.round((100 * overall * unit) / offer.price) / 100 });
  }
  ranked.sort((a, b) => b.points - a.points || b.overall - a.overall || a.offer.price - b.offer.price);
  return { ranked, unscored };
}
