import type { MetadataRoute } from "next";
import { featuredPairs, pairSlug, phones } from "../lib/phones.ts";
import { SITE } from "../lib/site.ts";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPaths = ["", "phones/", "best/", "compare/", "upgrade/", "translate/", "evidence/", "find-my-phone/", ...(SITE.askBasis ? ["ask/"] : []), "methodology/", "glossary/", "sources/", "about/", "contact/", "privacy/", "terms/", "cookies/"];
  return [
    ...staticPaths.map((p) => ({ url: `${SITE.url}/${p}` })),
    ...phones.map((p) => ({ url: `${SITE.url}/phones/${p.identity.slug}/`, lastModified: `${p.analysisUpdated}-01` })),
    ...featuredPairs().map(([a, b]) => ({
      url: `${SITE.url}/vs/${pairSlug(a, b)}/`,
      lastModified: `${[a.analysisUpdated, b.analysisUpdated].sort().reverse()[0]}-01`,
    })),
  ];
}
