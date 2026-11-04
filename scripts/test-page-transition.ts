// Tests for which navigations get the page transition and which way it moves.
// Run with: npm run test:transition (part of npm run build).
import assert from "node:assert/strict";
import { PAGE_TRANSITION_INIT, planTransition, type TransitionInput } from "../lib/page-transition.ts";

let n = 0;
const test = (name: string, fn: () => void) => {
  fn();
  n++;
  if (process.argv.includes("-v")) console.log(`  ok ${name}`);
};
const base: TransitionInput = { from: "/", to: "/phones/", navType: "push", reducedMotion: false, stored: null, memory: 8, cores: 8 };
const plan = (o: Partial<TransitionInput> = {}) => planTransition({ ...base, ...o });

test("a normal link click runs, moving forward", () => assert.deepEqual(plan(), { run: true, dir: "forward" }));
test("back button moves back; forward button moves forward", () => {
  assert.deepEqual(plan({ navType: "traverse", fromIndex: 5, toIndex: 4 }), { run: true, dir: "back" });
  assert.deepEqual(plan({ navType: "traverse", fromIndex: 4, toIndex: 5 }), { run: true, dir: "forward" });
  assert.equal(plan({ navType: "traverse" }).dir, "forward"); // indexes unknown: default
});
test("reload, replace and the same page do not animate", () => {
  assert.equal(plan({ navType: "reload" }).run, false);
  assert.equal(plan({ navType: "replace" }).run, false);
  assert.equal(plan({ to: "/" }).run, false);
  assert.equal(plan({ from: "/phones", to: "/phones/" }).run, false);
});
test("reduced motion and Lite turn it off", () => {
  assert.equal(plan({ reducedMotion: true }).run, false);
  assert.equal(plan({ stored: "1" }).run, false);
});
test("Lite defaults on for low-powered devices until the visitor chooses", () => {
  assert.equal(plan({ memory: 2 }).run, false);
  assert.equal(plan({ cores: 4 }).run, false);
  assert.equal(plan({ saveData: true }).run, false);
  assert.equal(plan({ memory: 2, stored: "0" }).run, true);
});
test("switching language is a plain load; staying in Arabic animates", () => {
  assert.equal(plan({ from: "/phones/", to: "/ar/phones/" }).run, false);
  assert.equal(plan({ from: "/ar/", to: "/" }).run, false);
  assert.equal(plan({ from: "/ar/", to: "/ar/phones/" }).run, true);
  assert.equal(plan({ from: "/", to: "/archive/" }).run, true); // "/ar" prefix must not match other words
});
test("files that are not pages never animate", () => {
  for (const to of ["/changes/feed.xml", "/data/phones.json", "/icon.svg", "/robots.txt"]) assert.equal(plan({ to }).run, false, to);
  assert.equal(plan({ to: "/some/page.html" }).run, true);
});
test("the inline script embeds the same function and is valid JavaScript", () => {
  assert.ok(PAGE_TRANSITION_INIT.includes("pagereveal") && PAGE_TRANSITION_INIT.includes("pageswap"));
  new Function(PAGE_TRANSITION_INIT); // parses (not run: needs a browser)
  const src = PAGE_TRANSITION_INIT.slice(PAGE_TRANSITION_INIT.indexOf("var plan=") + 9, PAGE_TRANSITION_INIT.indexOf(";\nfunction lite"));
  const fn = new Function(`return ${src}`)() as typeof planTransition;
  assert.deepEqual(fn({ ...base, navType: "traverse", fromIndex: 3, toIndex: 2 }), { run: true, dir: "back" });
});

console.log(`page transition: ${n} tests passed`);
