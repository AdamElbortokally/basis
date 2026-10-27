import { notFound } from "next/navigation";
import { ComparisonView } from "../components/ComparisonView.tsx";
import { FeaturedPairs } from "../components/FeaturedPairs.tsx";
import { compare } from "../lib/compare.ts";
import { arrow, href, t, type Locale } from "../lib/i18n.ts";
import { localizePhone } from "../lib/localize.ts";
import { rawMeta } from "../lib/meta.ts";
import { featuredPairs, pairSlug } from "../lib/phones.ts";
import type { PhoneData } from "../lib/types.ts";

// Curated pairs only (data/featured-pairs.ts); every other pair runs live on /compare/.
export const vsParams = () => featuredPairs().map(([a, b]) => ({ pair: pairSlug(a, b) }));
const find = (pair: string) => featuredPairs().find(([a, b]) => pairSlug(a, b) === pair);

/** One line per question, from the same computed verdicts the page shows. */
function summary(a: PhoneData, b: PhoneData, locale: Locale) {
  const c = compare(a, b, locale);
  return c.questions
    .map((q) => {
      if (q.winner === "a" || q.winner === "b") return `${q.question} ${(q.winner === "a" ? a : b).identity.model}.`;
      return `${q.question} ${q.winner === "tie" ? t(locale, "Too close to call.") : t(locale, "Not enough evidence yet.")}`;
    })
    .join(" ");
}

export function vsMeta(locale: Locale, pair: string) {
  const found = find(pair);
  if (!found) return {};
  const [a, b] = found;
  const title = t(locale, "{a} vs {b}: which is better for you?", { a: a.identity.model, b: b.identity.model });
  const full = `${summary(a, b, locale)} ${t(locale, "Question-by-question Basis comparison from computed, sourced scores.")}`;
  const description = full.length > 300 ? `${full.slice(0, 297).replace(/\s+\S*$/, "")}…` : full;
  const alt = t(locale, "{a} vs {b}: Basis scores side by side", { a: a.identity.model, b: b.identity.model });
  return rawMeta(locale, `/vs/${pair}/`, title, description, { url: `/vs/${pair}/card.png`, alt });
}

export function VsView({ locale, pair }: { locale: Locale; pair: string }) {
  const found = find(pair);
  if (!found) notFound();
  const [a, b] = found.map((p) => localizePhone(p, locale));
  return (
    <>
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
