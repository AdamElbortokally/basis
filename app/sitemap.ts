import type { MetadataRoute } from "next";
import { href } from "../lib/i18n.ts";
import { explainers } from "../data/explainers.ts";
import { BEST_PAGES } from "../lib/best-for.ts";
import { CHANGELOG } from "../data/changelog.ts";
import { latestChange } from "../lib/changelog-text.ts";
import { featuredPairs, pairSlug, phones } from "../lib/phones.ts";
import { SITE } from "../lib/site.ts";

export const dynamic = "force-static";

/**
 * Each page in both languages, each entry pointing at its counterpart (hreflang, with x-default as the English page).
 * `lastModified` is only ever a real date from the data; a page with none gets no lastmod rather than a made-up one.
 */
function both(path: string, lastModified?: string): MetadataRoute.Sitemap {
  const languages = { en: `${SITE.url}${path}`, ar: `${SITE.url}${href("ar", path)}`, "x-default": `${SITE.url}${path}` };
  return [
    { url: languages.en, lastModified, alternates: { languages } },
    { url: languages.ar, lastModified, alternates: { languages } },
  ];
}

/** When a phone's page last changed: its newest entry in the "What changed" log, or else the month of its analysis (a valid lastmod on its own). */
function phoneDate(p: (typeof phones)[number]): string {
  const logged = latestChange(p.identity.slug)?.entry.date;
  return logged && logged.slice(0, 7) >= p.analysisUpdated ? logged : p.analysisUpdated;
}

export default function sitemap(): MetadataRoute.Sitemap {
  // Pages that list every phone change when any score does.
  const lastScoreChange = CHANGELOG.map((e) => e.date).sort().at(-1);
  const dated: Record<string, string | undefined> = {
    "": lastScoreChange,
    "phones/": lastScoreChange,
    "best/": lastScoreChange,
    "compare/": lastScoreChange,
    "vs/": lastScoreChange,
    "privacy/": SITE.legalUpdated,
    "terms/": SITE.legalUpdated,
    "cookies/": SITE.legalUpdated,
  };
  const staticPaths = ["", "phones/", "best/", "compare/", "vs/", "upgrade/", "easy/", "translate/", "evidence/", "find-my-phone/", ...(SITE.askBasis ? ["ask/"] : []), "methodology/", "learn/", "glossary/", "features/", "sources/", "about/", "contact/", "privacy/", "terms/", "cookies/"];
  return [
    ...staticPaths.flatMap((p) => both(`/${p}`, dated[p])),
    ...BEST_PAGES.flatMap((p) => both(p.path, lastScoreChange)),
    ...explainers.flatMap((e) => both(`/learn/${e.slug}/`)),
    ...both("/learn/memory-squeeze/", lastScoreChange),
    ...both("/changes/", lastScoreChange),
    ...phones.flatMap((p) => both(`/phones/${p.identity.slug}/`, phoneDate(p))),
    ...featuredPairs().flatMap(([a, b]) => both(`/vs/${pairSlug(a, b)}/`, [phoneDate(a), phoneDate(b)].sort().at(-1))),
  ];
}
