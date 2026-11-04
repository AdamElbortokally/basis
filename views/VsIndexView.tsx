import { BreadcrumbLd, JsonLd } from "../components/JsonLd.tsx";
import { arrow, href, t, type Locale } from "../lib/i18n.ts";
import { itemListLd } from "../lib/jsonld.ts";
import { localizePhone } from "../lib/localize.ts";
import { pageMeta } from "../lib/meta.ts";
import { featuredPairs, pairSlug } from "../lib/phones.ts";
import { VS_GROUPS, vsGroup, vsVerdict } from "../lib/vs-index.ts";

export const vsIndexMeta = (locale: Locale) => pageMeta(locale, "/vs/");

export function VsIndexView({ locale }: { locale: Locale }) {
  const rows = featuredPairs().map(([a, b]) => {
    const [la, lb] = [a, b].map((p) => localizePhone(p, locale));
    return {
      group: vsGroup(a, b),
      slug: pairSlug(a, b),
      name: t(locale, "{a} vs {b}", { a: la.identity.model, b: lb.identity.model }),
      verdict: vsVerdict(la, lb, locale),
    };
  });
  const groups = VS_GROUPS.map((g) => ({ ...g, rows: rows.filter((r) => r.group === g.id) })).filter((g) => g.rows.length);
  return (
    <>
      <BreadcrumbLd locale={locale} trail={["/compare/", "/vs/"]} />
      <JsonLd data={itemListLd(locale, t(locale, "All pre-built comparisons"), rows.map((r) => ({ name: r.name, path: `/vs/${r.slug}/` })))} />
      <section className="page-head section-shell">
        <p className="eyebrow">{t(locale, "Popular comparisons")}</p>
        <h1>{t(locale, "Every comparison, grouped by the question it answers.")}</h1>
        <p className="lede">
          {t(locale, "Each line is worked out from the same scores as the comparison page it links to. Any other pair works on the live comparison page.")}
        </p>
      </section>
      {groups.map((g) => (
        <section key={g.id} className="section section-shell" aria-labelledby={`vs-${g.id}`}>
          <h2 id={`vs-${g.id}`}>{t(locale, g.title)}</h2>
          <p className="lede">{t(locale, g.blurb)}</p>
          <ul className="pair-list vs-index">
            {g.rows.map((r) => (
              <li key={r.slug}>
                <a href={href(locale, `/vs/${r.slug}/`)}>
                  <strong>{r.name}</strong> {arrow(locale)}
                  <span className="vs-verdict">{r.verdict}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <section className="section section-shell" style={{ paddingBottom: 80 }}>
        <a className="text-link" href={href(locale, "/compare/")}>
          {t(locale, "Compare any two phones")} <span>{arrow(locale)}</span>
        </a>
      </section>
    </>
  );
}
