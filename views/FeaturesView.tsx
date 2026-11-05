import { BreadcrumbLd } from "../components/JsonLd.tsx";
import { resolveFeatures, resolveGroups } from "../data/features.ts";
import { t, type Locale } from "../lib/i18n.ts";
import { pageMeta } from "../lib/meta.ts";

export const featuresMeta = (locale: Locale) => pageMeta(locale, "/features/");

/** Every feature as a plain static list: the same registry as the "Explore" panel, for visitors without JavaScript, search engines and sharing. */
export function FeaturesView({ locale }: { locale: Locale }) {
  const items = resolveFeatures(locale);
  const groups = resolveGroups(locale);
  return (
    <>
      <BreadcrumbLd locale={locale} trail={["/features/"]} />
      <section className="page-head section-shell">
        <p className="eyebrow">{t(locale, "Features")}</p>
        <h1>{t(locale, "Everything Basis can do, in one place.")}</h1>
        <p className="lede">
          {t(locale, "Each tool and page, with one plain line on what it is for. On any page, the Explore tab at the edge of the screen opens this same list.")}
        </p>
      </section>
      <section className="section-shell features-index" style={{ paddingBottom: 80 }}>
        {groups.map((g) => (
          <div className="features-group" key={g.id}>
            <div className="features-group-head">
              <h2>{g.label}</h2>
              <p>{g.intro}</p>
            </div>
            <ul>
              {items
                .filter((f) => f.group === g.id)
                .map((f) => (
                  <li key={f.id}>
                    <h3>
                      <a href={f.href}>{f.name}</a>
                      {f.isNew ? <span className="new-badge">{t(locale, "New")}</span> : null}
                    </h3>
                    <p>{f.blurb}</p>
                    <small dir={f.whereIsPath ? "ltr" : undefined}>{f.where}</small>
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </section>
    </>
  );
}
