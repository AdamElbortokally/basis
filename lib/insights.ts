// Derived reads used by the Upgrade check, phone pages and the Evidence ledger.
// Everything here is computed from factor evidence and lib/scoring.ts — nothing is typed by hand,
// and a factor that isn't counted (pending, unverified) is never used.
import { FACTORS, GROUPS } from "./rubrics.ts";
import { MARGIN, withinMargin } from "./compare.ts";
import { MIN_COVERAGE, scoreFactor, scorePhone } from "./scoring.ts";
import type { CategoryId, FactorKey, PhoneData, PriorityId } from "./types.ts";
import { CATEGORY_IDS } from "./types.ts";

/** Same margin as comparisons: closer than this is too close to call. */
export { MARGIN };

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** A factor's measure, only when it counts toward scores (verified source, not pending). */
export function counted(p: PhoneData, key: FactorKey): number | string | null {
  const f = scoreFactor(p, key, 1);
  return f.counted ? (f.entry!.measure as number | string) : null;
}

const num = (p: PhoneData, key: FactorKey) => {
  const v = counted(p, key);
  return typeof v === "number" ? v : null;
};

// ---------- Supported until ----------

export interface Support {
  years: number;
  /** "August 2033" — release month plus the promised years. */
  until: string;
  untilYear: number;
  /** Launch price ÷ promised years, when a launch price exists. */
  perYear: number | null;
  converted: boolean;
}

/**
 * When the written update promise runs out, counted from the release month (brands count from launch,
 * so this is approximate to within weeks), and what each supported year costs at the launch price.
 */
export function supportOf(p: PhoneData): Support | null {
  const years = num(p, "software-support-years");
  if (years === null) return null;
  const [y, m] = p.identity.released.split("-").map(Number);
  const untilYear = y + years;
  const price = p.pricing.launchPriceUSD;
  return {
    years,
    until: `${MONTHS[m - 1]} ${untilYear}`,
    untilYear,
    perYear: price === null ? null : Math.round(price / years),
    converted: !!p.pricing.converted,
  };
}

// ---------- Same for less ----------

/** Smaller gaps than this aren't a real saving (and converted prices carry rounding). */
export const MIN_SAVING = 50;

export interface Saving {
  area: CategoryId;
  phone: PhoneData;
  score: number;
  ownScore: number;
  saving: number;
}

/**
 * For each area this phone is solid in, the cheapest phone on Basis that scores at least as well
 * (within the comparison margin) for less money. Full-market scale, because it compares across prices.
 */
export function sameForLess(p: PhoneData, all: PhoneData[]): Saving[] {
  const price = p.pricing.launchPriceUSD;
  if (price === null) return [];
  const own = scorePhone(p);
  const others = all
    .filter((o) => o !== p && o.pricing.launchPriceUSD !== null && price - (o.pricing.launchPriceUSD as number) >= MIN_SAVING)
    .map((o) => ({ o, s: scorePhone(o) }));
  const out: Saving[] = [];
  for (const area of CATEGORY_IDS) {
    const mine = own.groups[area].confident;
    if (mine === null) continue;
    const match = others
      .filter(({ s }) => s.groups[area].confident !== null && ((s.groups[area].confident as number) >= mine || withinMargin(s.groups[area].confident as number, mine)))
      .sort((a, b) => (a.o.pricing.launchPriceUSD as number) - (b.o.pricing.launchPriceUSD as number))[0];
    if (match)
      out.push({
        area,
        phone: match.o,
        score: match.s.groups[area].confident as number,
        ownScore: mine,
        saving: Math.round(price - (match.o.pricing.launchPriceUSD as number)),
      });
  }
  return out;
}

// ---------- Upgrade check ----------

export type Tone = "gain" | "loss" | "same" | "unknown";

export interface AreaChange {
  id: PriorityId;
  name: string;
  from: number | null;
  to: number | null;
  tone: Tone;
}

export interface Change {
  key: FactorKey | "price";
  tone: "gain" | "loss";
  text: string;
}

const pct = (a: number, b: number) => Math.round((100 * (b - a)) / a);
const sensor = (x: number) => (x >= 0.995 ? "1-inch" : `1/${(1 / x).toFixed(2).replace(/\.?0+$/, "")}-inch`);
const hm = (h: number) => `${Math.floor(h)}h ${String(Math.round((h % 1) * 60)).padStart(2, "0")}m`;
const LEVEL_ORDER: Partial<Record<FactorKey, string[]>> = {
  "pro-video-formats": ["none", "log", "log-and-raw"],
  "esim-support": ["physical-only", "esim-only", "physical-and-esim"],
  "satellite-messaging": ["none", "emergency-only", "messaging"],
  "cooling-design": ["graphite", "vapor-chamber"],
};

/** Concrete, plain-language differences between two phones, from counted factors only. Biggest first within gains and losses. */
export function factorChanges(from: PhoneData, to: PhoneData): Change[] {
  const out: (Change & { size: number })[] = [];
  const both = (k: FactorKey) => {
    const a = num(from, k);
    const b = num(to, k);
    return a !== null && b !== null ? ([a, b] as const) : null;
  };
  const add = (key: Change["key"], better: boolean, text: string, size: number) => out.push({ key, tone: better ? "gain" : "loss", text, size });

  let v = both("main-sensor-size");
  if (v && Math.abs(v[1] / v[0] - 1) >= 0.05) {
    const area = pct(v[0] ** 2, v[1] ** 2);
    add("main-sensor-size", area > 0, `Main camera sensor ${sensor(v[0])} → ${sensor(v[1])}: about ${Math.abs(area)}% ${area > 0 ? "more" : "less"} light-gathering area.`, Math.abs(area));
  }
  v = both("telephoto-optical-zoom");
  if (v && v[0] !== v[1]) {
    const text =
      v[0] <= 1 ? `Gains a ${v[1]}× optical telephoto (none before).` : v[1] <= 1 ? `Loses its ${v[0]}× optical telephoto.` : `Longest optical zoom ${v[0]}× → ${v[1]}×.`;
    add("telephoto-optical-zoom", v[1] > v[0], text, 60 * Math.abs(v[1] - v[0]));
  }
  v = both("ultrawide-resolution");
  if (v && v[0] !== v[1]) add("ultrawide-resolution", v[1] > v[0], v[0] === 0 ? `Gains a ${v[1]}MP ultra-wide.` : v[1] === 0 ? "Loses its ultra-wide camera." : `Ultra-wide ${v[0]}MP → ${v[1]}MP.`, Math.abs(v[1] - v[0]));
  v = both("max-4k-framerate");
  if (v && v[0] !== v[1]) add("max-4k-framerate", v[1] > v[0], `Highest 4K frame rate ${v[0]}fps → ${v[1]}fps${v[1] >= 120 ? " (smooth 4K slow motion)" : ""}.`, Math.abs(v[1] - v[0]));
  v = both("display-refresh-rate");
  if (v && v[0] !== v[1]) add("display-refresh-rate", v[1] > v[0], `Screen refresh ${v[0]}Hz → ${v[1]}Hz.`, Math.abs(v[1] - v[0]) / 2);
  v = both("gpu-benchmark");
  if (v && Math.abs(pct(v[0], v[1])) >= 10)
    add("gpu-benchmark", v[1] > v[0], `Graphics ${Math.abs(pct(v[0], v[1]))}% ${v[1] > v[0] ? "faster" : "slower"} in 3DMark Wild Life Extreme (${v[0].toLocaleString("en-US")} → ${v[1].toLocaleString("en-US")}).`, Math.abs(pct(v[0], v[1])));
  v = both("sustained-performance");
  if (v && Math.abs(v[1] - v[0]) >= 8) add("sustained-performance", v[1] > v[0], `Keeps ${v[1]}% of its graphics peak under a long stress test, vs ${v[0]}%.`, Math.abs(v[1] - v[0]));
  v = both("cpu-benchmark");
  if (v && Math.abs(pct(v[0], v[1])) >= 10)
    add("cpu-benchmark", v[1] > v[0], `Processor ${Math.abs(pct(v[0], v[1]))}% ${v[1] > v[0] ? "faster" : "slower"} in Geekbench 6 multi-core.`, Math.abs(pct(v[0], v[1])));
  v = both("display-size");
  if (v && Math.abs(v[1] - v[0]) >= 0.15) add("display-size", v[1] > v[0], `Screen ${v[0]}″ → ${v[1]}″.`, 20 * Math.abs(v[1] - v[0]));
  v = both("ram");
  if (v && v[0] !== v[1]) add("ram", v[1] > v[0], `RAM ${v[0]}GB → ${v[1]}GB.`, 3 * Math.abs(v[1] - v[0]));
  v = both("base-storage");
  if (v && v[0] !== v[1]) add("base-storage", v[1] > v[0], `Base storage ${v[0]}GB → ${v[1]}GB.`, Math.abs(v[1] - v[0]) / 8);
  const sa = supportOf(from);
  const sb = supportOf(to);
  if (sa && sb && sa.untilYear !== sb.untilYear)
    add("software-support-years", sb.untilYear > sa.untilYear, `Updates promised until about ${sb.until}, vs ${sa.until}.`, 15 * Math.abs(sb.untilYear - sa.untilYear));
  v = both("independent-endurance");
  if (v && Math.abs(v[1] - v[0]) >= 0.5)
    add("independent-endurance", v[1] > v[0], `About ${hm(Math.abs(v[1] - v[0]))} ${v[1] > v[0] ? "more" : "less"} in GSMArena's Active Use battery test (${hm(v[0])} → ${hm(v[1])}).`, 25 * Math.abs(v[1] - v[0]));
  v = both("battery-capacity");
  if (v && Math.abs(pct(v[0], v[1])) >= 5) add("battery-capacity", v[1] > v[0], `Battery ${v[0].toLocaleString("en-US")} → ${v[1].toLocaleString("en-US")}mAh.`, Math.abs(pct(v[0], v[1])) / 2);
  v = both("wired-charging");
  if (v && v[0] !== v[1]) add("wired-charging", v[1] > v[0], `Wired charging ${v[0]}W → ${v[1]}W.`, Math.abs(v[1] - v[0]) / 2);
  v = both("wireless-charging");
  if (v && v[0] !== v[1]) add("wireless-charging", v[1] > v[0], v[0] === 0 ? `Gains ${v[1]}W wireless charging.` : v[1] === 0 ? "Loses wireless charging." : `Wireless charging ${v[0]}W → ${v[1]}W.`, Math.abs(v[1] - v[0]) / 2);
  for (const k of Object.keys(LEVEL_ORDER) as FactorKey[]) {
    const a = counted(from, k);
    const b = counted(to, k);
    const order = LEVEL_ORDER[k]!;
    if (typeof a !== "string" || typeof b !== "string" || a === b) continue;
    const def = FACTORS[k].rubric;
    if (def.kind !== "levels") continue;
    add(k, order.indexOf(b) > order.indexOf(a), `${FACTORS[k].name}: ${def.levels[a].label.toLowerCase()} → ${def.levels[b].label.toLowerCase()}.`, 10 * Math.abs(order.indexOf(b) - order.indexOf(a)));
  }
  return out.sort((x, y) => y.size - x.size).map(({ size: _s, ...c }) => c);
}

export function upgrade(from: PhoneData, to: PhoneData) {
  const a = scorePhone(from);
  const b = scorePhone(to);
  const ids: PriorityId[] = [...CATEGORY_IDS, "travel"];
  const areas: AreaChange[] = ids.map((id) => {
    const x = a.groups[id].confident;
    const y = b.groups[id].confident;
    const tone: Tone = x === null || y === null ? "unknown" : withinMargin(x, y) ? "same" : y > x ? "gain" : "loss";
    return { id, name: GROUPS[id].name, from: x, to: y, tone };
  });
  const changes = factorChanges(from, to);
  const pa = from.pricing.launchPriceUSD;
  const pb = to.pricing.launchPriceUSD;
  return {
    areas,
    gains: changes.filter((c) => c.tone === "gain"),
    losses: changes.filter((c) => c.tone === "loss"),
    priceGap: pa !== null && pb !== null ? Math.round(pb - pa) : null,
    priceConverted: !!(from.pricing.converted || to.pricing.converted),
  };
}

// ---------- Evidence ledger ----------

export interface Unlock {
  key: FactorKey;
  name: string;
  /** Phones that would get an overall score if only this factor were measured. */
  overall: string[];
  /** Phone-areas that would reach the evidence threshold. */
  areas: number;
  /** Phones where this factor is still pending. */
  pending: number;
}

/**
 * Which single missing piece of evidence would unlock the most: for every phone and every pending factor,
 * re-run the coverage maths as if that factor were measured. Coverage never depends on the value, so no
 * figure is guessed.
 */
export function unlocks(all: PhoneData[]): Unlock[] {
  const byKey = new Map<FactorKey, Unlock>();
  for (const p of all) {
    const s = scorePhone(p);
    const pendingKeys = new Set<FactorKey>();
    for (const id of CATEGORY_IDS) for (const f of s.groups[id].factors) if (!f.counted) pendingKeys.add(f.key);
    for (const key of pendingKeys) {
      let areas = 0;
      let ready = 0;
      for (const id of CATEGORY_IDS) {
        const g = s.groups[id];
        const total = g.factors.reduce((t, f) => t + f.weight, 0);
        const have = g.factors.filter((f) => f.counted || f.key === key).reduce((t, f) => t + f.weight, 0);
        const ok = (100 * have) / total >= MIN_COVERAGE;
        if (ok) ready++;
        if (ok && g.confident === null) areas++;
      }
      const u = byKey.get(key) ?? { key, name: FACTORS[key].name, overall: [], areas: 0, pending: 0 };
      u.pending++;
      u.areas += areas;
      if (s.overall === null && ready === CATEGORY_IDS.length) u.overall.push(p.identity.model);
      byKey.set(key, u);
    }
  }
  return [...byKey.values()]
    .filter((u) => u.key !== "ai-benchmark")
    .sort((a, b) => b.overall.length - a.overall.length || b.areas - a.areas || b.pending - a.pending);
}
