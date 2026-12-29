// What the explainer pages (/learn/) compute from the phone data. Nothing here is typed by hand: every
// rating comes from lib/scoring.ts (scoreGroup, so caps such as sustained performance apply exactly as on
// phone pages), every value is the phone's own sourced factor value, localized by lib/localize.ts.
import { figureIn } from "./bidi.ts";
import { EXPLAINERS_AR } from "../data/explainers-ar.ts";
import type { Locale } from "./i18n.ts";
import { localizePhone } from "./localize.ts";
import { fullName } from "./names.ts";
import { phones } from "./phones.ts";
import { GROUPS } from "./rubrics.ts";
import { rateFactor, scoreGroup, type ScoredFactor } from "./scoring.ts";
import { PRIORITY_IDS, type EvidenceType, type FactorKey, type PhoneData, type PriorityId } from "./types.ts";

/** An explainer sentence in the page's language (data/explainers-ar.ts). Untranslated text stays English. */
export const xtPlain = (locale: Locale, en: string) => (locale === "ar" ? (EXPLAINERS_AR[en] ?? en) : en);
/** The same for a web page, with its figures kept left to right (lib/bidi.ts). */
export const xt = (locale: Locale, en: string) => figureIn(locale, xtPlain(locale, en));

/** Every priority group a factor is weighted in, with its weight. */
export const factorWeights = (key: FactorKey): { group: PriorityId; weight: number }[] =>
  PRIORITY_IDS.flatMap((id) => GROUPS[id].factors.filter((f) => f.key === key).map((f) => ({ group: id, weight: f.weight })));

export interface Standing {
  phone: PhoneData;
  name: string;
  /** The phone's own value text, in the page's language. */
  value: string;
  evidence: EvidenceType;
  /** Full-market rating (0–10), after any cap the group applies. */
  rating: number;
  /** True when the rating was lowered by the factor's cap (e.g. sustained performance by the graphics rating). */
  capped: boolean;
  measure: number | string;
}

export interface FactorStandings {
  key: FactorKey;
  /** Evidenced phones, rated highest first. */
  rated: Standing[];
  /** Phones whose figure is Data pending, unsourced or unverified. */
  pending: { phone: PhoneData; name: string; reason: string | null }[];
  total: number;
  /** How many of the rated figures carry each evidence type. */
  evidenceMix: [EvidenceType, number][];
}

const cache = new Map<string, FactorStandings>();

export function standings(key: FactorKey, locale: Locale): FactorStandings {
  const id = `${locale}:${key}`;
  const hit = cache.get(id);
  if (hit) return hit;
  // The first group that weights the factor; a factor is rated the same way in every group it belongs to.
  const group = factorWeights(key)[0].group;
  const rows = phones.map((p) => ({ p, f: scoreGroup(p, group).factors.find((x) => x.key === key) as ScoredFactor }));
  const rated: Standing[] = rows
    .filter((r) => r.f.counted)
    .map(({ p, f }) => {
      const raw = rateFactor(f.definition, f.entry!.measure);
      return {
        phone: p,
        name: fullName(p),
        value: localizePhone(p, locale).factors[key]!.value,
        evidence: f.entry!.evidence,
        rating: f.rating as number,
        capped: raw !== null && (f.rating as number) < raw,
        measure: f.entry!.measure as number | string,
      };
    })
    .sort(
      (a, b) =>
        b.rating - a.rating ||
        (typeof a.measure === "number" && typeof b.measure === "number" ? b.measure - a.measure : 0) ||
        a.name.localeCompare(b.name),
    );
  const pending = rows.filter((r) => !r.f.counted).map(({ p, f }) => ({ phone: p, name: fullName(p), reason: f.exclusion }));
  pending.sort((a, b) => a.name.localeCompare(b.name));
  const mix = new Map<EvidenceType, number>();
  for (const r of rated) mix.set(r.evidence, (mix.get(r.evidence) ?? 0) + 1);
  const out = { key, rated, pending, total: phones.length, evidenceMix: [...mix.entries()].sort((a, b) => b[1] - a[1]) };
  cache.set(id, out);
  return out;
}
