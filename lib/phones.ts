import { phones } from "../data/phones/index.ts";
import type { PhoneData } from "./types.ts";
import { PRICE_TIERS } from "./tiers.ts";

export { PRICE_TIERS };

export { phones };

export const getPhone = (slug: string) => phones.find((p) => p.identity.slug === slug);

export const phoneName = (p: PhoneData) => p.identity.model;

export function pairSlug(a: PhoneData, b: PhoneData) {
  return `${a.identity.slug}-vs-${b.identity.slug}`;
}

/** Every unordered pair once, in registry order. */
export function allPairs(): [PhoneData, PhoneData][] {
  const out: [PhoneData, PhoneData][] = [];
  for (let i = 0; i < phones.length; i++) for (let j = i + 1; j < phones.length; j++) out.push([phones[i], phones[j]]);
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
