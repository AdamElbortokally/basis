// Arabic phone write-ups. Each data/phones-ar/<slug>.ts file holds the translated TEXT of one phone,
// laid over the English data at render time. Measures, scores, sources, dates and URLs always come
// from data/phones/<slug>.ts, so a translation can never change a score. scripts/check-i18n.ts checks
// that every translated sentence keeps the English sentence's numbers.
import { PHONES_AR } from "../data/phones-ar/index.ts";
import type { Locale } from "./i18n.ts";
import type { CategoryId, FactorKey, PhoneData, RegionNote, UseCase } from "./types.ts";

export interface PhoneTextAr {
  identity?: { displaySize?: string; weight?: string };
  pricing?: { display?: string; note?: string };
  regional?: Partial<Record<keyof PhoneData["regional"], Partial<RegionNote>>>;
  /** Spec values, in the same order as the English specs list. Group and label names use the UI dictionary. */
  specs?: string[];
  factors?: Partial<Record<FactorKey, { value?: string; note?: string; variants?: { label: string; value: string }[] }>>;
  useCases?: Partial<Record<CategoryId, Partial<Omit<UseCase, "chain">> & { chain?: Partial<UseCase["chain"]> }>>;
  strengths?: string[];
  weaknesses?: string[];
  verdict?: Partial<Omit<PhoneData["verdict"], "bestFor" | "avoidIf">> & { bestFor?: string[]; avoidIf?: string[] };
}

const cache = new Map<string, PhoneData>();

/** The phone with its text in the page's language. English, or a phone with no translation yet, is returned as is. */
export function localizePhone(p: PhoneData, locale: Locale): PhoneData {
  if (locale === "en") return p;
  const ar = PHONES_AR[p.identity.slug];
  if (!ar) return p;
  const key = `${locale}:${p.identity.slug}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const pick = <T,>(a: T | undefined, b: T) => (a === undefined || a === "" ? b : a);
  const out: PhoneData = {
    ...p,
    identity: { ...p.identity, displaySize: pick(ar.identity?.displaySize, p.identity.displaySize), weight: pick(ar.identity?.weight, p.identity.weight) },
    pricing: { ...p.pricing, display: pick(ar.pricing?.display, p.pricing.display), note: pick(ar.pricing?.note, p.pricing.note) },
    regional: Object.fromEntries(
      (Object.keys(p.regional) as (keyof PhoneData["regional"])[]).map((r) => [r, { ...p.regional[r], ...(ar.regional?.[r] ?? {}) }]),
    ) as PhoneData["regional"],
    specs: p.specs.map((s, i) => ({ ...s, value: pick(ar.specs?.[i], s.value) })),
    factors: Object.fromEntries(
      Object.entries(p.factors).map(([k, f]) => {
        const tr = ar.factors?.[k as FactorKey];
        if (!f || !tr) return [k, f];
        return [
          k,
          {
            ...f,
            value: pick(tr.value, f.value),
            note: f.note === undefined ? undefined : pick(tr.note, f.note),
            variants: f.variants?.map((v, i) => ({ ...v, label: pick(tr.variants?.[i]?.label, v.label), value: pick(tr.variants?.[i]?.value, v.value) })),
          },
        ];
      }),
    ) as PhoneData["factors"],
    useCases: Object.fromEntries(
      (Object.keys(p.useCases) as CategoryId[]).map((c) => {
        const u = p.useCases[c];
        const tr = ar.useCases?.[c];
        if (!tr) return [c, u];
        return [
          c,
          {
            summary: pick(tr.summary, u.summary),
            chain: { ...u.chain, ...Object.fromEntries(Object.entries(tr.chain ?? {}).filter(([, v]) => v)) },
            scenarios: tr.scenarios?.length === u.scenarios.length ? tr.scenarios : u.scenarios,
            limitations: pick(tr.limitations, u.limitations),
          },
        ];
      }),
    ) as PhoneData["useCases"],
    strengths: ar.strengths?.length === p.strengths.length ? ar.strengths : p.strengths,
    weaknesses: ar.weaknesses?.length === p.weaknesses.length ? ar.weaknesses : p.weaknesses,
    verdict: {
      ...p.verdict,
      ...Object.fromEntries(Object.entries(ar.verdict ?? {}).filter(([k, v]) => v && !Array.isArray(v) && k in p.verdict)),
      bestFor: ar.verdict?.bestFor?.length === p.verdict.bestFor.length ? ar.verdict.bestFor : p.verdict.bestFor,
      avoidIf: ar.verdict?.avoidIf?.length === p.verdict.avoidIf.length ? ar.verdict.avoidIf : p.verdict.avoidIf,
    },
  };
  cache.set(key, out);
  return out;
}

/** Whether a phone's write-up has an Arabic translation. */
export const hasArabic = (slug: string) => slug in PHONES_AR;
