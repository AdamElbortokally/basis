// Checks and display helpers for the EU energy label data (data/eu-label.ts). Never feeds a score.
import { EU_CLASSES, EU_LABELS, type EuLabel } from "../data/eu-label.ts";

export const EPREL_RECORD = /^https:\/\/eprel\.ec\.europa\.eu\/screen\/product\/smartphonestablets20231669\/\d+$/;
const DAY = /^\d{4}-\d{2}-\d{2}$/;

export function euLabelOf(slug: string, table: Record<string, EuLabel> = EU_LABELS): EuLabel | null {
  return table[slug] ?? null;
}

/** "41 h 23 min" style text for an endurance in minutes. */
export function enduranceText(minutes: number): { h: number; m: number } {
  return { h: Math.floor(minutes / 60), m: minutes % 60 };
}

/** Problems with the EU label table (empty = fine). */
export function checkEuLabel(table: Record<string, EuLabel>, slugs: string[], today: string): string[] {
  const out: string[] = [];
  const known = new Set(slugs);
  const cls = (v: unknown) => (EU_CLASSES as readonly string[]).includes(v as string);
  for (const [slug, e] of Object.entries(table)) {
    const id = `eu-label ${slug}`;
    if (!known.has(slug)) out.push(`${id}: not a published phone`);
    if (!e || typeof e.url !== "string" || !EPREL_RECORD.test(e.url)) out.push(`${id}: url must be an EPREL smartphone record (…/smartphonestablets20231669/<number>)`);
    if (!e || typeof e.checked !== "string" || !DAY.test(e.checked) || e.checked > today) out.push(`${id}: needs a past YYYY-MM-DD check date`);
    if (!e || typeof e.model !== "string" || !e.model.trim()) out.push(`${id}: needs the registered model identifier`);
    if (!e) continue;
    if (e.energyClass !== undefined && !cls(e.energyClass)) out.push(`${id}: energyClass must be A-G`);
    if (e.dropClass !== undefined && !cls(e.dropClass)) out.push(`${id}: dropClass must be a letter A-G as shown`);
    if (e.repairClass !== undefined && (!cls(e.repairClass) || e.repairClass > "E")) out.push(`${id}: repairClass must be A-E`);
    if (e.enduranceMinutes !== undefined && (!Number.isInteger(e.enduranceMinutes) || e.enduranceMinutes < 60 || e.enduranceMinutes > 200 * 60)) out.push(`${id}: enduranceMinutes must be whole minutes, 60-12000`);
    if (e.cycles !== undefined && (!Number.isInteger(e.cycles) || e.cycles < 100 || e.cycles > 5000)) out.push(`${id}: cycles must be a whole number, 100-5000`);
    if (e.ip !== undefined && !/^IP[0-6X][0-9X]$/.test(e.ip)) out.push(`${id}: ip must look like IP68 or IPX4`);
    if (e.updatesYears !== undefined && (!Number.isInteger(e.updatesYears) || e.updatesYears < 1 || e.updatesYears > 15)) out.push(`${id}: updatesYears must be a whole number, 1-15`);
    if (e.userReplaceableBattery !== undefined && typeof e.userReplaceableBattery !== "boolean") out.push(`${id}: userReplaceableBattery must be true or false`);
    const shown = ["energyClass", "enduranceMinutes", "cycles", "dropClass", "repairClass", "ip", "updatesYears", "userReplaceableBattery"].filter((k) => (e as unknown as Record<string, unknown>)[k] !== undefined);
    if (!shown.length) out.push(`${id}: no figures; leave the phone out until the record is read`);
  }
  return out;
}
