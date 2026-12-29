// The comparison's spec table: every phone's facts must line up with the other phone's, with nothing lost.
import { phones } from "../data/phones/index.ts";
import { FEATURED_PAIRS } from "../data/featured-pairs.ts";
import { localizePhone } from "../lib/localize.ts";
import { compareSpecs, factsFor, FACTS, sameName, type ComparedRow } from "../lib/spec-rows.ts";
import { FACTORS } from "../lib/rubrics.ts";
import type { FactorKey, PhoneData } from "../lib/types.ts";

const errors: string[] = [];
const fail = (s: string) => errors.push(s);

// 1. Every row name is mapped to the facts it states, so a new phone cannot bring half-empty rows back.
for (const p of phones)
  for (const r of p.specs) if (!factsFor(r)) fail(`${p.identity.slug}: "${r.group} | ${r.label}" is not in LABELS in lib/spec-rows.ts. Map it to the facts it states.`);

const shape = (rows: ComparedRow[]) =>
  JSON.stringify(rows.map((r) => [r.group, r.title, ...[r.a, r.b].map((c) => c.map((x) => [x.label, x.value === null, !!x.optional]))]));

function checkSide(where: string, p: PhoneData, cells: ComparedRow["a"][]) {
  const shown = cells.flat();
  // 2. Every value the phone's file states is shown, whole and exactly once.
  const left = shown.map((x) => x.value);
  for (const r of p.specs) {
    const i = left.indexOf(r.value);
    if (i < 0) fail(`${where}: ${p.identity.slug} lost "${r.label}: ${r.value}"`);
    else left[i] = null;
  }
  // 3. Anything else shown is one of the phone's own evidenced factors, word for word.
  const factors = Object.entries(p.factors).filter(([, f]) => f && f.evidence !== "Data pending");
  for (const v of left) if (v !== null && !factors.some(([, f]) => f!.value === v)) fail(`${where}: ${p.identity.slug} shows "${v}", which is not in its data`);
}

const blankSides = (rows: ComparedRow[]) => rows.filter((r) => [r.a, r.b].some((c) => c.every((x) => x.value === null)));

// 4. A gap is never shown where the phone has evidence for that fact.
const factorOf = new Map<string, FactorKey>(Object.values(FACTS).flatMap((f) => ("factor" in f ? [[f.label, f.factor] as [string, FactorKey]] : [])));
function checkGaps(where: string, p: PhoneData, r: ComparedRow, c: ComparedRow["a"]) {
  for (const x of c) {
    if (x.value !== null) continue;
    const names = x.label ? [x.label] : r.title;
    for (const n of names) {
      const key = factorOf.get(n);
      const f = key && p.factors[key];
      if (f && f.evidence !== "Data pending") fail(`${where}: ${p.identity.slug} says pending for "${n}" but has ${FACTORS[key].name}: ${f.value}`);
    }
  }
}

// 5. A row name is hidden only where the title says the same thing ("Chipset" under Chip, never "Security updates" under Updates).
function checkNames(where: string, p: PhoneData, r: ComparedRow, c: ComparedRow["a"]) {
  for (const x of c) {
    if (x.label !== null || x.value === null) continue;
    const names = p.specs.filter((s) => s.value === x.value).map((s) => s.label);
    if (!names.some((n) => sameName(r.title, n))) fail(`${where}: ${p.identity.slug} hides the name "${names.join('" / "')}" under "${r.title.join(" · ")}"`);
  }
}

// 6. Facts stated inside a row about something else: [phone, compared with, fact that must not be blank].
const INSIDE: [string, string, string][] = [
  ["galaxy-s26-ultra", "oppo-reno14", "Front video"],
  ["galaxy-s26-plus", "oppo-reno14", "Front video"],
  ["oneplus-13", "galaxy-s26", "Colours"],
  ["oneplus-13", "galaxy-s26", "Measured brightness"],
  ["oppo-find-x9-pro", "galaxy-s26", "Colours"],
  ["redmi-note-17-pro-max", "galaxy-s26", "Measured brightness"],
  ["redmi-note-17-5g", "galaxy-s26", "Network and wireless"],
  ["redmi-15c", "galaxy-s26", "Network and wireless"],
  ["galaxy-s26", "xiaomi-17-ultra", "Screen protection"],
  ["pixel-11", "xiaomi-17-ultra", "Screen protection"],
  ["oppo-reno14", "xiaomi-17-ultra", "Screen protection"],
  ["xiaomi-18-pro", "xiaomi-17-ultra", "Screen protection"],
  ["pixel-11-pro", "galaxy-s26", "Water and dust"],
];
const bySlug = (s: string) => phones.find((p) => p.identity.slug === s)!;
for (const [slug, other, name] of INSIDE)
  for (const r of compareSpecs(bySlug(slug), bySlug(other)))
    if (r.a.some((x) => x.value === null && (x.label === name || (!x.label && r.title.includes(name))))) fail(`${slug} vs ${other}: "${name}" is blank, but the phone's file states it in another row`);

let pairs = 0;
for (const a of phones)
  for (const b of phones) {
    if (a === b) continue;
    pairs++;
    const where = `${a.identity.slug} vs ${b.identity.slug}`;
    const rows = compareSpecs(a, b);
    const [aAr, bAr] = [localizePhone(a, "ar"), localizePhone(b, "ar")];
    const rowsAr = compareSpecs(aAr, bAr);
    checkSide(where, a, rows.map((r) => r.a));
    checkSide(where, b, rows.map((r) => r.b));
    checkSide(`${where} (ar)`, aAr, rowsAr.map((r) => r.a));
    checkSide(`${where} (ar)`, bAr, rowsAr.map((r) => r.b));
    for (const r of rows) {
      checkGaps(where, a, r, r.a);
      checkGaps(where, b, r, r.b);
      checkNames(where, a, r, r.a);
      checkNames(where, b, r, r.b);
    }
    const keys = rows.map((r) => r.title.join());
    if (new Set(keys).size !== keys.length) fail(`${where}: two rows share a title`);
    // 7. Arabic readers get the same table.
    if (shape(rows) !== shape(rowsAr)) fail(`${where}: the Arabic table has different rows`);
  }

if (errors.length) {
  console.error(`✗ Spec rows: ${errors.length} problem(s)`);
  for (const e of [...new Set(errors)].slice(0, 25)) console.error("  " + e);
  process.exit(1);
}

let rows = 0;
let blank = 0;
let partly = 0;
for (const [a, b] of FEATURED_PAIRS) {
  const [pa, pb] = [bySlug(a), bySlug(b)];
  const r = compareSpecs(pa, pb);
  rows += r.length;
  blank += blankSides(r).length;
  partly += r.filter((x) => !blankSides([x]).length && [...x.a, ...x.b].some((y) => y.value === null)).length;
}
console.log(`Spec rows OK: ${pairs} comparisons in English and Arabic. Featured comparisons: ${blank} of ${rows} rows have no fact for one phone, and ${partly} more miss part of one.`);
