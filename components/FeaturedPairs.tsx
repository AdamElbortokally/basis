import { arrow, href, t, type Locale } from "../lib/i18n.ts";
import { featuredPairs, pairSlug } from "../lib/phones.ts";

/** Links to the pre-built /vs/ comparison pages, optionally only those involving some phones. */
export function FeaturedPairs({ locale, only, skip }: { locale: Locale; only?: string[]; skip?: string }) {
  const list = featuredPairs().filter(
    ([a, b]) => pairSlug(a, b) !== skip && (!only || only.includes(a.identity.slug) || only.includes(b.identity.slug)),
  );
  if (!list.length) return null;
  return (
    <ul className="pair-list">
      {list.map(([a, b]) => (
        <li key={pairSlug(a, b)}>
          <a href={href(locale, `/vs/${pairSlug(a, b)}/`)}>
            {t(locale, "{a} vs {b}", { a: a.identity.model, b: b.identity.model })} {arrow(locale)}
          </a>
        </li>
      ))}
    </ul>
  );
}
