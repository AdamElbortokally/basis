// Tests for the change-log helpers behind phone-page score history, the /changes/ filter and the
// per-phone feeds. Run with: npm run test:changes (part of npm run build).
import assert from "node:assert/strict";
import { CHANGELOG } from "../data/changelog.ts";
import type { ChangeEntry } from "../lib/changelog.ts";
import { changesFeed, feedPath } from "../lib/changes-feed.ts";
import { changesForPhone, historyOf } from "../lib/changelog-text.ts";
import { filterQuery, isActive, matches, parseFilter, searchText } from "../lib/changes-filter.ts";
import { phones } from "../data/phones/index.ts";
import { scoreHistory } from "../lib/score-history.ts";

let n = 0;
const test = (name: string, fn: () => void) => {
  fn();
  n++;
  if (process.argv.includes("-v")) console.log(`  ✓ ${name}`);
};

const mv = (to: number | null, from: number | null = null) => [{ field: "overall" as const, from, to }];
const added = (date: string, phone: string, to: number | null): ChangeEntry => ({ type: "added", date, phone, name: phone, scores: to === null ? [] : mv(to) });
const evidence = (date: string, phone: string, from: number | null, to: number | null): ChangeEntry => ({ type: "evidence", date, phone, name: phone, factors: [], scores: mv(to, from) });
const method = (date: string, rows: Record<string, [number | null, number | null]>): ChangeEntry => ({
  type: "method",
  date,
  note: null,
  phones: Object.entries(rows).map(([phone, [from, to]]) => ({ phone, name: phone, scores: mv(to, from) })),
});
const log = (...entries: ChangeEntry[]) => entries.map((entry, i) => ({ entry, id: `e${i}` }));

test("history starts at a pending new phone and follows real overall moves", () => {
  const h = scoreHistory(log(added("2026-10-25", "a", null), evidence("2026-11-03", "a", null, 8)), "a", []);
  assert.deepEqual(h.map((p) => [p.date, p.overall]), [["2026-10-25", null], ["2026-11-03", 8]]);
  assert.deepEqual(h.map((p) => p.id), ["e0", "e1"]);
});

test("history ignores other phones, removed entries and changes that leave the overall alone", () => {
  const l = log(added("2026-10-23", "a", 7), added("2026-10-23", "b", 5), { type: "evidence", date: "2026-10-24", phone: "a", name: "a", factors: [], scores: [{ field: "gaming", from: 1, to: 2 }] }, evidence("2026-10-25", "a", 7, 7.4));
  assert.deepEqual(scoreHistory(l, "a", []).map((p) => p.overall), [7, 7.4]);
  assert.deepEqual(scoreHistory(l, "b", []), []);
});

test("history uses method entries for the phone's own move, and can fall back to pending", () => {
  const l = log(added("2026-10-23", "a", 7), method("2026-10-24", { a: [7, 6.5], b: [4, 5] }), evidence("2026-10-25", "a", 6.5, null));
  assert.deepEqual(scoreHistory(l, "a", []).map((p) => p.overall), [7, 6.5, null]);
  assert.equal(scoreHistory(l, "a", [])[1].entry.type, "method");
});

test("one point, or none, is not a history", () => {
  assert.deepEqual(scoreHistory(log(added("2026-10-23", "a", 7)), "a", []), []);
  assert.deepEqual(scoreHistory([], "a", []), []);
  assert.deepEqual(scoreHistory(log(added("2026-10-23", "a", null)), "a", []), []);
});

test("the real log gives only dated, ordered points, each backed by a logged overall move", () => {
  for (const p of phones) {
    const slug = p.identity.slug;
    const h = historyOf(slug);
    assert.ok(h.length === 0 || h.length >= 2, slug);
    h.forEach((pt, i) => {
      if (i) assert.ok(pt.date >= h[i - 1].date, `${slug} out of order`);
      assert.ok(pt.entry.type !== "removed");
    });
  }
});

test("parseFilter reads types and search, ignoring anything unknown", () => {
  assert.deepEqual(parseFilter(""), { kinds: [], q: "" });
  assert.deepEqual(parseFilter("?type=method,bogus,added&q=%20Pixel%20%20Pro "), { kinds: ["added", "method"], q: "pixel pro" });
  assert.equal(parseFilter(`?q=${"x".repeat(500)}`).q.length, 80);
});

test("filterQuery round-trips and is empty when nothing is filtered", () => {
  assert.equal(filterQuery({ kinds: [], q: "" }), "");
  assert.equal(filterQuery({ kinds: ["method", "added"], q: "" }), "?type=added%2Cmethod");
  for (const f of [{ kinds: ["evidence" as const], q: "galaxy s26" }, { kinds: [], q: "a&b=c" }]) assert.deepEqual(parseFilter(filterQuery(f)), f);
  assert.equal(isActive({ kinds: [], q: "" }), false);
  assert.equal(isActive({ kinds: [], q: "x" }), true);
});

test("matches needs the right type and every typed word among the entry's phones", () => {
  const text = searchText(method("2026-10-24", { "pixel-10-pro": [1, 2], "galaxy-s26": [1, 2] }));
  assert.ok(matches({ kinds: [], q: "" }, "method", text));
  assert.ok(matches({ kinds: ["method"], q: "pixel galaxy" }, "method", text));
  assert.ok(matches({ kinds: [], q: "pixel-10" }, "added", text));
  assert.ok(!matches({ kinds: ["added"], q: "" }, "method", text));
  assert.ok(!matches({ kinds: [], q: "iphone" }, "method", text));
});

test("every entry type is a filterable kind", () => {
  const kinds = new Set(parseFilter("?type=added,evidence,method,removed").kinds);
  for (const e of CHANGELOG) assert.ok(kinds.has(e.type), e.type);
});

test("a phone's feed holds exactly its entries, and a method entry shows only that phone", () => {
  for (const p of phones) {
    const slug = p.identity.slug;
    const mine = changesForPhone(slug);
    for (const { entry } of mine) if (entry.type === "method") assert.deepEqual(entry.phones.map((x) => x.phone), [slug]);
    for (const locale of ["en", "ar"] as const) {
      const xml = changesFeed(locale, slug);
      assert.equal((xml.match(/<item>/g) ?? []).length, Math.min(mine.length, 100), `${locale} ${slug}`);
      assert.ok(xml.includes(feedPath(slug)), slug);
    }
  }
});

test("a feed for an unknown phone is an error, not an empty feed", () => {
  assert.throws(() => changesFeed("en", "no-such-phone"));
});

console.log(`✓ changes: ${n} tests passed`);

// Scale break: a history starts at the latest method change that changed what the number means.
{
  const e = (date: string, to: number): { entry: ChangeEntry; id: string } => ({ entry: { type: "evidence", date, phone: "a", name: "A", scores: [{ field: "overall", from: null, to }], evidence: [] } as unknown as ChangeEntry, id: date });
  const l = [e("2026-10-25", 7.1), e("2026-11-05", 2.4), e("2026-11-20", 2.9)];
  assert.deepEqual(scoreHistory(l, "a").map((p) => p.overall), [2.4, 2.9]);
  assert.deepEqual(scoreHistory([e("2026-10-25", 7.1), e("2026-11-05", 2.4)], "a"), []);
}
