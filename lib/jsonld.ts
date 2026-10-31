// Structured data (schema.org JSON-LD), built from the same data the pages show. Only what the site can
// stand behind: no Review, AggregateRating or rating markup (Basis scoring its own pages would be a
// self-serving review), no SearchAction (there is no site search) and no invented contact details.
import { href, msg, t, type Locale } from "./i18n.ts";
import { FOOTER_NAV, LEGAL_NAV, NAV, SITE } from "./site.ts";

/** An absolute address for a site path in the page's language. */
export const absUrl = (locale: Locale, path: string) => `${SITE.url}${href(locale, path)}`;

const ORG_ID = () => `${SITE.url}/#organization`;

/** The publisher reference shared by every page's markup. */
export const publisherRef = () => ({ "@type": "Organization", "@id": ORG_ID(), name: SITE.brand });

/** The site's Organization and WebSite entities, for the home page of each language. */
export function homeLd(locale: Locale) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": ORG_ID(),
        name: SITE.brand,
        alternateName: SITE.name,
        url: `${SITE.url}/`,
        ...(SITE.contactEmail ? { email: SITE.contactEmail } : {}),
      },
      {
        "@type": "WebSite",
        "@id": `${absUrl(locale, "/")}#website`,
        name: SITE.brand,
        alternateName: SITE.name,
        url: absUrl(locale, "/"),
        inLanguage: locale,
        publisher: { "@id": ORG_ID() },
      },
    ],
  };
}

/** A trail entry: a known site path (named like its navigation label) or an explicit page name. */
export type Crumb = string | { name: string; path: string };

const LABELS = new Map<string, string>([...FOOTER_NAV, ...LEGAL_NAV, ...NAV].map((n) => [n.href, n.label]));
LABELS.set("/ask/", msg("Ask Basis"));

/** BreadcrumbList: Home, then each entry, with absolute addresses and names in the page's language. */
export function breadcrumbLd(locale: Locale, trail: Crumb[]) {
  const all: { name: string; path: string }[] = [
    { name: t(locale, msg("Home")), path: "/" },
    ...trail.map((c) => {
      if (typeof c !== "string") return c;
      const label = LABELS.get(c);
      if (!label) throw new Error(`No breadcrumb name for ${c}`);
      return { name: t(locale, label), path: c };
    }),
  ];
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: all.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: absUrl(locale, c.path) })),
  };
}

/** ItemList of pages the visitor can see on the page (real items only). */
export function itemListLd(locale: Locale, name: string, items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    numberOfItems: items.length,
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, url: absUrl(locale, it.path) })),
  };
}
