// Derived reads used by the Upgrade check, phone pages and the Evidence ledger.
// Everything here is computed from factor evidence and lib/scoring.ts — nothing is typed by hand,
// and a factor that isn't counted (pending, unverified) is never used.
import { t, type Locale } from "./i18n.ts";
import { formatMonth } from "./dates.ts"; // not ./phones.ts: that would ship the whole catalogue to the browser
import { FACTORS, GROUPS } from "./rubrics.ts";
import { MARGIN, withinMargin } from "./compare.ts";
import { MIN_COVERAGE, scoreFactor, scorePhone } from "./scoring.ts";
import type { CategoryId, FactorKey, PhoneData, PriorityId } from "./types.ts";
import { CATEGORY_IDS } from "./types.ts";

/** Same margin as comparisons: closer than this is too close to call. */
export { MARGIN };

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
export function supportOf(p: PhoneData, locale: Locale = "en"): Support | null {
  const years = num(p, "software-support-years");
  if (years === null) return null;
  const [y, m] = p.identity.released.split("-").map(Number);
  const untilYear = y + years;
  const price = p.pricing.launchPriceUSD;
  return {
    years,
    until: formatMonth(`${untilYear}-${String(m).padStart(2, "0")}`, locale),
    untilYear,
    perYear: price === null ? null : Math.round(price / years),
    converted: !!p.pricing.converted,
  };
}

/**
 * True when the maker promises security updates in writing but no number of system upgrades, so there is no support
 * date to estimate, yet "no written promise" would be wrong. Reads the recorded value, English or Arabic.
 */
export function securityOnly(p: PhoneData): boolean {
  return num(p, "software-support-years") === null && /security (updates|support)|(تحديثات|دعم) (ال)?أمان|دعم أمني/.test(p.factors["software-support-years"]?.value ?? "");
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
    // `solid`: confident and not thin, the only kind of score that may decide a comparison.
    const mine = own.groups[area].solid;
    if (mine === null) continue;
    const match = others
      .filter(({ s }) => s.groups[area].solid !== null && ((s.groups[area].solid as number) >= mine || withinMargin(s.groups[area].solid as number, mine)))
      .sort((a, b) => (a.o.pricing.launchPriceUSD as number) - (b.o.pricing.launchPriceUSD as number))[0];
    if (match)
      out.push({
        area,
        phone: match.o,
        score: match.s.groups[area].solid as number,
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
export const sensor = (x: number, locale: Locale) =>
  x >= 0.995 ? t(locale, "1-inch") : t(locale, "1/{n}-inch", { n: (1 / x).toFixed(2).replace(/\.?0+$/, "") });
const hm = (h: number, locale: Locale) =>
  t(locale, "{h}h {m}m", { h: String(Math.floor(h)), m: String(Math.round((h % 1) * 60)).padStart(2, "0") });
const LEVEL_ORDER: Partial<Record<FactorKey, string[]>> = {
  "pro-video-formats": ["none", "log", "log-and-raw"],
  "esim-support": ["physical-only", "esim-only", "physical-and-esim"],
  "satellite-messaging": ["none", "emergency-only", "messaging"],
  "cooling-design": ["graphite", "vapor-chamber"],
};

/** Concrete, plain-language differences between two phones, from counted factors only. Biggest first within gains and losses. */
export function factorChanges(from: PhoneData, to: PhoneData, locale: Locale = "en"): Change[] {
  const T = (en: string, vars?: Record<string, string | number>) => t(locale, en, vars);
  const S = String;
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
    add(
      "main-sensor-size",
      area > 0,
      T(area > 0 ? "Main camera sensor {a} → {b}: about {p}% more light-gathering area." : "Main camera sensor {a} → {b}: about {p}% less light-gathering area.", {
        a: sensor(v[0], locale),
        b: sensor(v[1], locale),
        p: S(Math.abs(area)),
      }),
      Math.abs(area),
    );
  }
  v = both("telephoto-optical-zoom");
  if (v && v[0] !== v[1]) {
    const text =
      v[0] <= 1
        ? T("Gains a {x}× optical telephoto (none before).", { x: S(v[1]) })
        : v[1] <= 1
          ? T("Loses its {x}× optical telephoto.", { x: S(v[0]) })
          : T("Longest optical zoom {a}× → {b}×.", { a: S(v[0]), b: S(v[1]) });
    add("telephoto-optical-zoom", v[1] > v[0], text, 60 * Math.abs(v[1] - v[0]));
  }
  v = both("ultrawide-resolution");
  if (v && v[0] !== v[1])
    add(
      "ultrawide-resolution",
      v[1] > v[0],
      v[0] === 0 ? T("Gains a {x}MP ultra-wide.", { x: S(v[1]) }) : v[1] === 0 ? T("Loses its ultra-wide camera.") : T("Ultra-wide {a}MP → {b}MP.", { a: S(v[0]), b: S(v[1]) }),
      Math.abs(v[1] - v[0]),
    );
  v = both("max-4k-framerate");
  if (v && v[0] !== v[1])
    add(
      "max-4k-framerate",
      v[1] > v[0],
      T(v[1] >= 120 ? "Highest 4K frame rate {a}fps → {b}fps (smooth 4K slow motion)." : "Highest 4K frame rate {a}fps → {b}fps.", { a: S(v[0]), b: S(v[1]) }),
      Math.abs(v[1] - v[0]),
    );
  v = both("display-refresh-rate");
  if (v && v[0] !== v[1]) add("display-refresh-rate", v[1] > v[0], T("Screen refresh {a}Hz → {b}Hz.", { a: S(v[0]), b: S(v[1]) }), Math.abs(v[1] - v[0]) / 2);
  v = both("gpu-benchmark");
  if (v && Math.abs(pct(v[0], v[1])) >= 10)
    add(
      "gpu-benchmark",
      v[1] > v[0],
      T(v[1] > v[0] ? "Graphics {p}% faster in 3DMark Wild Life Extreme ({a} → {b})." : "Graphics {p}% slower in 3DMark Wild Life Extreme ({a} → {b}).", {
        p: S(Math.abs(pct(v[0], v[1]))),
        a: v[0],
        b: v[1],
      }),
      Math.abs(pct(v[0], v[1])),
    );
  v = both("sustained-performance");
  if (v && Math.abs(v[1] - v[0]) >= 8)
    add("sustained-performance", v[1] > v[0], T("Keeps {b}% of its graphics peak under a long stress test, vs {a}%.", { a: S(v[0]), b: S(v[1]) }), Math.abs(v[1] - v[0]));
  v = both("cpu-benchmark");
  if (v && Math.abs(pct(v[0], v[1])) >= 10)
    add(
      "cpu-benchmark",
      v[1] > v[0],
      T(v[1] > v[0] ? "Processor {p}% faster in Geekbench 6 multi-core." : "Processor {p}% slower in Geekbench 6 multi-core.", { p: S(Math.abs(pct(v[0], v[1]))) }),
      Math.abs(pct(v[0], v[1])),
    );
  v = both("display-size");
  if (v && Math.abs(v[1] - v[0]) >= 0.15) add("display-size", v[1] > v[0], T("Screen {a}″ → {b}″.", { a: S(v[0]), b: S(v[1]) }), 20 * Math.abs(v[1] - v[0]));
  v = both("ram");
  if (v && v[0] !== v[1]) add("ram", v[1] > v[0], T("RAM {a}GB → {b}GB.", { a: S(v[0]), b: S(v[1]) }), 3 * Math.abs(v[1] - v[0]));
  v = both("base-storage");
  if (v && v[0] !== v[1]) add("base-storage", v[1] > v[0], T("Base storage {a}GB → {b}GB.", { a: S(v[0]), b: S(v[1]) }), Math.abs(v[1] - v[0]) / 8);
  const sa = supportOf(from, locale);
  const sb = supportOf(to, locale);
  if (sa && sb && sa.untilYear !== sb.untilYear)
    add("software-support-years", sb.untilYear > sa.untilYear, T("Updates promised until about {b}, vs {a}.", { a: sa.until, b: sb.until }), 15 * Math.abs(sb.untilYear - sa.untilYear));
  v = both("independent-endurance");
  if (v && Math.abs(v[1] - v[0]) >= 0.5)
    add(
      "independent-endurance",
      v[1] > v[0],
      T(v[1] > v[0] ? "About {d} more in GSMArena's Active Use battery test ({a} → {b})." : "About {d} less in GSMArena's Active Use battery test ({a} → {b}).", {
        d: hm(Math.abs(v[1] - v[0]), locale),
        a: hm(v[0], locale),
        b: hm(v[1], locale),
      }),
      25 * Math.abs(v[1] - v[0]),
    );
  v = both("battery-capacity");
  if (v && Math.abs(pct(v[0], v[1])) >= 5) add("battery-capacity", v[1] > v[0], T("Battery {a} → {b}mAh.", { a: v[0], b: v[1] }), Math.abs(pct(v[0], v[1])) / 2);
  v = both("wired-charging");
  if (v && v[0] !== v[1]) add("wired-charging", v[1] > v[0], T("Wired charging {a}W → {b}W.", { a: S(v[0]), b: S(v[1]) }), Math.abs(v[1] - v[0]) / 2);
  v = both("wireless-charging");
  if (v && v[0] !== v[1])
    add(
      "wireless-charging",
      v[1] > v[0],
      v[0] === 0 ? T("Gains {x}W wireless charging.", { x: S(v[1]) }) : v[1] === 0 ? T("Loses wireless charging.") : T("Wireless charging {a}W → {b}W.", { a: S(v[0]), b: S(v[1]) }),
      Math.abs(v[1] - v[0]) / 2,
    );
  const low = (x: string) => (locale === "en" ? x.toLowerCase() : x);
  for (const k of Object.keys(LEVEL_ORDER) as FactorKey[]) {
    const a = counted(from, k);
    const b = counted(to, k);
    const order = LEVEL_ORDER[k]!;
    if (typeof a !== "string" || typeof b !== "string" || a === b) continue;
    const def = FACTORS[k].rubric;
    if (def.kind !== "levels") continue;
    add(
      k,
      order.indexOf(b) > order.indexOf(a),
      `${T(FACTORS[k].name)}: ${low(T(def.levels[a].label))} → ${low(T(def.levels[b].label))}.`,
      10 * Math.abs(order.indexOf(b) - order.indexOf(a)),
    );
  }
  return out.sort((x, y) => y.size - x.size).map(({ size: _s, ...c }) => c);
}

export function upgrade(from: PhoneData, to: PhoneData, locale: Locale = "en") {
  const a = scorePhone(from);
  const b = scorePhone(to);
  const ids: PriorityId[] = [...CATEGORY_IDS, "travel"];
  const areas: AreaChange[] = ids.map((id) => {
    const x = a.groups[id].confident;
    const y = b.groups[id].confident;
    const tone: Tone = x === null || y === null ? "unknown" : withinMargin(x, y) ? "same" : y > x ? "gain" : "loss";
    return { id, name: t(locale, GROUPS[id].name), from: x, to: y, tone };
  });
  const changes = factorChanges(from, to, locale);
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
    .sort((a, b) => b.overall.length - a.overall.length || b.areas - a.areas || b.pending - a.pending);
}

// ---------- What you'd give up ----------

/** The counted specs that are worse on the cheaper phone, biggest first (at most `max`). Never a guess: factorChanges uses counted evidence only. */
export function giveUps(p: PhoneData, cheaper: PhoneData, locale: Locale = "en", max = 3): Change[] {
  return factorChanges(p, cheaper, locale).filter((c) => c.tone === "loss" && c.key !== "price").slice(0, max);
}
