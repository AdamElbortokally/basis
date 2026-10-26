import type { Locale } from "./i18n.ts";
import { phones } from "../data/phones/index.ts";
import { localizePhone } from "./localize.ts";
import type { PhoneData } from "./types.ts";
import { PRICE_TIERS } from "./tiers.ts";

export { PRICE_TIERS };

export { phones };

export const getPhone = (slug: string) => phones.find((p) => p.identity.slug === slug);

/**
 * The phones with only what Find My Phone reads: names, prices, factor values and source status.
 * Every page that embeds the matcher ships this list to the browser, so the full notes, specs and
 * analysis would make each page grow with every phone added. Text fields left out are empty, not
 * missing — if the matcher starts showing one, add it here.
 */
export const matcherPhones: PhoneData[] = phones.map(slim);

/** The slim list in a language; Arabic carries the translated sizes, prices and factor values. */
export function matcherPhonesFor(locale: Locale): PhoneData[] {
  return locale === "en" ? matcherPhones : phones.map((p) => slim(localizePhone(p, locale)));
}

function slim(p: PhoneData): PhoneData {
  return {
  ...p,
  pricing: { ...p.pricing, note: "" },
  regional: {} as PhoneData["regional"],
  specs: [],
  sources: p.sources.map((s) => ({ id: s.id, name: "", publisher: "", url: null, accessed: "", status: s.status })),
  factors: Object.fromEntries(
    Object.entries(p.factors).map(([k, f]) => [k, { value: f.value, measure: f.measure, evidence: f.evidence, reportedBy: f.reportedBy, sourceId: f.sourceId, date: f.date }]),
  ),
  useCases: {} as PhoneData["useCases"],
  strengths: [],
  weaknesses: [],
  verdict: { headline: "", bestFor: [], avoidIf: [], reasonToBuy: "", reasonNotTo: "", overlookedAdvantage: "", overlookedWeakness: "" },
};
}

export const phoneName = (p: PhoneData) => p.identity.model;

export { fullName } from "./names.ts";

import { FEATURED_PAIRS } from "../data/featured-pairs.ts";
import { pairSlugFor } from "./pairs.ts";
export { pairSlugFor };
const FEATURED_SLUGS = new Set(FEATURED_PAIRS.map(([a, b]) => pairSlugFor(a, b)));

export function pairSlug(a: PhoneData, b: PhoneData) {
  return pairSlugFor(a.identity.slug, b.identity.slug);
}

/** The curated pairs that have their own /vs/ page, each ordered alphabetically by slug (matching its URL). */
export function featuredPairs(): [PhoneData, PhoneData][] {
  return FEATURED_PAIRS.map((pair) => [...pair].sort().map((s) => getPhone(s)!) as [PhoneData, PhoneData]);
}

/** Where a comparison of these two lives: its own page if it is featured, otherwise the live picker. */
export function compareUrl(a: PhoneData, b: PhoneData) {
  const slug = pairSlug(a, b);
  return FEATURED_SLUGS.has(slug) ? `/vs/${slug}/` : `/compare/?a=${a.identity.slug}&b=${b.identity.slug}`;
}

/** Every unordered pair once, each ordered alphabetically by slug (matching its URL). */
export function allPairs(): [PhoneData, PhoneData][] {
  const sorted = [...phones].sort((p, q) => p.identity.slug.localeCompare(q.identity.slug));
  const out: [PhoneData, PhoneData][] = [];
  for (let i = 0; i < sorted.length; i++) for (let j = i + 1; j < sorted.length; j++) out.push([sorted[i], sorted[j]]);
  return out;
}

export const priceTier = (p: PhoneData) => PRICE_TIERS.find((t) => t.test(p.pricing.launchPriceUSD))!.id;

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
// Egyptian/Levantine month names are the most widely read across Basis's Arabic audience (Egypt, Saudi Arabia).
const MONTHS_AR = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];

export function formatMonth(ym: string, locale: Locale = "en") {
  const [y, m] = ym.split("-");
  return `${(locale === "ar" ? MONTHS_AR : MONTHS)[Number(m) - 1]} ${y}`;
}

export function formatDate(d: string | null, locale: Locale = "en") {
  if (!d) return "—";
  const [y, m, day] = d.split("-");
  if (!m) return y;
  const month = (locale === "ar" ? MONTHS_AR : MONTHS)[Number(m) - 1];
  return day ? `${Number(day)} ${month} ${y}` : `${month} ${y}`;
}
