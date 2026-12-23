import { BreadcrumbLd } from "../components/JsonLd.tsx";
import { explainersForTerm } from "../data/explainers.ts";
import { glossary } from "../data/glossary.ts";
import { arrow, hasAr, href, t, type Locale } from "../lib/i18n.ts";
import { xt } from "../lib/learn.ts";
import { pageMeta } from "../lib/meta.ts";

export const glossaryMeta = (locale: Locale) =>
  pageMeta(locale, "/glossary/");

export function GlossaryView({ locale }: { locale: Locale }) {
  return (
    <>
      <BreadcrumbLd locale={locale} trail={["/glossary/"]} />
      <section className="page-head section-shell">
        <p className="eyebrow">{t(locale, "Glossary")}</p>
        <h1>{t(locale, "Terms, translated")}</h1>
        <p className="lede">
          {t(locale, "Each term has a short definition and the practical reason it matters. Across the site, these terms open as tooltips when you tap them.")}
        </p>
      </section>
      <section className="section-shell page-end">
        <div className="glossary-list">
          {glossary.map((g) => (
            <article key={g.id} id={g.id}>
              <h2>
                {t(locale, g.term)}
                {locale === "ar" && hasAr(g.term) ? <small lang="en" dir="ltr">{g.term}</small> : null}
                {g.full ? <small>{t(locale, g.full)}</small> : null}
              </h2>
              <p>{t(locale, g.definition)}</p>
              <p>
                <b>{t(locale, "Why you care")}</b>
                {t(locale, g.whyYouCare)}
              </p>
              {explainersForTerm(g.id).length ? (
                <p className="learn-see">
                  <b>{t(locale, "Explained in depth")}</b>
                  {explainersForTerm(g.id).map((e, i) => (
                    <span key={e.slug}>
                      {i ? " · " : ""}
                      <a href={href(locale, `/learn/${e.slug}/`)}>
                        {xt(locale, e.title)} <span aria-hidden="true">{arrow(locale)}</span>
                      </a>
                    </span>
                  ))}
                </p>
              ) : null}
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
