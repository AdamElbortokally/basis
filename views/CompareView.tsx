import { FeaturedPairs } from "../components/FeaturedPairs.tsx";
import { LiveCompare } from "../components/LiveCompare.tsx";
import { t, type Locale } from "../lib/i18n.ts";
import { localizePhone } from "../lib/localize.ts";
import { pageMeta } from "../lib/meta.ts";
import { phones } from "../lib/phones.ts";

export const compareMeta = (locale: Locale) =>
  pageMeta(locale, "/compare/", {
    title: "Compare phones by what changes for you",
    description:
      "Question-by-question smartphone comparisons — photography, video, gaming, battery, productivity, travel and value — built from computed, sourced scores.",
    ogTitle: "Compare phones | Basis",
    ogDescription: "Comparisons built around the questions buyers actually ask.",
  });

export function CompareView({ locale }: { locale: Locale }) {
  return (
    <>
      <section className="page-head section-shell">
        <p className="eyebrow">{t(locale, "Compare")}</p>
        <h1>{t(locale, "Compare by what changes for you.")}</h1>
        <p className="lede">
          {t(
            locale,
            "Choose any two phones below. Not two spec sheets side by side. Each comparison answers one question at a time and says why each phone wins or loses.",
          )}
        </p>
      </section>
      <section className="section-shell">
        <p className="detail-label">{t(locale, "Pick any two phones — the comparison updates as you choose")}</p>
      </section>
      <LiveCompare phones={phones.map((p) => localizePhone(p, locale))} />
      <section className="section section-shell" aria-labelledby="popular-title" style={{ paddingBottom: 80 }}>
        <p className="eyebrow">{t(locale, "Popular comparisons")}</p>
        <h2 id="popular-title">{t(locale, "The pairs buyers weigh up most.")}</h2>
        <FeaturedPairs locale={locale} />
      </section>
    </>
  );
}
