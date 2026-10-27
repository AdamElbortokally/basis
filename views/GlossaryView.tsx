import { explainersForTerm } from "../data/explainers.ts";
import { glossary } from "../data/glossary.ts";
import { arrow, href, t, type Locale } from "../lib/i18n.ts";
import { xt } from "../lib/learn.ts";
import { pageMeta } from "../lib/meta.ts";

export const glossaryMeta = (locale: Locale) =>
  pageMeta(locale, "/glossary/", {
    title: "Glossary — smartphone terms, translated",
    description:
      "LTPO, OIS, periscope, vapor chamber, UFS, LPDDR, SoC, ISP, ProRes, HDR, OLED and more: short definitions and why each one matters to you.",
    ogTitle: "Glossary | Basis",
    ogDescription: "Smartphone terms with a definition and why you should care.",
  });

export function GlossaryView({ locale }: { locale: Locale }) {
  return (
    <>
      <section className="page-head section-shell">
        <p className="eyebrow">{t(locale, "Glossary")}</p>
        <h1>{t(locale, "Terms, translated.")}</h1>
        <p className="lede">
          {t(locale, "Each term has a short definition and the practical reason it matters. Across the site, these terms open as tooltips when you tap them.")}
        </p>
      </section>
      <section className="section-shell" style={{ paddingBottom: 80 }}>
        <div className="glossary-list">
          {glossary.map((g) => (
            <article key={g.id} id={g.id}>
              <h2>
                {g.term}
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
