import { BreadcrumbLd } from "../components/JsonLd.tsx";
import { FeaturedPairs } from "../components/FeaturedPairs.tsx";
import { LiveCompare } from "../components/LiveCompare.tsx";
import { arrow, href, t, type Locale } from "../lib/i18n.ts";
import { localizePhone } from "../lib/localize.ts";
import { pageMeta } from "../lib/meta.ts";
import { phones } from "../lib/phones.ts";
import type { PhoneData } from "../lib/types.ts";
import { START_PAIR } from "../data/featured-pairs.ts";

/**
 * Only what a comparison reads. The live picker carries every phone into the page, and the write-ups it never
 * shows (use-case essays, strengths, regional notes, most of the verdict) made /compare/ about 1.1 MB of HTML.
 * Scores, specs, factors, sources, prices and drawings are untouched, so every verdict is the same.
 */
function forCompare(p: PhoneData): PhoneData {
  return {
    ...p,
    regional: {} as PhoneData["regional"],
    useCases: {} as PhoneData["useCases"],
    strengths: [],
    weaknesses: [],
    verdict: { headline: "", bestFor: p.verdict.bestFor.slice(0, 1), avoidIf: [], reasonToBuy: "", reasonNotTo: "", overlookedAdvantage: "", overlookedWeakness: "" },
  };
}

export const compareMeta = (locale: Locale) =>
  pageMeta(locale, "/compare/");

export function CompareView({ locale }: { locale: Locale }) {
  return (
    <>
      <BreadcrumbLd locale={locale} trail={["/compare/"]} />
      <section className="page-head section-shell">
        <p className="eyebrow">{t(locale, "Compare")}</p>
        <h1>{t(locale, "Compare by what changes for you")}</h1>
        <p className="lede">
          {t(
            locale,
            "Choose any two phones below, or add a third. Not two spec sheets side by side. Each comparison answers one question at a time and says why each phone wins or loses.",
          )}
        </p>
      </section>
      <section className="section-shell">
        <p className="detail-label">{t(locale, "Pick any two phones — the comparison updates as you choose")}</p>
      </section>
      <LiveCompare phones={phones.map((p) => forCompare(localizePhone(p, locale)))} start={START_PAIR} />
      <section className="section section-shell page-end" aria-labelledby="popular-title">
        <p className="eyebrow">{t(locale, "Popular comparisons")}</p>
        <h2 id="popular-title">{t(locale, "The pairs buyers weigh up most")}</h2>
        <FeaturedPairs locale={locale} />
        <p style={{ marginTop: 24 }}>
          <a className="text-link" href={href(locale, "/vs/")}>
            {t(locale, "See all pre-built comparisons")} <span>{arrow(locale)}</span>
          </a>
        </p>
      </section>
    </>
  );
}
