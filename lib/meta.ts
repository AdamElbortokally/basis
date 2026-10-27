import type { Metadata } from "next";
import { href, msg, t, type Locale } from "./i18n.ts";
import { shareImages } from "./site.ts";

/** The site's share card in the page's language (/og.png, /ar/og.png). */
export const siteShare = (locale: Locale) =>
  shareImages(href(locale, "/og.png"), t(locale, msg("Basis — Technology, translated. What phone specs actually change.")));

/**
 * Page metadata in either language: canonical address, the hreflang pair (so search engines show the
 * Arabic page to Arabic searchers and vice versa) and the share preview. `path` is the English path.
 */
export function pageMeta(
  locale: Locale,
  path: string,
  o: { title: string; description: string; ogTitle?: string; ogDescription?: string; type?: "website" | "article"; absoluteTitle?: boolean },
): Metadata {
  const title = t(locale, o.title);
  const description = t(locale, o.description);
  return {
    title: o.absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: href(locale, path), languages: { en: path, ar: href("ar", path), "x-default": path } },
    openGraph: {
      title: o.ogTitle ? t(locale, o.ogTitle) : `${title} | Basis`,
      description: o.ogDescription ? t(locale, o.ogDescription) : description,
      url: href(locale, path),
      type: o.type ?? "website",
      locale: locale === "ar" ? "ar_EG" : "en_US",
      images: siteShare(locale),
    },
    twitter: { card: "summary_large_image", images: siteShare(locale) },
  };
}

/**
 * Same, for pages whose title and description are already in the page's language (phones, comparisons),
 * with the page's own share card: `card.url` is its English path, `card.alt` already translated.
 */
export function rawMeta(
  locale: Locale,
  path: string,
  title: string,
  description: string,
  card: { url: string; alt: string },
  type: "website" | "article" = "article",
): Metadata {
  const images = shareImages(href(locale, card.url), card.alt);
  return {
    title,
    description,
    alternates: { canonical: href(locale, path), languages: { en: path, ar: href("ar", path), "x-default": path } },
    openGraph: { title: `${title} | Basis`, description, url: href(locale, path), type, locale: locale === "ar" ? "ar_EG" : "en_US", images },
    twitter: { card: "summary_large_image", images },
  };
}
