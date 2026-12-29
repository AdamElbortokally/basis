// Titles and descriptions of the /best/<area>/ pages, in either language. Kept apart from the view so
// scripts/test-best-for.ts can check their lengths without rendering anything.
import type { Metadata } from "next";
import { withoutMarks } from "./bidi.ts";
import { pageFor, type BestPage, type PriceTierDef } from "./best-for.ts";
import { msg, t, tPlain, type Locale } from "./i18n.ts";
import { rawMeta } from "./meta.ts";
import { fullName } from "./names.ts";

// Price ranges worded for titles and sentences. In Arabic the range is spelled out, because "$400 – $799"
// reads back to front inside right-to-left text.
const TIER_PHRASE: Record<PriceTierDef["id"], string> = {
  "under-400": msg("under $400"),
  "400-799": msg("$400–$799"),
  "800-1099": msg("$800–$1,099"),
  "1100-plus": msg("$1,100 and up"),
};
export const tierPhrase = (locale: Locale, tier: PriceTierDef) => t(locale, TIER_PHRASE[tier.id]);

/** "Best Phone for Battery Life" or "Best Phone for Battery Life: Under $400", in the page's language. */
export function bestForTitle(locale: Locale, page: BestPage) {
  const name = t(locale, page.area.title);
  return page.tier ? t(locale, "{area}: {tier}", { area: name, tier: tierPhrase(locale, page.tier) }) : name;
}

const SUFFIX = " | Basis Phones";

/** Title, description and share card for a page, or {} when the combination has no page. */
export function bestForMeta(locale: Locale, areaSlug: string, tierId: string | null): Metadata {
  const page = pageFor(areaSlug, tierId);
  if (!page) return {};
  const { ranking } = page;
  const top = ranking.ranked[0];
  const T = (en: string, vars?: Record<string, string | number>) => tPlain(locale, en, vars);
  const aspect = T(page.area.aspect);
  const lead = top ? T("{name} leads with {score}/10.", { name: fullName(top.phone), score: top.score.toFixed(1) }) : "";
  const body = page.tier
    ? T("{n} phones ({tier}, US launch price) ranked for {aspect}, computed from sourced evidence.", {
        n: ranking.ranked.length,
        tier: withoutMarks(tierPhrase(locale, page.tier)),
        aspect,
      })
    : T("{n} phones ranked for {aspect}, computed from sourced evidence.", { n: ranking.ranked.length, aspect });
  const description = `${body} ${lead}`.trim().length <= 160 ? `${body} ${lead}`.trim() : body;
  const title = `${withoutMarks(bestForTitle(locale, page))}${SUFFIX}`;
  const meta = rawMeta(
    locale,
    page.path,
    title,
    description,
    { url: "/og.png", alt: T(msg("Basis — Technology, translated. What phone specs actually change.")) },
    "website",
  );
  return { ...meta, title: { absolute: title }, openGraph: { ...meta.openGraph, title } };
}

