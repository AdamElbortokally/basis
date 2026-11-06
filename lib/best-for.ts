// "Best phone for X" landing pages (/best/<area>/ and /best/<area>/<price range>/).
//
// Nothing here is typed by hand except which factors to show for each area: every ranking is computed from
// the phones' scores (lib/scoring.ts, full-market scale), and only phones whose score for the area is confident
// (at least MIN_COVERAGE percent evidence) are ranked. Provisional scores never rank. The order uses rankScore:
// a score resting on little evidence is pulled towards the market median, so it cannot out-rank a better-evidenced
// phone on thin air, and the first place is only ever given to a score that is not thin (fewer than 3 factors).
import { explainerBySlug } from "../data/explainers.ts";
import { msg } from "./i18n.ts";
import { fullName } from "./names.ts";
import { phones } from "./phones.ts";
import { rankScore, scorePhone, type GroupScore } from "./scoring.ts";
import { PRICE_TIERS } from "./tiers.ts";
import type { FactorKey, PhoneData, PriorityId } from "./types.ts";

export type PriceTierDef = Exclude<(typeof PRICE_TIERS)[number], { id: "varies" }>;

export interface BestArea {
  /** URL segment: /best/<slug>/ */
  slug: string;
  /** The Basis priority group the ranking is computed from. */
  group: PriorityId;
  /** Page title and heading. */
  title: string;
  /** The area as a phrase inside a sentence ("Ranked #1 for …"). */
  short: string;
  /** What the page covers, for the meta description. */
  aspect: string;
  /** The factors whose figures are shown beside each phone: the real numbers behind the score. */
  shows: FactorKey[];
  /** Explainer pages (data/explainers.ts) that go with this area, when they exist. */
  learn: string[];
}

export const BEST_AREAS: BestArea[] = [
  {
    slug: "battery",
    group: "battery",
    title: msg("Best Phone for Battery Life"),
    short: msg("battery life"),
    aspect: msg("tested battery life and charging"),
    shows: ["independent-endurance", "battery-capacity", "wired-charging"],
    learn: ["battery-life", "charging"],
  },
  {
    slug: "camera",
    group: "photography",
    title: msg("Best Camera Phone"),
    short: msg("camera"),
    aspect: msg("photo quality, from lab camera scores, sensor size and zoom"),
    shows: ["independent-camera-score", "main-sensor-size", "telephoto-optical-zoom"],
    learn: ["sensor-size", "optical-zoom", "ultra-wide"],
  },
  {
    slug: "video",
    group: "video",
    title: msg("Best Phone for Video"),
    short: msg("video"),
    aspect: msg("video recording, from lab video scores, 4K frame rates and log formats"),
    shows: ["independent-video-score", "max-4k-framerate", "pro-video-formats"],
    learn: ["4k-frame-rate", "log-and-raw-video"],
  },
  {
    slug: "gaming",
    group: "gaming",
    title: msg("Best Gaming Phone"),
    short: msg("gaming"),
    aspect: msg("gaming, from graphics benchmarks, sustained performance and screen speed"),
    shows: ["gpu-benchmark", "sustained-performance", "display-refresh-rate"],
    learn: ["sustained-performance", "refresh-rate"],
  },
  {
    slug: "work",
    group: "productivity",
    title: msg("Best Phone for Work"),
    short: msg("work"),
    aspect: msg("work and multitasking, from processor speed, memory and update years"),
    shows: ["cpu-benchmark", "ram", "software-support-years"],
    learn: ["software-updates", "ram-and-storage"],
  },
  {
    slug: "travel",
    group: "travel",
    title: msg("Best Phone for Travel"),
    short: msg("travel"),
    aspect: msg("travel, from battery endurance, eSIM and satellite messaging"),
    shows: ["independent-endurance", "esim-support", "satellite-messaging"],
    learn: ["sim-and-satellite", "battery-life"],
  },
];

export const areaBySlug = (slug: string) => BEST_AREAS.find((a) => a.slug === slug);

/** The price ranges that get their own page (the same ones as /best/). */
export const BEST_TIERS = PRICE_TIERS.filter((x): x is PriceTierDef => x.id !== "varies");
export const tierById = (id: string) => BEST_TIERS.find((x) => x.id === id);

/** A page needs at least this many phones with a solid score in the area (and range) to exist. */
export const MIN_RANKED = 3;
/** How many phones a page lists. */
export const LIST_LENGTH = 8;

const scoreCache = new Map<string, ReturnType<typeof scorePhone>>();
const scored = (p: PhoneData) => {
  let s = scoreCache.get(p.identity.slug);
  if (!s) scoreCache.set(p.identity.slug, (s = scorePhone(p, "market")));
  return s;
};

export interface RankedRow {
  phone: PhoneData;
  group: GroupScore;
  /** The displayed score (confident). */
  score: number;
  /** What the order uses: the score pulled towards the market median by how little evidence backs it (equal to score for a well-evidenced one). */
  adjusted: number;
}

export interface UnrankedRow {
  phone: PhoneData;
  group: GroupScore;
}

export interface BestRanking {
  area: BestArea;
  tier: PriceTierDef | null;
  /** Every phone with a solid score in scope, best first (ties: more evidence, then name). */
  ranked: RankedRow[];
  /** Phones in scope with no solid score for the area yet (provisional or none), by name. */
  unranked: UnrankedRow[];
  /** Phones in scope. */
  total: number;
  /** Phones with no US launch price, which no price range holds (only counted for range pages). */
  noPrice: number;
}

/** The ranking behind one page: full-market scores, solid (non-provisional) only. */
export function rankArea(area: BestArea, tier: PriceTierDef | null): BestRanking {
  const pool = phones.filter((p) => !tier || tier.test(p.pricing.launchPriceUSD));
  const rows = pool.map((phone) => ({ phone, group: scored(phone).groups[area.group] }));
  const ranked = rows
    .filter((r) => r.group.confident !== null)
    .map((r) => ({ ...r, score: r.group.confident as number, adjusted: rankScore(r.group) }))
    .sort((a, b) => b.adjusted - a.adjusted || b.score - a.score || b.group.coverage - a.group.coverage || fullName(a.phone).localeCompare(fullName(b.phone)));
  // First place is never given to a score resting on fewer than three factors: the best well-evidenced one takes it.
  const firstSolid = ranked.findIndex((r) => !r.group.thin);
  if (firstSolid > 0) ranked.unshift(...ranked.splice(firstSolid, 1));
  const unranked = rows.filter((r) => r.group.confident === null).sort((a, b) => fullName(a.phone).localeCompare(fullName(b.phone)));
  return { area, tier, ranked, unranked, total: pool.length, noPrice: tier ? phones.filter((p) => p.pricing.launchPriceUSD === null).length : 0 };
}

export interface BestPage {
  area: BestArea;
  tier: PriceTierDef | null;
  /** English path, e.g. /best/battery/ or /best/battery/under-400/. */
  path: string;
  ranking: BestRanking;
}

/** Every page that exists: one per area, and one per area and price range with at least MIN_RANKED ranked phones. */
export const BEST_PAGES: BestPage[] = BEST_AREAS.flatMap((area) =>
  [null, ...BEST_TIERS].flatMap((tier) => {
    const ranking = rankArea(area, tier);
    if (ranking.ranked.length < MIN_RANKED) return [];
    return [{ area, tier, path: `/best/${area.slug}/${tier ? `${tier.id}/` : ""}`, ranking }];
  }),
);

export const pageFor = (areaSlug: string, tierId: string | null) =>
  BEST_PAGES.find((p) => p.area.slug === areaSlug && (p.tier?.id ?? null) === tierId);

/** The range pages that exist for an area. */
export const tierPagesOf = (areaSlug: string) => BEST_PAGES.filter((p) => p.area.slug === areaSlug && p.tier);

/** Explainers for an area that exist in data/explainers.ts. */
export const learnFor = (area: BestArea) => area.learn.filter((s) => s in explainerBySlug);

export interface PhoneRank {
  page: BestPage;
  rank: number;
  of: number;
}

/**
 * Where a phone ranks on the pages above, only when it is near the top: top 5 of all phones for an area,
 * top 3 within a price range. Best rank first. Empty when the phone is not in any short list.
 */
export function ranksOf(slug: string): PhoneRank[] {
  return BEST_PAGES.flatMap((page) => {
    const i = page.ranking.ranked.findIndex((r) => r.phone.identity.slug === slug);
    if (i < 0 || i >= (page.tier ? 3 : 5)) return [];
    return [{ page, rank: i + 1, of: page.ranking.ranked.length }];
  }).sort((a, b) => a.rank - b.rank || Number(!!a.page.tier) - Number(!!b.page.tier));
}
