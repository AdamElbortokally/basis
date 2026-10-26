// Arabic completeness and fidelity, run on every build (npm run validate calls it).
//   - every UI string the site can show has an Arabic translation (scripts/i18n-keys.ts);
//   - every translation keeps the English placeholders ({n}, {phone}…) and exactly the same numbers;
//   - every phone write-up in data/phones-ar keeps the same numbers as the English sentence it translates.
// A translation must never change a figure, so numbers are compared as written (commas ignored).
import { phones } from "../data/phones/index.ts";
import { PHONES_AR } from "../data/phones-ar/index.ts";
import { AR } from "../lib/i18n-ar.ts";
import type { PhoneTextAr } from "../lib/localize.ts";
import type { PhoneData } from "../lib/types.ts";
import { allKeys } from "./i18n-keys.ts";

const problems: string[] = [];
const numbers = (s: string) =>
  [...s.matchAll(/\d+(?:[.,]\d+)*/g)]
    .map((m) => m[0].replace(/,(?=\d{3}\b)/g, ""))
    .sort()
    .join(" ");
const holes = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(" ");

export function sameFigures(en: string, ar: string, where: string) {
  if (/[٠-٩]/.test(ar)) problems.push(`${where}: use Western digits in Arabic text`);
  if (numbers(en) !== numbers(ar)) problems.push(`${where}: numbers differ\n    en: ${en}\n    ar: ${ar}`);
  if (holes(en) !== holes(ar)) problems.push(`${where}: placeholders differ\n    en: ${en}\n    ar: ${ar}`);
}

// 1. UI dictionary
const keys = allKeys();
for (const k of keys) if (!(k in AR)) problems.push(`missing Arabic for: ${JSON.stringify(k)}`);
for (const [en, ar] of Object.entries(AR)) {
  if (!ar.trim()) problems.push(`empty Arabic for: ${JSON.stringify(en)}`);
  sameFigures(en, ar, `ui ${JSON.stringify(en.slice(0, 60))}`);
}

// 2. Phone write-ups: every translated field against its English source.
function pairs(p: PhoneData, ar: PhoneTextAr): [string, string, string][] {
  const out: [string, string, string][] = [];
  const add = (where: string, en: string | undefined, tr: string | undefined) => {
    if (en !== undefined && tr !== undefined) out.push([where, en, tr]);
  };
  add("identity.displaySize", p.identity.displaySize, ar.identity?.displaySize);
  add("identity.weight", p.identity.weight, ar.identity?.weight);
  add("pricing.display", p.pricing.display, ar.pricing?.display);
  add("pricing.note", p.pricing.note, ar.pricing?.note);
  for (const r of Object.keys(p.regional) as (keyof PhoneData["regional"])[])
    for (const f of ["sim", "bands", "charging", "availability"] as const) add(`regional.${r}.${f}`, p.regional[r][f], ar.regional?.[r]?.[f]);
  p.specs.forEach((s, i) => add(`specs[${i}] ${s.label}`, s.value, ar.specs?.[i]));
  for (const [k, f] of Object.entries(p.factors)) {
    const tr = ar.factors?.[k as keyof typeof ar.factors];
    if (!f || !tr) continue;
    add(`factors.${k}.value`, f.value, tr.value);
    add(`factors.${k}.note`, f.note, tr.note);
    f.variants?.forEach((v, i) => {
      add(`factors.${k}.variants[${i}].label`, v.label, tr.variants?.[i]?.label);
      add(`factors.${k}.variants[${i}].value`, v.value, tr.variants?.[i]?.value);
    });
  }
  for (const [c, u] of Object.entries(p.useCases)) {
    const tr = ar.useCases?.[c as keyof typeof ar.useCases];
    if (!tr) continue;
    add(`useCases.${c}.summary`, u.summary, tr.summary);
    add(`useCases.${c}.limitations`, u.limitations, tr.limitations);
    for (const k of Object.keys(u.chain) as (keyof typeof u.chain)[]) add(`useCases.${c}.chain.${k}`, u.chain[k], tr.chain?.[k]);
    u.scenarios.forEach((s, i) => add(`useCases.${c}.scenarios[${i}]`, s, tr.scenarios?.[i]));
  }
  p.strengths.forEach((s, i) => add(`strengths[${i}]`, s, ar.strengths?.[i]));
  p.weaknesses.forEach((s, i) => add(`weaknesses[${i}]`, s, ar.weaknesses?.[i]));
  for (const k of ["headline", "reasonToBuy", "reasonNotTo", "overlookedAdvantage", "overlookedWeakness"] as const) add(`verdict.${k}`, p.verdict[k], ar.verdict?.[k]);
  p.verdict.bestFor.forEach((s, i) => add(`verdict.bestFor[${i}]`, s, ar.verdict?.bestFor?.[i]));
  p.verdict.avoidIf.forEach((s, i) => add(`verdict.avoidIf[${i}]`, s, ar.verdict?.avoidIf?.[i]));
  return out;
}

let phoneFields = 0;
const untranslated: string[] = [];
for (const p of phones) {
  const ar = PHONES_AR[p.identity.slug];
  if (!ar) {
    untranslated.push(p.identity.slug);
    continue;
  }
  // Lists must line up one-to-one with the English, or the overlay would mismatch sentences.
  const lens: [string, unknown[] | undefined, unknown[]][] = [
    ["specs", ar.specs, p.specs],
    ["strengths", ar.strengths, p.strengths],
    ["weaknesses", ar.weaknesses, p.weaknesses],
    ["verdict.bestFor", ar.verdict?.bestFor, p.verdict.bestFor],
    ["verdict.avoidIf", ar.verdict?.avoidIf, p.verdict.avoidIf],
  ];
  for (const [name, a, e] of lens) if (a && a.length !== e.length) problems.push(`${p.identity.slug}: ${name} has ${a.length} entries, English has ${e.length}`);
  for (const [where, en, tr] of pairs(p, ar)) {
    phoneFields++;
    if (!tr.trim() && en.trim()) problems.push(`${p.identity.slug} ${where}: empty translation`);
    sameFigures(en, tr, `${p.identity.slug} ${where}`);
  }
}
for (const slug of Object.keys(PHONES_AR)) if (!phones.some((p) => p.identity.slug === slug)) problems.push(`data/phones-ar/${slug}.ts: no such phone`);

if (problems.length) {
  console.error(`✗ Arabic: ${problems.length} problem(s)`);
  for (const x of problems.slice(0, 60)) console.error(`  ${x}`);
  if (problems.length > 60) console.error(`  …and ${problems.length - 60} more`);
  process.exit(1);
}
// A new phone may arrive (weekly update) before its write-up is translated: its Arabic page falls back
// to the English text with a notice, so this is a warning, not a failure.
if (untranslated.length) console.warn(`! Arabic write-up not translated yet for: ${untranslated.join(", ")}`);
console.log(`✓ Arabic: ${keys.length} UI strings and ${phoneFields} phone-text fields translated with matching figures`);
