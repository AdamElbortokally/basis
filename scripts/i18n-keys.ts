// Every English UI string the site can show, so lib/i18n-ar.ts can be checked for completeness.
// Two sources:
//   1. string literals passed to t(locale, …), tPlain(locale, …), T(…) and rich(locale, …) anywhere in the code
//      (including both sides of a ternary inside the call);
//   2. strings that reach t() from data: rubric names and notes, glossary entries, navigation,
//      price tiers, phone spec labels, evidence types and the like.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { glossary } from "../data/glossary.ts";
import { phones } from "../data/phones/index.ts";
import { COUNTRIES, MARKETS } from "../lib/prices.ts";
import { FACTORS, GROUPS } from "../lib/rubrics.ts";
import { FOOTER_NAV, LEGAL_NAV, NAV, SITE } from "../lib/site.ts";
import { PRICE_TIERS } from "../lib/tiers.ts";
import { EVIDENCE_TYPES } from "../lib/types.ts";
import { BUDGET_CURRENCIES, PRIORITY_NAMES } from "../lib/understand.ts";
import { PRICE_SOURCES } from "../data/price-sources.ts";
import { CHANGELOG } from "../data/changelog.ts";
import { FEATURES, FEATURE_GROUPS } from "../data/features.ts";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const DIRS = ["components", "views", "lib", "app"];

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) return files(p);
    return /\.(ts|tsx)$/.test(f) && !/i18n-ar\.ts$/.test(f) ? [p] : [];
  });
}

/** JS string literal → its value ("a\"b" → a"b). */
const unquote = (lit: string) => JSON.parse(lit.replace(/\\'/g, "'"));

/** The text of the call's first translatable argument: from just after "t(locale," to the comma or paren that closes it. */
function argument(src: string, from: number): string {
  let depth = 0;
  let inStr: string | null = null;
  for (let i = from; i < src.length; i++) {
    const c = src[i];
    if (inStr) {
      if (c === "\\") i++;
      else if (c === inStr) inStr = null;
      continue;
    }
    if (c === '"' || c === "`") inStr = c;
    else if (c === "(" || c === "[" || c === "{") depth++;
    else if (c === ")" || c === "]" || c === "}") {
      if (depth === 0) return src.slice(from, i);
      depth--;
    } else if (c === "," && depth === 0) return src.slice(from, i);
  }
  return "";
}

export function codeKeys(): Set<string> {
  const keys = new Set<string>();
  for (const dir of DIRS)
    for (const file of files(join(ROOT, dir))) {
      const src = readFileSync(file, "utf8");
      for (const m of src.matchAll(/\bmsg\(\s*("(?:[^"\\]|\\.)*")\s*\)/g)) keys.add(unquote(m[1]));
      for (const m of src.matchAll(/\b(?:t(?:Plain)?\(\s*(?:locale|"ar"|"en")\s*,|T\(|rich\(\s*locale\s*,)\s*/g)) {
        const arg = argument(src, m.index! + m[0].length);
        for (const lit of arg.matchAll(/"(?:[^"\\]|\\.)*"/g)) {
          const v = unquote(lit[0]);
          // Ternaries can carry non-text operands ("", "ar"); only real sentences and labels are keys.
          if (/[A-Za-z]/.test(v) && v !== "ar" && v !== "en") keys.add(v);
        }
      }
    }
  return keys;
}

export function dataKeys(): Set<string> {
  const keys = new Set<string>();
  const add = (s: string | undefined | null) => s && keys.add(s);
  for (const n of [...NAV, ...FOOTER_NAV, ...LEGAL_NAV]) add(n.label);
  [SITE.tagline, SITE.philosophy, SITE.disclaimer, SITE.operator.country].forEach(add);
  for (const tier of PRICE_TIERS) add(tier.label);
  for (const m of Object.values(MARKETS)) add(m.name);
  for (const c of Object.values(COUNTRIES)) add(c.name);
  for (const s of PRICE_SOURCES) add(s.store);
  for (const e of EVIDENCE_TYPES) add(e);
  for (const f of Object.values(FACTORS)) {
    [f.name, f.meaning, f.rubricNote].forEach(add);
    if (f.rubric.kind === "numeric" || f.rubric.kind === "relative") add(f.rubric.unit);
    if (f.rubric.kind === "levels") for (const l of Object.values(f.rubric.levels)) add(l.label);
  }
  for (const g of Object.values(GROUPS)) [g.name, g.question].forEach(add);
  for (const g of glossary) [g.full, g.definition, g.whyYouCare].forEach(add);
  for (const v of Object.values(PRIORITY_NAMES)) add(v);
  for (const v of Object.values(BUDGET_CURRENCIES)) add(v);
  for (const p of phones) for (const r of p.specs) [r.group, r.label].forEach(add);
  // The feature registry behind the Explore panel and /features/.
  for (const g of FEATURE_GROUPS) [g.label, g.intro].forEach(add);
  for (const f of FEATURES) [f.name, f.blurb, f.where].forEach(add);
  // Notes on method and evidence changes in the "What changed" log.
  for (const e of CHANGELOG) if (e.type === "method" || e.type === "evidence") add(e.note);
  // Reasons lib/scoring.ts attaches to excluded factors, and its empty-score formula.
  ["No entry for this phone.", "Data pending.", "No source attached.", "Source could not be verified.", "Value could not be rated by the rubric.", "Absence can only be confirmed for a yes/no feature.", "No evidenced factors yet, so no score.", "Value is judged against the whole catalogue and is not computed here.", "Value needs a solid overall score first.", "No solid overall score and price, so no Value yet."].forEach(add);
  // Errors the Ask Basis function can return (shown to the visitor).
  [
    "Use POST.",
    "Send JSON.",
    "Ask a question.",
    "The advisor isn't configured yet.",
    "You've asked a lot of questions this hour. Please try again later.",
    "The advisor has reached its daily limit. Please try again tomorrow.",
    "The advisor couldn't load the phone data. Please try again shortly.",
    "The advisor is busy or has used today's free allowance. Please try again later.",
  ].forEach(add);
  return keys;
}

export function allKeys(): string[] {
  return [...new Set([...codeKeys(), ...dataKeys()])].sort();
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { AR } = await import("../lib/i18n-ar.ts");
  const keys = allKeys();
  const missing = keys.filter((k) => !(k in AR));
  console.log(`${keys.length} UI strings, ${missing.length} without Arabic`);
  if (process.argv.includes("--list")) for (const k of missing) console.log(JSON.stringify(k));
}
