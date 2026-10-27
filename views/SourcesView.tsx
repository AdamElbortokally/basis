import { href, t, type Locale } from "../lib/i18n.ts";
import { pageMeta } from "../lib/meta.ts";
import { fullName, phones } from "../lib/phones.ts";

export const sourcesMeta = (locale: Locale) =>
  pageMeta(locale, "/sources/", {
    title: "Sources — every source Basis uses, by phone",
    description: "Every manufacturer page, review and lab test behind Basis's phone analysis, grouped by phone, with verification status.",
    ogTitle: "Sources | Basis",
    ogDescription: "Every source behind every Basis figure.",
  });

export function SourcesView({ locale }: { locale: Locale }) {
  const total = phones.reduce((s, p) => s + p.sources.length, 0);
  return (
    <>
      <section className="page-head section-shell">
        <p className="eyebrow">{t(locale, "Sources")}</p>
        <h1>{t(locale, "Every source, grouped by phone.")}</h1>
        <p className="lede">
          {t(
            locale,
            "{total} sources across {n} phones. “Verified” means the page was opened and the figure confirmed when it was checked. Unavailable sources are kept visible and excluded from scoring.",
            { total, n: phones.length },
          )}
        </p>
        {locale === "ar" ? <p className="updated">{t(locale, "Source titles and notes are kept in their original language.")}</p> : null}
      </section>
      <section className="section-shell" style={{ paddingBottom: 80 }}>
        {phones.map((p) => (
          <div className="source-group" id={p.identity.slug} key={p.identity.slug}>
            <h2>
              <a href={href(locale, `/phones/${p.identity.slug}/`)}>{fullName(p)}</a>
            </h2>
            <div className="table-wrap" tabIndex={0} role="region" aria-label={t(locale, "Sources for {phone}", { phone: p.identity.model })}>
              <table>
                <thead>
                  <tr>
                    <th scope="col">{t(locale, "Source")}</th>
                    <th scope="col">{t(locale, "Publisher")}</th>
                    <th scope="col">{t(locale, "Checked")}</th>
                    <th scope="col">{t(locale, "Status")}</th>
                  </tr>
                </thead>
                <tbody>
                  {p.sources.map((s) => (
                    <tr key={s.id}>
                      <td lang="en" dir="ltr">
                        {s.url && s.status === "verified" ? (
                          <a href={s.url} target="_blank" rel="noopener noreferrer">
                            {s.name}
                          </a>
                        ) : (
                          s.name
                        )}
                        {s.note ? <small>{s.note}</small> : null}
                      </td>
                      <td>{s.publisher}</td>
                      <td className="num">{s.accessed}</td>
                      <td>{s.status === "verified" ? t(locale, "Verified") : <span className="status-unavail">{t(locale, "Unavailable")}</span>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </section>
    </>
  );
}
