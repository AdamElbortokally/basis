import { phones } from "../data/phones/index.ts";
import type { PhoneData } from "./types.ts";
import { PRICE_TIERS } from "./tiers.ts";

export { PRICE_TIERS };

export { phones };

export const getPhone = (slug: string) => phones.find((p) => p.identity.slug === slug);

export const phoneName = (p: PhoneData) => p.identity.model;

export { fullName } from "./names.ts";

import { pairSlugFor } from "./pairs.ts";
export { pairSlugFor };

export function pairSlug(a: PhoneData, b: PhoneData) {
  return pairSlugFor(a.identity.slug, b.identity.slug);
}

/** Every unordered pair once, each ordered alphabetically by slug (matching its URL). */
export function allPairs(): [PhoneData, PhoneData][] {
  const sorted = [...phones].sort((p, q) => p.identity.slug.localeCompare(q.identity.slug));
  const out: [PhoneData, PhoneData][] = [];
  for (let i = 0; i < sorted.length; i++) for (let j = i + 1; j < sorted.length; j++) out.push([sorted[i], sorted[j]]);
  return out;
}

export function findPair(slug: string): [PhoneData, PhoneData] | null {
  for (const [a, b] of allPairs()) if (pairSlug(a, b) === slug) return [a, b];
  return null;
}

export const priceTier = (p: PhoneData) => PRICE_TIERS.find((t) => t.test(p.pricing.launchPriceUSD))!.id;

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export function formatMonth(ym: string) {
  const [y, m] = ym.split("-");
  return `${MONTHS[Number(m) - 1]} ${y}`;
}

export function formatDate(d: string | null) {
  if (!d) return "—";
  const [y, m, day] = d.split("-");
  return day ? `${Number(day)} ${MONTHS[Number(m) - 1]} ${y}` : `${MONTHS[Number(m) - 1]} ${y}`;
}
