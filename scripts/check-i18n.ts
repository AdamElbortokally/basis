// Arabic completeness and fidelity, run on every build (npm run validate calls it).
//   - every UI string the site can show has an Arabic translation (scripts/i18n-keys.ts);
//   - every translation keeps the English placeholders ({n}, {phone}…) and exactly the same numbers;
//   - every phone write-up in data/phones-ar keeps the same numbers as the English sentence it translates.
// A translation must never change a figure, so numbers are compared as written (commas ignored).
import { explainers, explainerTexts } from "../data/explainers.ts";
import { EXPLAINERS_AR } from "../data/explainers-ar.ts";
import { phones } from "../data/phones/index.ts";
import { PHONES_AR } from "../data/phones-ar/index.ts";
import { AR, AR_PARTS } from "../lib/i18n-ar.ts";
import { phoneTexts } from "../lib/localize.ts";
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
// A key may live in only one list: the merged AR is built with spreads, which would silently keep one of two.
const owner = new Map<string, string>();
for (const [file, list] of Object.entries(AR_PARTS))
  for (const k of Object.keys(list)) {
    if (owner.has(k)) problems.push(`Arabic key defined twice (${owner.get(k)} and ${file}): ${JSON.stringify(k)}`);
    else owner.set(k, file);
  }
for (const [en, ar] of Object.entries(AR)) {
  if (!ar.trim()) problems.push(`empty Arabic for: ${JSON.stringify(en)}`);
  sameFigures(en, ar, `ui ${JSON.stringify(en.slice(0, 60))}`);
}

// 2. Phone write-ups: every translated sentence against its English source.
let phoneFields = 0;
const incomplete: string[] = [];
for (const p of phones) {
  const ar = PHONES_AR[p.identity.slug] ?? {};
  const texts = phoneTexts(p);
  let missing = 0;
  for (const [where, en] of texts) {
    const tr = ar[en];
    if (tr === undefined) {
      missing++;
      continue;
    }
    phoneFields++;
    if (!tr.trim()) problems.push(`${p.identity.slug} ${where}: empty translation`);
    sameFigures(en, tr, `${p.identity.slug} ${where}`);
  }
  if (missing) incomplete.push(`${p.identity.slug} (${missing} of ${texts.length})`);
}
for (const slug of Object.keys(PHONES_AR)) if (!phones.some((p) => p.identity.slug === slug)) problems.push(`data/phones-ar/${slug}.ts: no such phone`);

// 3. Explainers (/learn/): fixed editorial text, so every sentence must have Arabic with the same figures.
const explainerEn = new Set<string>();
for (const e of explainers)
  for (const [where, en] of explainerTexts(e)) {
    explainerEn.add(en);
    const tr = EXPLAINERS_AR[en];
    if (tr === undefined) problems.push(`missing Arabic for explainer ${where}: ${JSON.stringify(en.slice(0, 80))}`);
    else {
      if (!tr.trim()) problems.push(`explainer ${where}: empty translation`);
      sameFigures(en, tr, `explainer ${where}`);
    }
  }
for (const en of Object.keys(EXPLAINERS_AR)) if (!explainerEn.has(en)) problems.push(`data/explainers-ar.ts: stale translation (no such English sentence): ${JSON.stringify(en.slice(0, 80))}`);

if (problems.length) {
  console.error(`✗ Arabic: ${problems.length} problem(s)`);
  for (const x of problems.slice(0, 60)) console.error(`  ${x}`);
  if (problems.length > 60) console.error(`  …and ${problems.length - 60} more`);
  process.exit(1);
}
// A new phone or an edited sentence (weekly update) may arrive before its translation: the Arabic page
// shows that English text with a notice, so this is a warning, not a failure.
if (incomplete.length) console.warn(`! Arabic write-up sentences not translated yet: ${incomplete.join(", ")}`);
console.log(`✓ Arabic: ${keys.length} UI strings and ${phoneFields} phone-text fields and ${explainerEn.size} explainer sentences translated with matching figures`);
