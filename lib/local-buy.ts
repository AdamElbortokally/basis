// The local buying card: warranty (data/warranty.ts) and what the country page states (data/local-buy.ts).
import { LOCAL_BUY, type Fact, type LocalBuy } from "../data/local-buy.ts";
import { WARRANTY, WARRANTY_CONDITIONS, WARRANTY_PARTS, type WarrantyEntry } from "../data/warranty.ts";
import { COUNTRY_KEY_OF } from "./availability.ts";
import { isOfficialUrl } from "./official-domains.ts";
import type { Market } from "./prices.ts";

type Country = "eg" | "sa";
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const HTTPS = /^https:\/\/[^\s]+$/;

export function warrantyOf(brand: string, market: Market, table: Record<string, Partial<Record<Country, WarrantyEntry>>> = WARRANTY): WarrantyEntry | null {
  return table[brand]?.[COUNTRY_KEY_OF[market]] ?? null;
}

export function localBuyOf(slug: string, market: Market, table: Record<string, Partial<Record<Country, LocalBuy>>> = LOCAL_BUY): LocalBuy {
  return table[slug]?.[COUNTRY_KEY_OF[market]] ?? {};
}

const checkSource = (id: string, brand: string, url: unknown, checked: unknown, today: string, out: string[]) => {
  if (typeof url !== "string" || !HTTPS.test(url)) out.push(`${id}: needs the https URL of the page that was opened`);
  else if (!isOfficialUrl(brand, url)) out.push(`${id}: ${url} is not on ${brand}'s official domain (lib/official-domains.ts)`);
  if (typeof checked !== "string" || !DAY.test(checked) || checked > today) out.push(`${id}: needs a past YYYY-MM-DD check date`);
};

/** Problems with the warranty table (empty = fine). Brands must exist; each term needs whole months 1-120 and a known part. */
export function checkWarranty(table: Record<string, Partial<Record<string, WarrantyEntry>>>, brands: string[], today: string): string[] {
  const out: string[] = [];
  const known = new Set(brands);
  for (const [brand, byCountry] of Object.entries(table)) {
    if (!known.has(brand)) out.push(`warranty ${brand}: no published phone has this brand`);
    for (const [c, e] of Object.entries(byCountry ?? {})) {
      const id = `warranty ${brand} ${c}`;
      if (c !== "eg" && c !== "sa") { out.push(`${id}: unknown country (only eg and sa)`); continue; }
      if (!e) continue;
      checkSource(id, brand, e.url, e.checked, today, out);
      if (!Array.isArray(e.terms) || !e.terms.length) out.push(`${id}: needs at least one term`);
      for (const t of e.terms ?? []) {
        if (!Number.isInteger(t.months) || t.months < 1 || t.months > 120) out.push(`${id}: bad months ${String(t.months)}`);
        if (!(WARRANTY_PARTS as readonly string[]).includes(t.part)) out.push(`${id}: unknown part ${String(t.part)}`);
        if (t.condition !== undefined && !(WARRANTY_CONDITIONS as readonly string[]).includes(t.condition)) out.push(`${id}: unknown condition ${String(t.condition)}`);
      }
      if (!(e.terms ?? []).some((t) => t.part === "phone")) out.push(`${id}: needs a term for the phone itself`);
    }
  }
  return out;
}

/** Problems with the local-buy table (empty = fine). */
/** brandOf maps each published phone's slug to its brand. */
export function checkLocalBuy(table: Record<string, Partial<Record<string, LocalBuy>>>, brandOf: Record<string, string>, today: string): string[] {
  const out: string[] = [];
  for (const [slug, byCountry] of Object.entries(table)) {
    const brand = brandOf[slug];
    if (!brand) out.push(`local-buy ${slug}: not a published phone`);
    for (const [c, lb] of Object.entries(byCountry ?? {})) {
      const id = `local-buy ${slug} ${c}`;
      if (c !== "eg" && c !== "sa") { out.push(`${id}: unknown country (only eg and sa)`); continue; }
      for (const [k, f] of Object.entries(lb ?? {}) as [keyof LocalBuy, Fact<unknown>][]) {
        const fid = `${id} ${k}`;
        if (!f) continue;
        checkSource(fid, brand ?? "", f.url, f.checked, today, out);
        const v = f.value as unknown;
        if (k === "variants" && (!Array.isArray(v) || !v.length || v.some((x) => typeof x !== "string" || !x.trim()))) out.push(`${fid}: needs a list of options as the page shows them`);
        if (k === "simSlots" && (!Number.isInteger(v) || (v as number) < 0 || (v as number) > 2)) out.push(`${fid}: physical SIM slots must be 0, 1 or 2`);
        if ((k === "esim" || k === "cable") && typeof v !== "boolean") out.push(`${fid}: must be true or false`);
        if (k === "charger") {
          const ch = v as { included?: unknown; watts?: unknown } | null;
          if (!ch || typeof ch.included !== "boolean") out.push(`${fid}: needs included true or false`);
          else if (ch.watts !== undefined && (!ch.included || typeof ch.watts !== "number" || ch.watts <= 0 || ch.watts > 300)) out.push(`${fid}: watts only with an included charger, 1-300`);
        }
        if (!["variants", "simSlots", "esim", "charger", "cable"].includes(k)) out.push(`${fid}: unknown field`);
      }
    }
  }
  return out;
}
