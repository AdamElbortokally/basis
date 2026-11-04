// Tests for the shortlist's pure logic (lib/shortlist.ts). Run with: npm run test:shortlist (part of npm run build).
import assert from "node:assert/strict";
import { MAX_SHORTLIST, addToShortlist, parseShortlist, removeFromShortlist, shortlistPairs, toggleShortlist } from "../lib/shortlist.ts";

let n = 0;
const test = (name: string, fn: () => void) => {
  fn();
  n++;
  if (process.argv.includes("-v")) console.log(`  ✓ ${name}`);
};

test("parse: empty, null and junk give an empty list", () => {
  for (const x of [null, undefined, "", "not json", "{}", "42", "null", '"a"']) assert.deepEqual(parseShortlist(x), []);
});
test("parse: keeps valid slugs in order, drops duplicates and non-strings", () => {
  assert.deepEqual(parseShortlist('["a-b","c",1,null,"a-b","D e","../x"]'), ["a-b", "c"]);
});
test("parse: capped at the limit", () => {
  const many = Array.from({ length: 10 }, (_, i) => `p${i}`);
  assert.deepEqual(parseShortlist(JSON.stringify(many)), many.slice(0, MAX_SHORTLIST));
});
test("add: appends, ignores a repeat, rejects a bad slug", () => {
  let r = addToShortlist([], "one");
  assert.deepEqual(r, { list: ["one"], ok: true });
  r = addToShortlist(r.list, "one");
  assert.deepEqual(r, { list: ["one"], ok: true });
  assert.equal(addToShortlist(["one"], "Bad Slug").ok, false);
});
test("add: refuses the seventh phone and leaves the list unchanged", () => {
  let list: string[] = [];
  for (let i = 0; i < MAX_SHORTLIST; i++) list = addToShortlist(list, `p${i}`).list;
  assert.equal(list.length, MAX_SHORTLIST);
  const r = addToShortlist(list, "extra");
  assert.equal(r.ok, false);
  assert.equal(r.reason, "full");
  assert.deepEqual(r.list, list);
});
test("remove: drops only that phone; absent is a no-op", () => {
  assert.deepEqual(removeFromShortlist(["a", "b", "c"], "b"), ["a", "c"]);
  assert.deepEqual(removeFromShortlist(["a"], "z"), ["a"]);
});
test("toggle: saves then unsaves, and a full list can still unsave", () => {
  const on = toggleShortlist([], "a");
  assert.deepEqual(on.list, ["a"]);
  assert.deepEqual(toggleShortlist(on.list, "a").list, []);
  const full = Array.from({ length: MAX_SHORTLIST }, (_, i) => `p${i}`);
  assert.equal(toggleShortlist(full, "p0").list.length, MAX_SHORTLIST - 1);
});
test("pairs: every pair among the first three", () => {
  assert.deepEqual(shortlistPairs(["a"]), []);
  assert.deepEqual(shortlistPairs(["a", "b"]), [["a", "b"]]);
  assert.deepEqual(shortlistPairs(["a", "b", "c", "d"]), [["a", "b"], ["a", "c"], ["b", "c"]]);
});

console.log(`shortlist: ${n} tests passed`);
