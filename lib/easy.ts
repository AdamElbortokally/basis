// Easy picks (/easy/): phones that meet plain, evidence-backed criteria for a parent or a first-time buyer.
// Not a score and not a ranking claim: a phone is listed when it MEETS the criteria, ordered by its battery
// rankScore. Criteria (all must hold):
//   1. its brand documents a simplified mode on an official page (data/easy-modes.ts);
//   2. "software-support-years" is evidenced (counted) with a measure of at least MIN_SUPPORT_YEARS;
//   3. its battery group is solid (confident and not thin) and at least the market median.
import { EASY_MODES, type EasyMode } from "../data/easy-modes.ts";
import { isOfficialUrl } from "./official-domains.ts";
import { rankScore, scoreFactor, scorePhone, valueModel } from "./scoring.ts";
import type { PhoneData } from "./types.ts";

export const MIN_SUPPORT_YEARS = 5;

export interface EasyPick {
  phone: PhoneData;
  mode: EasyMode;
  supportYears: number;
  battery: number;
}

export type EasyMiss = "no-mode" | "support-pending" | "support-short" | "battery-not-solid" | "battery-below-median";

/** Why a phone is not an easy pick, or null when it is one. */
export function easyMiss(p: PhoneData, modes: Record<string, EasyMode> = EASY_MODES): EasyMiss | null {
  const mode = modes[p.identity.brand];
  if (!mode || (mode.only && !mode.only.includes(p.identity.slug))) return "no-mode";
  const sup = scoreFactor(p, "software-support-years", 1);
  if (!sup.counted || typeof sup.entry?.measure !== "number") return "support-pending";
  if (sup.entry.measure < MIN_SUPPORT_YEARS) return "support-short";
  const bat = scorePhone(p).groups.battery;
  if (bat.solid === null) return "battery-not-solid";
  const median = valueModel().medians.battery;
  if (median === undefined || bat.solid < median) return "battery-below-median";
  return null;
}

/** The easy picks, battery rankScore first, then support years, then name. */
export function easyPicks(phones: PhoneData[], modes: Record<string, EasyMode> = EASY_MODES): EasyPick[] {
  return phones
    .filter((p) => easyMiss(p, modes) === null)
    .map((p) => {
      const g = scorePhone(p).groups.battery;
      return { phone: p, mode: modes[p.identity.brand], supportYears: p.factors["software-support-years"]!.measure as number, battery: g.solid as number, rank: rankScore(g) };
    })
    .sort((a, b) => b.rank - a.rank || b.supportYears - a.supportYears || a.phone.identity.model.localeCompare(b.phone.identity.model))
    .map(({ rank: _r, ...x }) => x);
}

const DAY = /^\d{4}-\d{2}-\d{2}$/;
/** Problems with data/easy-modes.ts (empty = fine). */
export function checkEasyModes(modes: Record<string, EasyMode>, brands: string[], today: string, slugs?: string[]): string[] {
  const out: string[] = [];
  const known = new Set(brands);
  const phoneSlugs = slugs ? new Set(slugs) : null;
  for (const [brand, m] of Object.entries(modes)) {
    const id = `easy-mode ${brand}`;
    if (!known.has(brand)) out.push(`${id}: no published phone has this brand`);
    if (!m?.name?.trim()) out.push(`${id}: needs the mode's name as the page writes it`);
    if (typeof m?.url !== "string" || !/^https:\/\/[^\s]+$/.test(m.url)) out.push(`${id}: needs the https URL of the official page`);
    else if (known.has(brand) && !isOfficialUrl(brand, m.url)) out.push(`${id}: ${m.url} is not on ${brand}'s official domain (lib/official-domains.ts)`);
    if (m?.only !== undefined && (!Array.isArray(m.only) || !m.only.length || (phoneSlugs && m.only.some((s) => !phoneSlugs.has(s))))) out.push(`${id}: only must list published phone slugs`);
    if (typeof m?.checked !== "string" || !DAY.test(m.checked) || m.checked > today) out.push(`${id}: needs a past YYYY-MM-DD check date`);
  }
  return out;
}
