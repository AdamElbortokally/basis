import { withoutMarks } from "./bidi.ts";
import type { Metadata } from "next";
import { href, msg, t, type Locale } from "./i18n.ts";
import { pageText } from "./seo.ts";
import { shareImages } from "./site.ts";

/** The site's share card in the page's language (/og.png, /ar/og.png). */
export const siteShare = (locale: Locale) =>
  shareImages(href(locale, "/og.png"), t(locale, msg("Basis — Technology, translated. What phone specs actually change.")));

/**
 * Page metadata in either language: canonical address, the hreflang pair (so search engines show the
 * Arabic page to Arabic searchers and vice versa) and the share preview. `path` is the English path;
 * the title and description come from PAGE_META in lib/seo.ts.
 */
export function pageMeta(locale: Locale, path: string): Metadata {
  const { title, description } = pageText(locale, path);
  return rawMeta(locale, path, title, description, { url: "/og.png", alt: t(locale, msg("Basis — Technology, translated. What phone specs actually change.")) }, "website");
}

/**
 * Metadata for a page whose full title (brand suffix included, see fullTitle in lib/seo.ts) and description
 * are already in the page's language (phones, comparisons, explainers), with the page's own share card:
 * `card.url` is its English path, `card.alt` already translated.
 */
export function rawMeta(
  locale: Locale,
  path: string,
  title: string,
  description: string,
  card: { url: string; alt: string },
  type: "website" | "article" = "article",
): Metadata {
  [title, description] = [title, description].map(withoutMarks);
  const images = shareImages(href(locale, card.url), withoutMarks(card.alt));
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: href(locale, path), languages: { en: path, ar: href("ar", path), "x-default": path } },
    openGraph: { title, description, url: href(locale, path), type, locale: locale === "ar" ? "ar_EG" : "en_US", images },
    twitter: { card: "summary_large_image", images },
  };
}
