// The wall around data/reported.ts: figures Basis has NOT verified may be shown on a phone page with a label,
// and must never reach a score, Find My Phone, a ranking, a comparison or the files other tools read.
// Run with: npm run test:reported (part of npm run build). scripts/check-out.ts checks the built pages.
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { phones } from "../data/phones/index.ts";
import { reported } from "../data/reported.ts";
import { evidenceFile } from "../lib/evidence-file.ts";
import { matcherPhones } from "../lib/phones.ts";
import { reportedFor, reportedText } from "../lib/reported.ts";
import { classStanding, rankScore, scorePhone } from "../lib/scoring.ts";
import { compare } from "../lib/compare.ts";
import { FACTOR_KEYS, type FactorKey } from "../lib/types.ts";

let n = 0;
const test = (name: string, fn: () => void) => {
  fn();
  n++;
  if (process.argv.includes("-v")) console.log(`  ✓ ${name}`);
};

const ROOT = fileURLToPath(new URL("..", import.meta.url));
/** Path from the project folder with forward slashes, so the check reads the same on Windows. */
const fromRoot = (p: string) => relative(ROOT, p).replaceAll("\\", "/");
const today = new Date().toISOString().slice(0, 10);
const rows = Object.entries(reported).flatMap(([slug, figures]) => Object.entries(figures).map(([key, figure]) => ({ slug, key: key as FactorKey, figure: figure! })));

test("every figure belongs to a published phone and a fact that is still Data pending", () => {
  assert.ok(rows.length > 0);
  for (const { slug, key } of rows) {
    const phone = phones.find((p) => p.identity.slug === slug);
    assert.ok(phone, `${slug} is not a phone on Basis`);
    assert.ok(FACTOR_KEYS.includes(key), `${slug}: ${key} is not a factor`);
    assert.equal(phone.factors[key]?.evidence, "Data pending", `${slug} ${key} now has evidence: delete its line in data/reported.ts`);
  }
});

test("every figure names its site, a secure link on that page and the day it was read", () => {
  for (const { slug, key, figure } of rows) {
    const at = `${slug} ${key}`;
    assert.ok(figure.value.trim() && figure.by.trim(), at);
    assert.equal(new URL(figure.url).protocol, "https:", at);
    assert.ok(new URL(figure.url).pathname.length > 1, `${at}: link to the page, not the site's front page`);
    assert.match(figure.checked, /^\d{4}-\d{2}-\d{2}$/, at);
    assert.ok(figure.checked <= today, `${at}: dated in the future`);
    assert.ok(figure.kind === "database" || figure.kind === "test", at);
    assert.equal(!!figure.test, figure.kind === "test", `${at}: a test needs its name, a database figure has none`);
  }
});

test("no figure contradicts the manufacturer's own security-update promise", () => {
  for (const { slug, key, figure } of rows) {
    const claimed = figure.value.match(/security (\d+) years/)?.[1];
    const promised = phones.find((p) => p.identity.slug === slug)!.factors[key]?.value.match(/\((\d+) years of security updates\)/)?.[1];
    if (claimed && promised) assert.equal(claimed, promised, `${slug}: the brand promises ${promised} years, ${figure.by} says ${claimed}`);
  }
});

test("every figure reads as plain words in both languages, with its numbers unchanged", () => {
  const digits = (s: string) => (s.replace(/,/g, "").match(/\d+(\.\d+)?/g) ?? []).map(Number);
  for (const { slug, key, figure } of rows) {
    const at = `${slug} ${key}: ${figure.value}`;
    const en = reportedText("en", key, figure.value);
    const ar = reportedText("ar", key, figure.value);
    for (const s of [en, ar]) assert.ok(s.trim() && !/vapor-chamber|^none$|\(OS|undefined|NaN|[{}]/.test(s), `${at} → ${s}`);
    if (/^(none|vapor-chamber)$/.test(figure.value)) assert.match(ar, /[\u0600-\u06FF]/, at);
    // "4K" is added by the frame-rate wording and the support line drops its repeated headline number.
    const allowed = new Set([...digits(figure.value), 4]);
    for (const s of [en, ar]) for (const d of digits(s)) assert.ok(allowed.has(d), `${at} → ${s} (new number ${d})`);
  }
});

test("only the evidence table on a phone page can read the figures", () => {
  const files = (dir: string): string[] =>
    readdirSync(dir).flatMap((f) => {
      const p = join(dir, f);
      if (f === "node_modules" || f.startsWith(".")) return [];
      if (statSync(p).isDirectory()) return files(p);
      return /\.(ts|tsx|mts|mjs|js)$/.test(f) ? [p] : [];
    });
  const importers = new Map<string, string[]>();
  for (const dir of ["app", "components", "data", "lib", "scripts", "supabase", "views"])
    for (const file of files(join(ROOT, dir)))
      for (const m of readFileSync(file, "utf8").matchAll(/(?:from\s*|import\s*\(?\s*)["'](\.[^"']+)["']/g)) {
        const target = fromRoot(resolve(dirname(file), m[1])).replace(/\.(tsx?|mjs|js)$/, "");
        importers.set(target, [...(importers.get(target) ?? []), fromRoot(file)]);
      }
  const who = (target: string) => [...new Set(importers.get(target) ?? [])].sort();
  assert.deepEqual(who("data/reported"), ["lib/reported.ts", "scripts/check-out.ts", "scripts/test-reported.ts"]);
  assert.deepEqual(who("lib/reported"), ["components/Reported.tsx", "scripts/check-out.ts", "scripts/test-reported.ts"]);
  assert.deepEqual(who("components/Reported"), ["components/Scores.tsx"]);
  const scores = readFileSync(join(ROOT, "components/Scores.tsx"), "utf8");
  const uses = [...scores.matchAll(/<ReportedLine\b/g)].map((m) => m.index!);
  assert.equal(uses.length, 1, "Scores.tsx shows the figures in one place");
  assert.ok(uses[0] > scores.indexOf("export function EvidenceTable") && uses[0] < scores.indexOf("export function GroupMeter"), "that place is EvidenceTable");
});

test("changing or removing every figure changes no score, ranking, comparison or exported file", () => {
  const picture = () =>
    JSON.stringify({
      scores: phones.map((p) => scorePhone(p)),
      standing: phones.map((p) => classStanding(p, phones)),
      ranks: phones.map((p) => Object.values(scorePhone(p).groups).map((g) => rankScore(g))),
      compare: phones.slice(1).map((p, i) => compare(phones[i], p, "en")),
      matcher: matcherPhones,
      evidence: evidenceFile(phones, "test"),
    });
  const before = picture();
  const saved = structuredClone(reported);
  try {
    for (const figures of Object.values(reported)) for (const f of Object.values(figures)) f!.value = "999999";
    assert.equal(picture(), before, "an absurd reported figure moved something");
    for (const slug of Object.keys(reported)) delete reported[slug];
    assert.equal(picture(), before, "removing the reported figures moved something");
  } finally {
    Object.assign(reported, saved);
  }
  for (const { figure } of rows) if (figure.kind === "database") assert.ok(!before.includes(figure.url), `${figure.url} is in the scored or exported data`);
});

test("a figure is offered only while the fact is Data pending", () => {
  const { slug, key } = rows[0];
  const phone = phones.find((p) => p.identity.slug === slug)!;
  assert.ok(reportedFor(slug, key, phone.factors[key]));
  assert.equal(reportedFor(slug, key, { ...phone.factors[key]!, evidence: "Official specification" }), null);
  assert.equal(reportedFor("no-such-phone", key, phone.factors[key]), null);
});

console.log(`reported figures: ${n} tests passed (${rows.length} figures on ${Object.keys(reported).length} phones, none scored)`);
