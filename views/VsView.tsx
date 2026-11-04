import { notFound } from "next/navigation";
import { BreadcrumbLd } from "../components/JsonLd.tsx";
import { ComparisonView } from "../components/ComparisonView.tsx";
import { FeaturedPairs } from "../components/FeaturedPairs.tsx";
import { arrow, href, t, type Locale } from "../lib/i18n.ts";
import { localizePhone } from "../lib/localize.ts";
import { rawMeta } from "../lib/meta.ts";
import { vsText } from "../lib/seo.ts";
import { featuredPairs, pairSlug } from "../lib/phones.ts";
import type { PhoneData } from "../lib/types.ts";

// Curated pairs only (data/featured-pairs.ts); every other pair runs live on /compare/.
export const vsParams = () => featuredPairs().map(([a, b]) => ({ pair: pairSlug(a, b) }));
const find = (pair: string) => featuredPairs().find(([a, b]) => pairSlug(a, b) === pair);

export function vsMeta(locale: Locale, pair: string) {
  const found = find(pair);
  if (!found) return {};
  const [a, b] = found;
  const { title, description } = vsText(a, b, locale);
  const alt = t(locale, "{a} vs {b}: Basis scores side by side", { a: a.identity.model, b: b.identity.model });
  return rawMeta(locale, `/vs/${pair}/`, title, description, { url: `/vs/${pair}/card.png`, alt });
}

export function VsView({ locale, pair }: { locale: Locale; pair: string }) {
  const found = find(pair);
  if (!found) notFound();
  const [a, b] = found.map((p) => localizePhone(p, locale));
  return (
    <>
      <BreadcrumbLd locale={locale} trail={["/compare/", "/vs/", { name: t(locale, "{a} vs {b}", { a: a.identity.model, b: b.identity.model }), path: `/vs/${pair}/` }]} />
      <ComparisonView a={a} b={b} locale={locale} />
      <section className="section section-shell" aria-labelledby="more-title" style={{ paddingBottom: 80 }}>
        <p className="eyebrow">{t(locale, "Keep comparing")}</p>
        <h2 id="more-title">{t(locale, "Other comparisons with these phones.")}</h2>
        <FeaturedPairs locale={locale} only={[a.identity.slug, b.identity.slug]} skip={pair} />
        <p style={{ marginTop: 24 }}>
          <a className="text-link" href={`${href(locale, "/compare/")}?a=${a.identity.slug}`}>
            {t(locale, "Compare the {phone} with any other phone", { phone: a.identity.model })} <span>{arrow(locale)}</span>
          </a>
        </p>
      </section>
    </>
  );
}
