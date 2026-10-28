import type { MetadataRoute } from "next";
import { href } from "../lib/i18n.ts";
import { explainers } from "../data/explainers.ts";
import { BEST_PAGES } from "../lib/best-for.ts";
import { CHANGELOG } from "../data/changelog.ts";
import { featuredPairs, pairSlug, phones } from "../lib/phones.ts";
import { SITE } from "../lib/site.ts";

export const dynamic = "force-static";

/** Each page in both languages, each entry pointing at its counterpart (hreflang). */
function both(path: string, lastModified?: string): MetadataRoute.Sitemap {
  const languages = { en: `${SITE.url}${path}`, ar: `${SITE.url}${href("ar", path)}` };
  return [
    { url: languages.en, lastModified, alternates: { languages } },
    { url: languages.ar, lastModified, alternates: { languages } },
  ];
}

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPaths = ["", "phones/", "best/", "compare/", "upgrade/", "translate/", "evidence/", "find-my-phone/", ...(SITE.askBasis ? ["ask/"] : []), "methodology/", "learn/", "glossary/", "sources/", "about/", "contact/", "privacy/", "terms/", "cookies/"];
  return [
    ...staticPaths.flatMap((p) => both(`/${p}`)),
    ...BEST_PAGES.flatMap((p) => both(p.path)),
    ...explainers.flatMap((e) => both(`/learn/${e.slug}/`)),
    ...both("/changes/", CHANGELOG.at(-1)?.date),
    ...phones.flatMap((p) => both(`/phones/${p.identity.slug}/`, `${p.analysisUpdated}-01`)),
    ...featuredPairs().flatMap(([a, b]) => both(`/vs/${pairSlug(a, b)}/`, `${[a.analysisUpdated, b.analysisUpdated].sort().reverse()[0]}-01`)),
  ];
}
