import { arrow, href, t, type Locale } from "../lib/i18n.ts";
import { pageMeta } from "../lib/meta.ts";
import { SITE } from "../lib/site.ts";

export const aboutMeta = (locale: Locale) =>
  pageMeta(locale, "/about/", {
    title: "About Basis",
    description: "Basis explains what smartphone hardware actually lets you do — for buyers who want an answer and enthusiasts who want to check the work.",
    ogTitle: "About | Basis",
    ogDescription: "Why Basis exists and how it works.",
  });

export function AboutView({ locale }: { locale: Locale }) {
  return (
    <>
      <section className="page-head section-shell">
        <p className="eyebrow">{t(locale, "About")}</p>
        <h1>{t(locale, SITE.tagline)}</h1>
        <p className="verdict">{t(locale, SITE.philosophy)}</p>
      </section>
      <section className="section section-shell">
        <div className="prose">
          <p>
            {t(
              locale,
              "Spec sheets list what a phone has. Basis explains what that hardware lets you do, who benefits, and where the benefit stops being true. A normal buyer should understand a phone in a couple of minutes; an enthusiast should be able to inspect every factor, source and formula behind the verdict.",
            )}
          </p>
          <h2>{t(locale, "What Basis is not")}</h2>
          <p>
            {t(
              locale,
              "Basis is not a live price tracker or a lab, and it publishes no overall leaderboard: phones are ranked only against the priorities you choose. It interprets publicly available specifications and independent testing, labels manufacturer claims as claims, and leaves gaps visible. Each phone page shows the month its analysis was last updated.",
            )}
          </p>
          <h2>{t(locale, "How it stays honest")}</h2>
          <p>
            {t(
              locale,
              "Scores are computed from sourced factors by a published rubric; nothing is hand-scored. A validation step runs on every build and fails it if, for example, a figure has no source, a pending factor carries a value, or a phone is not yet released.",
            )}
          </p>
          {locale === "ar" ? (
            <p>
              {t(
                locale,
                "The Arabic edition is translated from the English analysis, which stays the source of truth. Every figure is checked to match the English, and source titles stay in their original language.",
              )}
            </p>
          ) : null}
          <p>
            <a className="text-link" href={href(locale, "/methodology/")}>
              {t(locale, "Read the methodology")} <span>{arrow(locale)}</span>
            </a>
          </p>
        </div>
      </section>
    </>
  );
}
