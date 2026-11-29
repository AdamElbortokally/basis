// Price-history chart geometry (lib/price-chart.ts).
import assert from "node:assert/strict";
import { CHART_MIN_DAYS, priceTrack } from "../lib/price-chart.ts";
import type { LocalPrice } from "../lib/prices.ts";

const at = (checked: string, price: number): LocalPrice => ({ slug: "x", market: "EG", store: "S", url: "https://s.example/x", price, currency: "EGP", variant: "256 GB", inStock: true, checked } as LocalPrice);

// Too few days: no chart. Several readings on one day count once.
assert.equal(priceTrack([at("2026-11-01", 100), at("2026-11-02", 90)]), null);
assert.equal(priceTrack([at("2026-11-01", 100), at("2026-11-01", 100), at("2026-11-02", 90)]), null);
assert.equal(CHART_MIN_DAYS, 3);

// Step line in a 100 × 20 box with no padding: higher price higher up, time to scale.
const t = priceTrack([at("2026-11-01", 200), at("2026-11-02", 200), at("2026-11-05", 100)], 100, 20, 0)!;
assert.equal(t.days, 3);
assert.deepEqual([t.low, t.high, t.flat], [100, 200, false]);
assert.deepEqual(t.points.map((p) => [p.x, p.y]), [[0, 0], [25, 0], [100, 20]]);
assert.equal(t.path, "M0 0 H25 H100 V20");
assert.deepEqual(t.gaps, []);
assert.deepEqual([t.first, t.last], ["2026-11-01", "2026-11-05"]);

// The last reading of a day wins, whatever order the input is in.
const d = priceTrack([at("2026-11-03", 80), at("2026-11-01", 100), at("2026-11-02", 90), at("2026-11-03", 70)], 100, 20, 0)!;
assert.equal(d.points[2].price, 70);

// A small change stays small: 3,499 to 3,399 SAR (3%) moves the line about 29% of the height, not all of it.
const s3 = priceTrack([at("2026-11-01", 3499), at("2026-11-02", 3499), at("2026-11-03", 3399)], 100, 100, 0)!;
assert.ok(s3.points[2].y - s3.points[0].y > 25 && s3.points[2].y - s3.points[0].y < 32);

// A flat series sits mid-height.
const f = priceTrack([at("2026-11-01", 100), at("2026-11-02", 100), at("2026-11-03", 100)], 100, 20, 0)!;
assert.equal(f.flat, true);
assert.ok(f.points.every((p) => p.y === 10));
assert.equal(f.path, "M0 10 H50 H100");

// A gap longer than 7 days is not drawn solid: the path restarts and the gap is listed.
const g = priceTrack([at("2026-10-25", 100), at("2026-10-28", 100), at("2026-11-24", 90), at("2026-11-25", 90)], 100, 20, 0)!;
assert.equal(g.gaps.length, 1);
assert.deepEqual([g.gaps[0].from, g.gaps[0].to], ["2026-10-28", "2026-11-24"]);
assert.match(g.path, /^M0 0 H\d+(\.\d)? M\d+(\.\d)? 20 H100$/);
// Exactly 7 days apart is still one stretch.
assert.equal(priceTrack([at("2026-11-01", 1), at("2026-11-08", 1), at("2026-11-09", 1)])!.gaps.length, 0);

console.log("✓ price chart: step line, one reading per day, gaps over 7 days left undrawn");
