// Arabic phone write-ups. Each data/phones-ar/<slug>.ts file maps the English sentences of one phone's
// write-up to their Arabic, keyed by the English text, like the UI dictionary in lib/i18n-ar.ts.
// Measures, scores, sources, dates and URLs always come from data/phones/<slug>.ts, so a translation can
// never change a score. Keying by the English means an edited English sentence (a weekly update, a
// correction) has no translation until it is retranslated, so the page shows the new English rather
// than a stale Arabic claim. scripts/check-i18n.ts checks every translation keeps the English numbers.
import { PHONES_AR } from "../data/phones-ar/index.ts";
import { ltrFigures } from "./bidi.ts";
import type { Locale } from "./i18n.ts";
import type { PhoneData } from "./types.ts";

/** One phone's translations: English sentence → Arabic. */
export type PhoneTextAr = Record<string, string>;

/** Every translatable sentence of a phone's write-up, with where it sits (for error messages). */
export function phoneTexts(p: PhoneData): [string, string][] {
  const out: [string, string][] = [];
  const add = (where: string, s: string | undefined) => {
    if (s && /[A-Za-z]/.test(s)) out.push([where, s]);
  };
  add("identity.displaySize", p.identity.displaySize);
  add("identity.weight", p.identity.weight);
  add("pricing.display", p.pricing.display);
  add("pricing.note", p.pricing.note);
  for (const [r, n] of Object.entries(p.regional)) for (const [k, v] of Object.entries(n)) add(`regional.${r}.${k}`, v as string);
  p.specs.forEach((s, i) => add(`specs[${i}]`, s.value));
  for (const [k, f] of Object.entries(p.factors)) {
    if (!f) continue;
    add(`factors.${k}.value`, f.value);
    add(`factors.${k}.note`, f.note);
    f.variants?.forEach((v, i) => {
      add(`factors.${k}.variants[${i}].label`, v.label);
      add(`factors.${k}.variants[${i}].value`, v.value);
    });
  }
  for (const [c, u] of Object.entries(p.useCases)) {
    add(`useCases.${c}.summary`, u.summary);
    add(`useCases.${c}.limitations`, u.limitations);
    for (const [k, v] of Object.entries(u.chain)) add(`useCases.${c}.chain.${k}`, v);
    u.scenarios.forEach((s, i) => add(`useCases.${c}.scenarios[${i}]`, s));
  }
  p.strengths.forEach((s, i) => add(`strengths[${i}]`, s));
  p.weaknesses.forEach((s, i) => add(`weaknesses[${i}]`, s));
  for (const [k, v] of Object.entries(p.verdict)) {
    if (Array.isArray(v)) v.forEach((s, i) => add(`verdict.${k}[${i}]`, s));
    else add(`verdict.${k}`, v);
  }
  return out;
}

const cache = new Map<string, PhoneData>();

/**
 * The phone with its text in the page's language. Sentences with no translation stay in English.
 * For web pages: figures in Arabic text carry invisible marks that keep them left to right (lib/bidi.ts).
 * Files, search titles, share pictures and the advisor use localizePhonePlain.
 */
export const localizePhone = (p: PhoneData, locale: Locale) => localize(p, locale, true);
export const localizePhonePlain = (p: PhoneData, locale: Locale) => localize(p, locale, false);

function localize(p: PhoneData, locale: Locale, marks: boolean): PhoneData {
  if (locale === "en") return p;
  const ar = PHONES_AR[p.identity.slug];
  if (!ar) return p;
  const key = `${locale}:${marks}:${p.identity.slug}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const tr = <T extends string | undefined>(s: T): T => {
    if (!s) return s;
    const text = ar[s] ?? s;
    return (marks ? ltrFigures(text) : text) as T;
  };
  const out: PhoneData = {
    ...p,
    identity: { ...p.identity, displaySize: tr(p.identity.displaySize), weight: tr(p.identity.weight) },
    pricing: { ...p.pricing, display: tr(p.pricing.display), note: tr(p.pricing.note) },
    regional: Object.fromEntries(
      Object.entries(p.regional).map(([r, n]) => [r, Object.fromEntries(Object.entries(n).map(([k, v]) => [k, tr(v as string)]))]),
    ) as unknown as PhoneData["regional"],
    specs: p.specs.map((s) => ({ ...s, value: tr(s.value) })),
    factors: Object.fromEntries(
      Object.entries(p.factors).map(([k, f]) => [
        k,
        f && { ...f, value: tr(f.value), note: tr(f.note), variants: f.variants?.map((v) => ({ ...v, label: tr(v.label), value: tr(v.value) })) },
      ]),
    ) as PhoneData["factors"],
    useCases: Object.fromEntries(
      Object.entries(p.useCases).map(([c, u]) => [
        c,
        {
          ...u,
          summary: tr(u.summary),
          limitations: tr(u.limitations),
          chain: Object.fromEntries(Object.entries(u.chain).map(([k, v]) => [k, tr(v)])) as typeof u.chain,
          scenarios: u.scenarios.map(tr),
        },
      ]),
    ) as PhoneData["useCases"],
    strengths: p.strengths.map(tr),
    weaknesses: p.weaknesses.map(tr),
    verdict: Object.fromEntries(Object.entries(p.verdict).map(([k, v]) => [k, Array.isArray(v) ? v.map(tr) : tr(v)])) as PhoneData["verdict"],
  };
  cache.set(key, out);
  return out;
}

/** Whether every sentence of a phone's write-up has an Arabic translation. */
export function fullyArabic(p: PhoneData): boolean {
  const ar = PHONES_AR[p.identity.slug];
  return !!ar && phoneTexts(p).every(([, s]) => s in ar);
}
