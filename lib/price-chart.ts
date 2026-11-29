// The price-history chart on a phone page: one official store, one configuration, every daily reading.
//
// Pure geometry, no drawing: PriceChart.tsx turns this into an inline SVG on the server, so the chart costs
// no JavaScript and works without it. Prices change in steps (a store sets a price and keeps it), so the line
// is a step line: flat until the day a new price was seen. Time runs to scale, so a gap in the readings looks
// like one. A gap longer than DROP_MAX_GAP_DAYS (lib/prices.ts) is drawn dashed and named in the caption:
// Basis did not read the store then, so it never draws a price it did not see.
import { DROP_MAX_GAP_DAYS, type LocalPrice } from "./prices.ts";

export interface PricePoint {
  day: string;
  price: number;
  x: number;
  y: number;
}

export interface PriceTrack {
  /** Solid step segments, as SVG path data (one "M…" run per stretch without a long gap). */
  path: string;
  /** Stretches with no readings, longer than DROP_MAX_GAP_DAYS, as dashed lines. */
  gaps: { from: string; to: string; x1: number; y1: number; x2: number; y2: number }[];
  points: PricePoint[];
  first: string;
  last: string;
  low: number;
  high: number;
  /** Distinct days with a reading. */
  days: number;
  /** The price never changed over the readings. */
  flat: boolean;
}

/** A chart needs readings on at least this many different days. */
export const CHART_MIN_DAYS = 3;
/** The vertical scale covers at least this share of the highest price. */
export const MIN_SPAN = 0.1;

const r1 = (n: number) => Math.round(n * 10) / 10;
const dayNo = (d: string) => Date.parse(`${d}T00:00:00Z`) / 86_400_000;

/**
 * Lays out a price series (oldest first, as priceSeries returns it) in a w × h box with `pad` units of room
 * on every side for the end dots. One reading per day: the last one read that day. null when the readings
 * cover fewer than CHART_MIN_DAYS days.
 */
export function priceTrack(series: LocalPrice[], w = 320, h = 64, pad = 4): PriceTrack | null {
  const byDay = new Map<string, number>();
  for (const s of [...series].sort((a, b) => a.checked.localeCompare(b.checked))) byDay.set(s.checked, s.price);
  const days = [...byDay.keys()];
  if (days.length < CHART_MIN_DAYS) return null;
  const prices = [...byDay.values()];
  const low = Math.min(...prices);
  const high = Math.max(...prices);
  const t0 = dayNo(days[0]);
  const dayspan = dayNo(days[days.length - 1]) - t0;
  // Higher prices sit higher. The scale spans at least MIN_SPAN of the top price, centred on the readings, so a
  // 3% change looks like 3% and not like a crash. A flat series sits in the middle.
  const span = Math.max(high - low, high * MIN_SPAN);
  const top = (high + low) / 2 + span / 2;
  const y = (p: number) => r1(high === low ? h / 2 : pad + ((top - p) / span) * (h - 2 * pad));
  const points: PricePoint[] = days.map((day) => ({ day, price: byDay.get(day)!, x: r1(pad + ((dayNo(day) - t0) / dayspan) * (w - 2 * pad)), y: y(byDay.get(day)!) }));
  const gaps: PriceTrack["gaps"] = [];
  let path = `M${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    if (dayNo(b.day) - dayNo(a.day) > DROP_MAX_GAP_DAYS) {
      gaps.push({ from: a.day, to: b.day, x1: a.x, y1: a.y, x2: b.x, y2: b.y });
      path += ` M${b.x} ${b.y}`;
    } else path += ` H${b.x}${b.y === a.y ? "" : ` V${b.y}`}`;
  }
  return { path, gaps, points, first: days[0], last: days[days.length - 1], low, high, days: days.length, flat: low === high };
}
