// Every page title and description in one place, in both languages, so scripts/check-seo.ts can compute
// all of them without rendering a page. Kept free of .tsx imports for the same reason.
//
// The brand is "Basis Phones", not "Basis": plain "Basis" is also a cordless office phone and a Dutch word
// for entry-level phones, so every title ends with the full name and leads with the words people search.
// Titles aim at 60 characters including the suffix, descriptions at 150-160; scripts/check-seo.ts enforces
// the hard limits.
import { withoutMarks } from "./bidi.ts";
import { compare } from "./compare.ts";
import { msg, tPlain, type Locale, type Msg } from "./i18n.ts";
import { xtPlain } from "./learn.ts";
import { localizePhonePlain } from "./localize.ts";
import { fullName } from "./names.ts";
import { localPrices } from "./prices.ts";
import { scoreFactor } from "./scoring.ts";
import type { PhoneData } from "./types.ts";
import { explainerBySlug } from "../data/explainers.ts";

export const BRAND = "Basis Phones";

export const fullTitle = (title: string) => `${title} | ${BRAND}`;

/** Longest title (suffix included) the ladders below aim for before falling back to a shorter wording. */
export const TITLE_TARGET = 62;

/** Cuts text to `max` characters: at the last sentence end that leaves a real description, else at a word with an ellipsis. */
export function clamp(text: string, max = 160): string {
  if (text.length <= max) return text;
  const head = text.slice(0, max);
  const stop = Math.max(head.lastIndexOf(". "), head.lastIndexOf("؟ "), head.lastIndexOf("! "));
  if (stop >= 80) return head.slice(0, stop + 1);
  return `${head.slice(0, max - 1).replace(/[\s,;:—-]+\S*$/, "")}…`;
}

/** The first wording whose full title fits; the last one is the fallback. */
const fit = (options: string[]) => options.find((o) => fullTitle(o).length <= TITLE_TARGET) ?? options[options.length - 1];

interface PageText {
  title: Msg;
  description: Msg;
}

/** Fixed pages, by English path. Every string here is translated in lib/i18n-ar.ts (msg() puts it in the check). */
export const PAGE_META: Record<string, PageText> = {
  "/": {
    title: msg("Phone specs explained: what they change for you"),
    description: msg("Phone specs explained in plain words. See what each spec lets you do, with computed scores, sourced evidence and clear gaps where data is still pending."),
  },
  "/phones/": {
    title: msg("Smartphone specs and scores, phone by phone"),
    description: msg("Browse researched smartphones by brand, price and best use, with specs, computed scores and how much of each score rests on verified evidence."),
  },
  "/best/": {
    title: msg("Best phones by budget: top picks at each price"),
    description: msg("The best phone in each price range for photos, video, gaming, work and battery life, ranked by computed scores from sourced evidence, not opinion."),
  },
  "/compare/": {
    title: msg("Compare phones side by side: which is better?"),
    description: msg("Compare any two phones question by question: camera, video, gaming, battery, work, travel and value. Verdicts come from computed, sourced scores."),
  },
  "/vs/": {
    title: msg("Popular phone comparisons: who wins, at a glance"),
    description: msg("Every pre-built phone comparison in one place, grouped by the question you are asking, each with a one-line verdict computed from sourced scores."),
  },
  "/easy/": {
    title: msg("Easy phones for parents and first-time buyers"),
    description: msg("Phones with an official simplified mode, an evidenced update promise of at least 5 years and above-median battery life. Criteria shown, nothing guessed."),
  },
  "/upgrade/": {
    title: msg("Phone upgrade check: is the new one worth it?"),
    description: msg("Pick the phone you have and the one you're considering. See what you gain and what you give up, from sourced evidence only and with no guesses where data is missing."),
  },
  "/translate/": {
    title: msg("Phone spec translator: what the specs mean"),
    description: msg("Paste the specs of any phone, even one Basis hasn't analysed, and see what each figure changes in practice and how it compares with the phones Basis has researched."),
  },
  "/evidence/": {
    title: msg("Phone spec evidence: measured or just claimed?"),
    description: msg("How much of Basis's phone data is independently measured, how much is a manufacturer's claim, and what is still missing: a public ledger of the evidence."),
  },
  "/find-my-phone/": {
    title: msg("Find my phone: the best one for how you use it"),
    description: msg("Weight photography, video, gaming, battery, productivity, travel and value. Basis shows the best match, the % fit, the compromise and the formula behind it."),
  },
  "/ask/": {
    title: msg("AI phone advisor: ask which phone suits you"),
    description: msg("Ask in plain words which phone suits you. An AI advisor working from Basis's phones, scores and evidence. It can make mistakes, so check the phone page."),
  },
  "/methodology/": {
    title: msg("How phone scores work: the Basis method"),
    description: msg("How Basis scores phones: the evidence hierarchy, claims versus measurements, missing data and evidence coverage, and why raw specs are not simply ranked."),
  },
  "/learn/": {
    title: msg("Learn phone tech: what each spec really does"),
    description: msg("Plain-language explainers on sensor size, zoom, video, refresh rate, throttling, battery, charging and updates, with the researched phones measured against each."),
  },
  "/learn/memory-squeeze/": {
    title: msg("2026 memory squeeze: which phones gave you less"),
    description: msg("Which new phones launched with less RAM, less storage, slower charging or a higher price than the model they replace? Generated from Basis's own sourced data."),
  },
  "/glossary/": {
    title: msg("Phone specs glossary: terms in plain words"),
    description: msg("LTPO, OIS, periscope, vapor chamber, UFS, LPDDR, SoC, ISP, ProRes, HDR, OLED and more: short definitions and why each one matters to you."),
  },
  "/sources/": {
    title: msg("Phone spec sources: every source, by phone"),
    description: msg("Every manufacturer page, review and lab test behind Basis's phone analysis, grouped by phone and marked verified or unavailable."),
  },
  "/features/": {
    title: msg("Every Basis feature, and where to find it"),
    description: msg("Every tool and page on Basis Phones in one list, grouped into Find, Understand, Track and Ask, each with a plain one-line description and a link."),
  },
  "/changes/": {
    title: msg("Phone score changes: every update, dated"),
    description: msg("A dated public log of every Basis score that moved and why: new phones, new test results, corrected evidence and changes to the scoring method."),
  },
  "/about/": {
    title: msg("About: an evidence-led phone spec guide"),
    description: msg("Basis explains what smartphone hardware actually lets you do, for buyers who want an answer and for enthusiasts who want to check the work."),
  },
  "/contact/": {
    title: msg("Contact us: corrections and better sources"),
    description: msg("How to reach Basis Phones: send a correction, suggest a better source or make a privacy request."),
  },
  "/privacy/": {
    title: msg("Privacy policy"),
    description: msg("What Basis Phones collects (very little), why, who processes it, how long it is kept and what rights you have."),
  },
  "/terms/": {
    title: msg("Terms of use"),
    description: msg("The terms for using Basis: free information, no professional advice, how Ask Basis may be used, and refunds (none needed, since nothing is sold)."),
  },
  "/shortlist/": {
    title: msg("Your phone shortlist: saved in this browser"),
    description: msg("The phones you saved, with price and scores side by side and shortcuts to compare them. Kept in your browser only: no account, nothing sent."),
  },
  "/cookies/": {
    title: msg("Cookie policy: no cookies, no trackers"),
    description: msg("Basis sets no cookies and uses no trackers. The only things saved on your device are your own choices: colour theme, currency and any prices or tests you watch."),
  },
};

/** The page's title (suffix included) and description in the page's language. */
export function pageText(locale: Locale, path: string): { title: string; description: string } {
  const m = PAGE_META[path];
  return { title: fullTitle(tPlain(locale, m.title)), description: tPlain(locale, m.description) };
}

/** True when the phone has a counted, independently measured battery-life result: the only case its title says "battery test". */
export const batteryTested = (p: PhoneData) => {
  const f = scoreFactor(p, "independent-endurance", 0);
  return f.counted && f.entry?.evidence === "Independent measurement";
};

const PHONE_TESTED = [msg("{name} specs & battery test: scores explained"), msg("{name} specs & battery test"), msg("{name} specs and scores")];
const PHONE_UNTESTED = [msg("{name} specs & scores explained"), msg("{name} specs and scores")];

/**
 * Arabic phone titles lead with "سعر … في مصر" (the way the phone is searched in Egypt and Saudi Arabia), but only
 * for a market where the page shows a fresh official-store price at build time. Without one, the title never
 * promises a price. English titles are unchanged.
 */
const PRICE_BOTH = msg("{name} price and specs in Egypt and Saudi Arabia");
const PRICE_ONE = msg("{name} price and specs in {country}");
const PRICE_BOTH_SHORT = msg("{name} price in Egypt and Saudi Arabia");
const PRICE_ONE_SHORT = msg("{name} price in {country}");
const COUNTRY_NAMES = { EG: msg("Egypt"), SA: msg("Saudi Arabia") } as const;

function priceTitles(base: PhoneData, locale: Locale, name: string): string[] {
  if (locale !== "ar") return [];
  const priced = (["EG", "SA"] as const).filter((m) => localPrices(base.identity.slug, m).length > 0);
  const one = (o: Msg) => priced.map((m) => tPlain(locale, o, { name, country: tPlain(locale, COUNTRY_NAMES[m]) }));
  const both = priced.length === 2 ? [tPlain(locale, PRICE_BOTH, { name }), tPlain(locale, PRICE_BOTH_SHORT, { name })] : [];
  return [...both, ...one(PRICE_ONE), ...one(PRICE_ONE_SHORT)];
}

export function phoneText(base: PhoneData, locale: Locale): { title: string; description: string } {
  const p = localizePhonePlain(base, locale);
  const name = fullName(p);
  const priceFirst = priceTitles(base, locale, name).filter((o) => fullTitle(o).length <= TITLE_TARGET);
  const title = fit([...priceFirst, ...(batteryTested(base) ? PHONE_TESTED : PHONE_UNTESTED).map((o) => tPlain(locale, o, { name }))]);
  // The verdict, then the longest closing line that still fits in 160 characters.
  const closers = [tPlain(locale, "Evidence-led Basis analysis of the {name}: computed scores, sources and limits.", { name }), tPlain(locale, "Computed scores, sources and limits.")];
  const description = closers.map((c) => `${p.verdict.headline} ${c}`).find((d) => d.length <= 160) ?? clamp(p.verdict.headline);
  return { title: fullTitle(title), description };
}

const VS_TITLES = [msg("{a} vs {b}: specs, camera & battery compared"), msg("{a} vs {b}: which is better?"), msg("{a} vs {b}")];

/** One line per question, from the same computed verdicts the comparison page shows. */
export function vsSummary(a: PhoneData, b: PhoneData, locale: Locale) {
  const c = compare(a, b, locale);
  return c.questions
    .map((q) => {
      if (q.winner === "a" || q.winner === "b") return `${q.question} ${(q.winner === "a" ? a : b).identity.model}.`;
      return `${q.question} ${q.winner === "tie" ? (q.tie?.atTop ? tPlain(locale, "Both at the top of our scale.") : tPlain(locale, "Too close to call.")) : q.uneven ? tPlain(locale, "Not tested the same way.") : tPlain(locale, "Not enough evidence yet.")}`;
    })
    .join(" ");
}

export function vsText(baseA: PhoneData, baseB: PhoneData, locale: Locale): { title: string; description: string } {
  const [a, b] = [baseA, baseB].map((p) => localizePhonePlain(p, locale));
  const vars = { a: a.identity.model, b: b.identity.model };
  const title = fit(VS_TITLES.map((o) => tPlain(locale, o, vars)));
  return { title: fullTitle(title), description: clamp(`${tPlain(locale, "{a} vs {b}, question by question.", vars)} ${withoutMarks(vsSummary(a, b, locale))}`) };
}

export function explainerText(slug: string, locale: Locale): { title: string; description: string } | null {
  const e = explainerBySlug[slug];
  if (!e) return null;
  return { title: fullTitle(fit([xtPlain(locale, e.headline), xtPlain(locale, e.title)])), description: clamp(xtPlain(locale, e.summary)) };
}
