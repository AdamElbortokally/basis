// "What changed from last year": a phone against the model it replaces, computed from structured factor
// evidence only. A figure is used only when it counts toward scores (verified source, not Data pending);
// if either side is missing the line is "pending", never guessed. Prices are compared only when both are
// plain US launch prices (a converted local price carries exchange-rate noise, so it is skipped).
import { counted, sensor } from "./insights.ts";
import { msg, t, type Locale } from "./i18n.ts";
import type { FactorKey, PhoneData } from "./types.ts";

export const DIFF_KEYS = ["ram", "base-storage", "wired-charging", "battery-capacity", "main-sensor-size", "software-support-years", "launch-price-usd"] as const;
export type DiffKey = (typeof DIFF_KEYS)[number];

export type DiffTone = "better" | "worse" | "same" | "pending";

export interface DiffLine {
  key: DiffKey;
  tone: DiffTone;
  from: number | null;
  to: number | null;
  /** Plain-language sentence. For "worse" it includes the real-world consequence. Empty for "pending". */
  text: string;
}

/** Changes smaller than this share are "about the same" (not worth a headline). Exact for RAM, storage, years, price, watts. */
export const TOLERANCE: Partial<Record<DiffKey, number>> = { "battery-capacity": 0.03, "main-sensor-size": 0.05 };

/** The phone this one replaces, when it is set in the data and on Basis. */
export function predecessorOf(p: PhoneData, all: PhoneData[]): PhoneData | null {
  const slug = p.identity.predecessor;
  return slug ? (all.find((o) => o.identity.slug === slug) ?? null) : null;
}

/** The figure for a key, or null if it is missing, unverified, or (for price) not a plain US launch price. */
function figure(p: PhoneData, key: DiffKey): number | null {
  if (key === "launch-price-usd") {
    if (p.pricing.converted) return null;
    const v = counted(p, key as FactorKey);
    const price = p.pricing.launchPriceUSD;
    return typeof v === "number" && price !== null && v === price ? price : null;
  }
  const v = counted(p, key as FactorKey);
  return typeof v === "number" ? v : null;
}

const money = (n: number) => `$${n.toLocaleString("en-US")}`;

export function compareToPredecessor(prev: PhoneData, next: PhoneData, locale: Locale = "en"): DiffLine[] {
  const T = (en: string, vars?: Record<string, string | number>) => t(locale, en, vars);
  return DIFF_KEYS.map((key): DiffLine => {
    const from = figure(prev, key);
    const to = figure(next, key);
    if (from === null || to === null) return { key, tone: "pending", from, to, text: "" };
    const tol = TOLERANCE[key] ?? 0;
    const same = from === to || (tol > 0 && Math.abs(to / from - 1) < tol);
    if (same) return { key, tone: "same", from, to, text: "" };
    // For price, higher is worse; for everything else, higher is better.
    const up = to > from;
    const better = key === "launch-price-usd" ? !up : up;
    const v = { from, to };
    let text: string;
    switch (key) {
      case "ram":
        text = better
          ? T("RAM went from {from} GB to {to} GB.", v)
          : T("{to} GB of RAM instead of {from} GB: fewer apps can stay open in the background before they have to reload.", v);
        break;
      case "base-storage":
        text = better
          ? T("Starting storage went from {from} GB to {to} GB.", v)
          : T("{to} GB of starting storage instead of {from} GB: less room for photos, apps and video before you have to delete things or pay for a bigger version.", v);
        break;
      case "wired-charging":
        text = better
          ? T("Wired charging went from {from} W to {to} W.", v)
          : T("{to} W wired charging instead of {from} W: a full charge takes longer.", v);
        break;
      case "battery-capacity":
        text = better
          ? T("Battery went from {from} mAh to {to} mAh.", v)
          : T("{to} mAh battery instead of {from} mAh: a smaller battery, so less time between charges, all else being equal.", v);
        break;
      case "main-sensor-size":
        text = better
          ? T("Main camera sensor went from {from} to {to}.", { from: sensor(from, locale), to: sensor(to, locale) })
          : T("Main camera sensor {to} instead of {from}: a smaller sensor gathers less light, which shows most in dim rooms and at night.", { from: sensor(from, locale), to: sensor(to, locale) });
        break;
      case "software-support-years":
        text = better
          ? T("Promised update years went from {from} to {to}.", v)
          : T("{to} years of promised updates instead of {from}: security fixes and new features are promised for a shorter time.", v);
        break;
      default:
        text = better
          ? T("Launch price in the US went from {from} to {to}.", { from: money(from), to: money(to) })
          : T("Costs {diff} more at launch in the US: {to} instead of {from}.", { from: money(from), to: money(to), diff: money(Math.round(to - from)) });
    }
    return { key, tone: better ? "better" : "worse", from, to, text };
  });
}

/** Plain name of each compared figure, for the "unchanged" and "pending" lists. */
export const DIFF_NAMES: Record<DiffKey, string> = {
  ram: msg("RAM"),
  "base-storage": msg("Starting storage"),
  "wired-charging": msg("Wired charging"),
  "battery-capacity": msg("Battery size"),
  "main-sensor-size": msg("Main camera sensor"),
  "software-support-years": msg("Promised update years"),
  "launch-price-usd": msg("US launch price"),
};

/** When the price rose but the phone also starts with more storage, say so: otherwise the price line misleads. */
export function priceContext(lines: DiffLine[]): "more-storage" | null {
  const price = lines.find((l) => l.key === "launch-price-usd");
  const storage = lines.find((l) => l.key === "base-storage");
  return price?.tone === "worse" && storage?.tone === "better" ? "more-storage" : null;
}

export interface Regression {
  phone: PhoneData;
  predecessor: PhoneData;
  line: DiffLine;
  /** True when the price line sits beside a storage increase (the price rise buys more storage). */
  withMoreStorage: boolean;
}

/** Every regression across every predecessor pair in the library, newest phone first. */
export function allRegressions(all: PhoneData[], locale: Locale = "en"): Regression[] {
  const out: Regression[] = [];
  for (const p of [...all].sort((a, b) => b.identity.released.localeCompare(a.identity.released))) {
    const prev = predecessorOf(p, all);
    if (!prev) continue;
    const lines = compareToPredecessor(prev, p, locale);
    const ctx = priceContext(lines) !== null;
    for (const line of lines) if (line.tone === "worse") out.push({ phone: p, predecessor: prev, line, withMoreStorage: ctx && line.key === "launch-price-usd" });
  }
  return out;
}
