// Scores are computed here and nowhere else.
//
//   factor rating  r_i = rubric(measure_i), clamped to 0–10
//   group score       = Σ(w_i × r_i) / Σ(w_i)      over evidenced factors only
//   evidence coverage = Σ(w_i evidenced) / Σ(w_i all) × 100
//
// A group whose coverage is below MIN_COVERAGE is "provisional": its number is
// still shown (with that label), but it is never used to call a comparison winner,
// pick a phone's top use cases or build the overall score. Without this rule a phone
// with less evidence could outscore a phone with more evidence, because pending
// factors are dropped rather than guessed.
//
// A group resting on fewer than THIN_FACTORS evidenced factors is "thin": the score is
// shown with "based on N of M factors", counts in the overall, but can never decide
// anything by itself (a comparison winner, a top use case, a best pick, the #1 slot).
//
// Ranking (Find my phone, the Best pages) uses rankScore, never the displayed score: a
// group's score is pulled towards the market median by how little evidence stands behind
// it, so a 35%-evidence group neither counts as zero nor gets full credit. See trust().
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
  /** The weight used in the score: the base weight, or the stand-in weight when the factor it proxies is pending. */
  weight: number;
  /** The weight the rubric registry gives it. Coverage is always counted on this. */
  baseWeight: number;
  /** Adds to the group only when evidenced (see GroupFactor.optional). */
  optional: boolean;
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
  /** Factors with verified evidence behind the score, and the factors the score could rest on (optional ones count only when evidenced). */
  evidenced: number;
  factorCount: number;
  /** True when a score exists but coverage is below MIN_COVERAGE. */
  provisional: boolean;
  /** The score when coverage is at least MIN_COVERAGE; otherwise null. */
  confident: number | null;
  /** Fewer than THIN_FACTORS evidenced factors in a group of THIN_FACTORS or more. Shown with "based on N of M factors"; never decides alone. */
  thin: boolean;
  /** The score when it is confident AND not thin: the only kind that can win a comparison, a best pick or a top-use-case slot. */
  solid: number | null;
  factors: ScoredFactor[];
  /** Human-readable formula with the actual numbers. */
  formula: string;
  /** One-sentence explanation for hover/tap. */
  explanation: string;
  /** Value only: the numbers behind the score, so wording can be rebuilt in another language. */
  value?: ValueRead;
}

/** Minimum evidence coverage (%) before a group score is used for verdicts and the overall. */
export const MIN_COVERAGE = 60;
/** A group of this many factors or more is thin when fewer than this many are evidenced. */
export const THIN_FACTORS = 3;
/** Coverage (%) at which a group's score is trusted fully in rankings. */
export const RANK_FULL_TRUST = 80;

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
  if (r.kind === "relative") return null;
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
  else if (definition.rubric.kind === "relative") {
    // Rated against the whole catalogue by the group (see valueGroup), not by a formula of its own.
    if (typeof entry.measure !== "number" || !(entry.measure > 0)) exclusion = "Value could not be rated by the rubric.";
  } else {
    rating = rateFactor(definition, entry.measure, cls);
    if (rating === null) exclusion = "Value could not be rated by the rubric.";
  }
  const best = bestFor(definition, cls);
  const classNote =
    cls && best !== null && definition.rubric.kind === "numeric" && best !== definition.rubric.best
      ? `Against phones at a similar price, ${best.toLocaleString("en-US")} rates 10 instead.`
      : null;
  return { key, definition, weight, baseWeight: weight, optional: false, entry, source, rating, counted: exclusion === null, exclusion, classNote };
}

export function scoreGroup(phone: PhoneData, id: PriorityId, cls: ClassId | null = null, value: ValueMode = "market"): GroupScore {
  const group = GROUPS[id];
  const factors = group.factors.map((f) => ({ ...scoreFactor(phone, f.key, f.weight, cls), optional: f.optional === true }));
  if (id === "value") return valueGroup(phone, factors[0], value);
  for (const f of factors) {
    const cap = f.definition.cappedBy ? factors.find((o) => o.key === f.definition.cappedBy) : undefined;
    if (f.counted && cap?.counted && (f.rating as number) > (cap.rating as number)) f.rating = cap.rating;
  }
  // A proxy takes a bigger share while the measurement it stands in for is missing (battery capacity for endurance).
  group.factors.forEach((spec, i) => {
    if (spec.weightWithout && !factors.find((o) => o.key === spec.weightWithout!.key)?.counted) factors[i].weight = spec.weightWithout.weight;
  });
  const counted = factors.filter((f) => f.counted);
  // The score uses the effective weights; coverage uses the base weights, so a substitute never makes a score look better evidenced.
  // An optional factor is in the denominator only when it is evidenced: while pending it changes nothing.
  const inGroup = factors.filter((f) => !f.optional || f.counted);
  const totalWeight = inGroup.reduce((s, f) => s + f.baseWeight, 0);
  const countedBase = counted.reduce((s, f) => s + f.baseWeight, 0);
  const countedWeight = counted.reduce((s, f) => s + f.weight, 0);
  const coverage = totalWeight ? Math.round((100 * countedBase) / totalWeight) : 0;
  const score = countedWeight ? round1(counted.reduce((s, f) => s + f.weight * (f.rating as number), 0) / countedWeight) : null;

  const formula = counted.length
    ? `(${counted.map((f) => `${f.weight} × ${(f.rating as number).toFixed(1)}`).join(" + ")}) ÷ ${countedWeight} = ${(score as number).toFixed(1)}`
    : "No evidenced factors yet, so no score.";

  const pending = inGroup.filter((f) => !f.counted);
  const provisional = score !== null && coverage < MIN_COVERAGE;
  const thin = score !== null && inGroup.length >= THIN_FACTORS && counted.length < THIN_FACTORS;
  let explanation =
    score === null
      ? `${group.name} is not scored yet: none of its factors has verified evidence.`
      : `${score.toFixed(1)}/10 is the weighted average of ${counted.length} evidenced factor${counted.length === 1 ? "" : "s"}${
          pending.length ? `; ${pending.length} pending factor${pending.length === 1 ? " is" : "s are"} excluded, so coverage is ${coverage}%` : ", with full evidence coverage"
        }.`;
  if (provisional)
    explanation += ` That is below Basis's ${MIN_COVERAGE}% threshold, so this score is provisional: it is shown, but it cannot decide a comparison or count in the overall score, and rankings pull it towards the market median.`;
  if (thin) explanation += ` It is based on ${counted.length} of ${inGroup.length} factors, so it never decides a comparison or a best pick by itself.`;

  const confident = provisional ? null : score;
  return { id, name: group.name, score, coverage, evidenced: counted.length, factorCount: inGroup.length, provisional, confident, thin, solid: thin ? null : confident, factors, formula, explanation };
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

/**
 * "market": Value is judged against the catalogue registered with registerMarket (throws if none was).
 * "skip": Value is left uncomputed, for single synthetic phones (the changelog's re-scoring) and for the
 * overall score that Value itself is judged against.
 */
export type ValueMode = "market" | "skip";

export function scorePhone(phone: PhoneData, scale: Scale = "market", opts: { value?: ValueMode } = {}) {
  const cls = scale === "class" ? classOf(phone) : null;
  const groups = Object.fromEntries(
    (Object.keys(GROUPS) as PriorityId[]).map((id) => [id, scoreGroup(phone, id, cls, opts.value ?? "market")]),
  ) as Record<PriorityId, GroupScore>;
  const cats = CATEGORY_IDS.map((id) => groups[id]);
  const ready = cats.filter((g) => g.confident !== null);
  // The overall score is only given when every use case has enough evidence.
  // Averaging only the areas we happen to have would reward missing data.
  const overall = ready.length === cats.length ? round1(ready.reduce((s, g) => s + (g.confident as number), 0) / ready.length) : null;
  const coverage = Math.round(cats.reduce((s, g) => s + g.coverage, 0) / cats.length);
  // A thin score is in the overall, but it can never name a phone's best use cases by itself.
  const topUseCases = ready
    .filter((g) => !g.thin)
    .sort((a, b) => (b.confident as number) - (a.confident as number) || b.coverage - a.coverage)
    .slice(0, 3)
    .map((g) => g.id as CategoryId);
  const thinAreas = cats.filter((g) => g.thin).map((g) => g.id as CategoryId);
  return { groups, overall, coverage, topUseCases, thinAreas, areasReady: ready.length, areasTotal: cats.length, inClass: cls !== null };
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
  // Ties on the class scale are broken by the headline (market) score, the order the best-pick badge uses,
  // so "rank 1 among phones at its price" and the badge never disagree.
  const ownMarket = scorePhone(phone).overall ?? -1;
  const peers: { o: number; m: number }[] = [];
  for (const p of phones) {
    if (classOf(p) !== cls) continue;
    const o = scorePhone(p, "class").overall;
    if (o !== null) peers.push({ o, m: scorePhone(p).overall ?? -1 });
  }
  const ahead = peers.filter((x) => x.o > own || (x.o === own && x.m > ownMarket)).length;
  return { cls, score: own, rank: ahead + 1, of: peers.length };
}

export function assessmentLabel(score: number | null, ready?: { areasReady: number; areasTotal: number }): string {
  if (score === null)
    return ready ? `Overall pending: ${ready.areasReady} of ${ready.areasTotal} areas have enough evidence` : "Not yet scored";
  if (score >= 8) return "Excellent on evidence so far";
  if (score >= 6.5) return "Strong on evidence so far";
  if (score >= 5) return "Mixed on evidence so far";
  return "Limited on evidence so far";
}

// Value: how much more (or less) a phone delivers than its price typically buys. Price is not a quality,
// so it is not rated by itself: "cheap" is not "good value".
//
//   expected(price) = a + b · ln(price)         the overall score the catalogue's prices typically buy
//   Value           = 5 + 2 · (overall − expected(price)), clamped to 0–10      5 = fair
//
// (a, b) is an ordinary least-squares line through every phone that has a solid overall score and a
// price, with the slope held at zero or above so a dearer phone is never expected to score lower. It is
// refitted from the data at every build, so nothing in it is a hand-typed constant except the scale:
// VALUE_POINTS_PER_OVERALL_POINT. Each phone is judged against the line fitted WITHOUT itself
// (leave-one-out), so no phone helps set the standard it is measured by. A phone without a price, or
// without a solid overall score, has Value pending. Value never enters the overall (it is built from it).
//
// The line needs the whole catalogue, so the caller registers it once (data/phones/index.ts does, as does
// the advisor); asking for Value without a market throws instead of quietly returning "pending".

/** Value points per overall point above or below the price curve: ±2.5 overall points reach 0 or 10. */
export const VALUE_POINTS_PER_OVERALL_POINT = 2;
/** Fewest priced, solidly scored phones a price curve is fitted on. */
export const VALUE_MIN_PHONES = 8;

export interface PriceCurve {
  a: number;
  b: number;
}
export interface ValueModel {
  /** The curve through every point. */
  all: PriceCurve;
  /** For each phone in the fit, the curve fitted without it. */
  without: Map<string, PriceCurve>;
  /** Phones in the fit. */
  n: number;
  points: { slug: string; price: number; overall: number }[];
  /** Median confident score of each group across the catalogue (the target a thin score is pulled towards in rankings). */
  medians: Partial<Record<PriorityId, number>>;
}

const median = (xs: number[]) => {
  const s = [...xs].sort((a, b) => a - b);
  return s.length ? (s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2) : null;
};

/** Least squares of overall on ln(price); the slope is held at zero or above (a dearer phone never expected to be worse). */
export function fitPriceCurve(points: { price: number; overall: number }[]): PriceCurve | null {
  if (points.length < 3) return null;
  const xs = points.map((p) => Math.log(p.price));
  const ys = points.map((p) => p.overall);
  const mx = xs.reduce((s, x) => s + x, 0) / xs.length;
  const my = ys.reduce((s, y) => s + y, 0) / ys.length;
  const sxx = xs.reduce((s, x) => s + (x - mx) ** 2, 0);
  if (sxx === 0) return null;
  const sxy = xs.reduce((s, x, i) => s + (x - mx) * (ys[i] - my), 0);
  const b = Math.max(0, sxy / sxx);
  return { a: my - b * mx, b };
}

export const expectedOverall = (c: PriceCurve, priceUSD: number) => clamp(c.a + c.b * Math.log(priceUSD));

/** The Value rating (0–10, 5 = fair) of a phone with this overall score at this price on this curve. */
export const valueRating = (overall: number, expected: number) => round1(clamp(5 + VALUE_POINTS_PER_OVERALL_POINT * (overall - expected)));

export function buildValueModel(phones: PhoneData[]): ValueModel | null {
  const points: ValueModel["points"] = [];
  for (const p of phones) {
    const price = p.factors["launch-price-usd"]?.measure;
    const overall = scorePhone(p, "market", { value: "skip" }).overall;
    const f = scoreFactor(p, "launch-price-usd", 1);
    if (f.counted && typeof price === "number" && price > 0 && overall !== null) points.push({ slug: p.identity.slug, price, overall });
  }
  if (points.length < VALUE_MIN_PHONES) return null;
  const all = fitPriceCurve(points) as PriceCurve;
  const without = new Map<string, PriceCurve>();
  for (const pt of points) without.set(pt.slug, fitPriceCurve(points.filter((q) => q !== pt)) ?? all);
  const medians: ValueModel["medians"] = {};
  for (const id of Object.keys(GROUPS) as PriorityId[]) {
    if (id === "value") continue;
    const m = median(phones.map((p) => scoreGroup(p, id, null, "skip").confident).filter((x): x is number => x !== null));
    if (m !== null) medians[id] = m;
  }
  return { all, without, n: points.length, points, medians };
}

let MARKET: ValueModel | null = null;
/** Registers the catalogue Value is judged against. Call once with every published phone. */
export function registerMarket(phones: PhoneData[]): ValueModel | null {
  MARKET = buildValueModel(phones);
  return MARKET;
}
/**
 * For code that receives the whole catalogue from somewhere other than data/phones/index.ts (the browser tools load it
 * from /data/matcher.json): registers it once, if no catalogue is registered yet. Never replaces a registered one.
 */
export function ensureMarket(phones: PhoneData[]): void {
  if (!MARKET) registerMarket(phones);
}
export function valueModel(): ValueModel {
  if (!MARKET) throw new Error("Value needs the catalogue: call registerMarket(phones) before scoring (data/phones/index.ts does this).");
  return MARKET;
}

/**
 * How far a group's score is trusted in a ranking, 0 to 1: the least of two things. Evidence weight: full trust at
 * RANK_FULL_TRUST% coverage, in proportion below it. Evidence count: full trust at THIN_FACTORS evidenced factors
 * (in groups of that many or more), in proportion below it. No score at all = 0. At 80% coverage with 3 or more
 * factors the trust is 1 and the ranking uses the displayed score unchanged.
 */
export function trust(g: GroupScore): number {
  if (g.score === null) return 0;
  const byCoverage = Math.min(1, g.coverage / RANK_FULL_TRUST);
  const byCount = g.factorCount >= THIN_FACTORS ? Math.min(1, g.evidenced / THIN_FACTORS) : 1;
  return Math.min(byCoverage, byCount);
}

/**
 * The number a group contributes when phones are ranked: trust × score + (1 − trust) × the market median.
 * RANKING ONLY, never shown as a score. A group with no score at all counts as 0 (nothing is known, and a
 * guess must not help); one with any evidence is pulled towards the typical phone rather than cliff-edged
 * to 0 or to full credit. The median is the catalogue's, never the filtered list's.
 */
export function rankScore(g: GroupScore): number {
  if (g.score === null) return 0;
  const t = trust(g);
  const m = valueModel().medians[g.id];
  return m === undefined ? g.score : t * g.score + (1 - t) * m;
}

export interface ValueRead {
  overall: number;
  priceUSD: number;
  expected: number;
  /** overall − expected: the points of overall score the price does (+) or does not (−) explain. */
  delta: number;
  value: number;
}
/** Value for a phone at a price (its launch price, or a local price converted to dollars). null when it has no solid overall score. */
export function valueAt(phone: PhoneData, priceUSD: number): ValueRead | null {
  const model = valueModel();
  const overall = scorePhone(phone, "market", { value: "skip" }).overall;
  if (overall === null || !(priceUSD > 0)) return null;
  const curve = model.without.get(phone.identity.slug) ?? model.all;
  const expected = expectedOverall(curve, priceUSD);
  return { overall, priceUSD, expected, delta: overall - expected, value: valueRating(overall, expected) };
}

/** The English wording of a Value explanation; lib/labels.ts rebuilds it in Arabic from the same numbers and keys. */
export const VALUE_TEXT = {
  more:
    "{value}/10: the phone scores {overall} overall, and phones at {price} typically score {expected} on Basis's price curve (fitted without this phone), so it delivers {delta} more than its price usually buys. 5 is fair; it is not a measure of how cheap the phone is.",
  less:
    "{value}/10: the phone scores {overall} overall, and phones at {price} typically score {expected} on Basis's price curve (fitted without this phone), so it delivers {delta} less than its price usually buys. 5 is fair; it is not a measure of how cheap the phone is.",
  none: "Value is not scored yet: it needs the phone's launch price and a solid overall score (every use case at {min}% evidence or more).",
} as const;
export const valueVars = (r: ValueRead) => ({
  value: r.value.toFixed(1),
  overall: r.overall.toFixed(1),
  price: `$${Math.round(r.priceUSD).toLocaleString("en-US")}`,
  expected: r.expected.toFixed(1),
  delta: Math.abs(r.delta).toFixed(1),
});
const fill = (s: string, vars: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k]));
const valueSentence = (r: ValueRead) => fill(r.delta >= 0 ? VALUE_TEXT.more : VALUE_TEXT.less, valueVars(r));
const valueUnscored = () => fill(VALUE_TEXT.none, { min: MIN_COVERAGE });

function valueGroup(phone: PhoneData, price: ScoredFactor, mode: ValueMode): GroupScore {
  const group = GROUPS.value;
  const f: ScoredFactor = { ...price };
  let read: ValueRead | null = null;
  if (mode === "market") valueModel(); // fail loudly when no catalogue was registered, even for a phone that has no price
  if (mode === "skip") {
    f.counted = false;
    f.exclusion = "Value is judged against the whole catalogue and is not computed here.";
  } else if (f.counted) {
    read = valueAt(phone, f.entry!.measure as number);
    if (read === null) {
      f.counted = false;
      f.exclusion = "Value needs a solid overall score first.";
    } else f.rating = read.value;
  }
  const score = read ? read.value : null;
  // The formula is numbers only (5 + 2 × (overall − expected) = value), so it reads the same in every language.
  const formula = read
    ? `5 + ${VALUE_POINTS_PER_OVERALL_POINT} × (${read.overall.toFixed(1)} − ${read.expected.toFixed(1)}) = ${read.value.toFixed(1)}`
    : "No solid overall score and price, so no Value yet.";
  const explanation = read ? valueSentence(read) : valueUnscored();
  return {
    id: "value",
    name: group.name,
    score,
    coverage: read ? 100 : 0,
    evidenced: read ? 1 : 0,
    factorCount: 1,
    provisional: false,
    thin: false,
    solid: score,
    confident: score,
    factors: [f],
    formula,
    explanation,
    ...(read ? { value: read } : {}),
  };
}

// Value at local prices: the same Value, but at the phone's current official-store price converted to
// dollars at a dated rate. Pure: the caller passes the dated prices and rates (lib/prices.ts decides which
// are fresh); this file reads no price data itself. Local prices are usually higher than US launch prices,
// so this is "value at what you would actually pay".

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

export interface LocalValueRow {
  phone: PhoneData;
  /** Full-market overall score (every use case has solid evidence). */
  overall: number;
  /** The cheapest configuration in stock: the one the ranking uses. */
  offer: LocalOffer;
  /** The offer converted to dollars at the dated rate. */
  priceUSD: number;
  /** The overall score the price curve expects at that price. */
  expected: number;
  /** overall minus expected: positive = more than the price usually buys. */
  delta: number;
  /** Value (0-10, 5 = fair) at this price. */
  value: number;
}

/**
 * Ranks phones by Value at their cheapest in-stock official price, converted to dollars with perUSD
 * (units of the currency per dollar, from the dated rate). Only phones with a solid full-market overall
 * score rank; phones with a current price but no overall score are returned separately (never ranked),
 * and phones with only out-of-stock listings are left out. Ties on Value go to the higher overall score,
 * then the lower price.
 */
export function localValueRanking(phones: PhoneData[], offers: LocalOffer[], perUSD: number) {
  const ranked: LocalValueRow[] = [];
  const unscored: { phone: PhoneData; offer: LocalOffer }[] = [];
  for (const phone of phones) {
    const offer = offers
      .filter((o) => o.slug === phone.identity.slug && o.inStock && o.price > 0)
      .sort((a, b) => a.price - b.price)[0];
    if (!offer) continue;
    const read = valueAt(phone, offer.price / perUSD);
    if (read === null) unscored.push({ phone, offer });
    else ranked.push({ phone, overall: read.overall, offer, priceUSD: read.priceUSD, expected: read.expected, delta: read.delta, value: read.value });
  }
  ranked.sort((a, b) => b.value - a.value || b.delta - a.delta || b.overall - a.overall || a.offer.price - b.offer.price);
  return { ranked, unscored };
}
