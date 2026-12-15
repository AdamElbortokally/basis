// The feature registry: every tool and page on Basis, in one plain line each, so a visitor can find what
// exists. It feeds three things that always agree: the side menu
// (components/SideNav.tsx), the /features/ index (views/FeaturesView.tsx) and the build check that every
// address here exists in the built site (scripts/check-out.ts).
//
// Rules for an entry:
//  - `name` is the name the live page or control uses; `blurb` is one plain sentence and promises nothing
//    the feature does not do. Both are msg() so scripts/check-i18n.ts demands Arabic.
//  - `href` is an English site path (optionally with a #fragment). The fragment must be an id in the built
//    page; the build fails otherwise. For features that live on every phone page, use phoneHref() so the
//    link goes to a real sample phone page.
//  - `added` (YYYY-MM-DD, the day the feature went live) is optional. A feature shows a "New" badge for 14
//    days from it, decided at build time. Only features added since 2026-11-01 carry one, so the badge
//    stays rare; set it from the merge date, never a guess, and never in the future.
import { t, msg, href as localHref, type Locale, type Msg } from "../lib/i18n.ts";
import { type FeatureGroupId, type FeatureItem, isNew, searchText } from "../lib/features.ts";
import { latestChange } from "../lib/changelog-text.ts";
import { PRICES_FRESH } from "../lib/prices.ts";
import { SITE } from "../lib/site.ts";
import { phones } from "./phones/index.ts";

export interface Feature {
  id: string;
  group: FeatureGroupId;
  name: Msg;
  blurb: Msg;
  href: string;
  /** Words for where it lives when the address alone would not say (phone pages, the header). */
  where?: Msg;
  added?: string;
  /** Listed only when the site really has it (Ask Basis is off until its backend is switched on). */
  when?: () => boolean;
}

export const FEATURE_GROUPS: { id: FeatureGroupId; label: Msg; intro: Msg }[] = [
  { id: "find", label: msg("Find"), intro: msg("Choose a phone, or narrow the choice.") },
  { id: "understand", label: msg("Understand"), intro: msg("See how Basis works and what the specs mean.") },
  { id: "track", label: msg("Track"), intro: msg("Follow what changes, and what it costs where you live.") },
  { id: "ask", label: msg("Ask"), intro: msg("Put a question to Basis in your own words.") },
];

/**
 * One real phone page that shows every phone-page feature below: it has an earlier model to compare with, a
 * logged change and a current official store price. Falls back to the first phone if none has all three.
 */
export function samplePhone(): string {
  const priced = new Set(PRICES_FRESH.map((p) => p.slug));
  const pick =
    phones.find((p) => p.identity.predecessor && priced.has(p.identity.slug) && latestChange(p.identity.slug)) ??
    phones.find((p) => p.identity.predecessor) ??
    phones[0];
  return pick.identity.slug;
}

const phoneHref = (hash: string) => `/phones/${samplePhone()}/${hash}`;

const ON_PHONE_PAGE = msg("On every phone page");

export const FEATURES: Feature[] = [
  // FIND
  { id: "find-my-phone", group: "find", name: msg("Find my phone"), blurb: msg("Weigh what matters to you and get the best match, the compromise and the formula behind it."), href: "/find-my-phone/" },
  {
    id: "describe",
    group: "find",
    name: msg("Describe what you need"),
    blurb: msg("Say what you need in your own words and see every step of how Basis read it."),
    href: "/find-my-phone/#describe",
    where: msg("On Find my phone"),
  },
  { id: "best", group: "find", name: msg("Best by budget"), blurb: msg("The top phone in each price range for photos, video, gaming, work and battery life."), href: "/best/" },
  { id: "compare", group: "find", name: msg("Compare any two"), blurb: msg("Pick any two phones and see which wins each question, and by how much."), href: "/compare/" },
  { id: "vs", group: "find", name: msg("Popular comparisons"), blurb: msg("Ready-made head-to-heads, grouped by the question you are asking."), href: "/vs/", added: "2026-11-04" },
  { id: "phones", group: "find", name: msg("Phone library"), blurb: msg("Browse every researched phone and sort the list by score, price or newest."), href: "/phones/", added: "2026-11-04" },
  { id: "shortlist", group: "find", name: msg("Shortlist"), blurb: msg("Save phones with one tap and see them side by side. Kept in this browser only."), href: "/shortlist/", added: "2026-11-04" },
  { id: "easy", group: "find", name: msg("Easy picks"), blurb: msg("Phones for a parent or a first-time buyer: a simplified mode, long updates and good battery life, all evidenced."), href: "/easy/", added: "2026-12-15" },
  { id: "upgrade", group: "find", name: msg("Upgrade check"), blurb: msg("Pick your phone and a new one to see what you gain and what you give up."), href: "/upgrade/" },

  // UNDERSTAND
  { id: "methodology", group: "understand", name: msg("Methodology"), blurb: msg("How scores are computed, what counts as evidence and why gaps are never guessed."), href: "/methodology/" },
  { id: "evidence", group: "understand", name: msg("Evidence ledger"), blurb: msg("How much of the data is measured, merely claimed or still missing."), href: "/evidence/" },
  { id: "glossary", group: "understand", name: msg("Glossary"), blurb: msg("Spec terms in plain words, and why each one matters to you."), href: "/glossary/" },
  { id: "translate", group: "understand", name: msg("Spec translator"), blurb: msg("Paste any phone's specs and see what each figure changes in practice."), href: "/translate/" },
  { id: "learn", group: "understand", name: msg("Learn"), blurb: msg("Plain explainers on sensors, zoom, refresh rate, charging, updates and more."), href: "/learn/" },
  {
    id: "memory-squeeze",
    group: "understand",
    name: msg("2026 memory squeeze"),
    blurb: msg("Which new phones launched with less memory, storage or charging speed than the one they replace."),
    href: "/learn/memory-squeeze/",
    where: msg("In Learn"),
    added: "2026-11-04",
  },
  { id: "about", group: "understand", name: msg("About"), blurb: msg("Why Basis exists and what it will and will not do."), href: "/about/" },
  { id: "sources", group: "understand", name: msg("Sources"), blurb: msg("Every source behind the data, grouped by phone."), href: "/sources/" },

  // TRACK
  { id: "changes", group: "track", name: msg("What changed"), blurb: msg("A dated log of every score that moved, and why."), href: "/changes/" },
  {
    id: "changes-rss",
    group: "track",
    name: msg("Follow by RSS"),
    blurb: msg("The change log in your feed reader, with no account."),
    href: "/changes/feed.xml",
    where: msg("On What changed"),
  },
  {
    id: "phone-rss",
    group: "track",
    name: msg("Follow this phone by RSS"),
    blurb: msg("A feed of changes to one phone, for the phones you are watching."),
    href: phoneHref("#phone-hero"),
    where: ON_PHONE_PAGE,
    added: "2026-11-04",
  },
  {
    id: "watch-price",
    group: "track",
    name: msg("Watch this price"),
    blurb: msg("Get told when a store's price for a phone drops. It works on this device, with no account."),
    href: phoneHref("#prices"),
    where: ON_PHONE_PAGE,
  },
  {
    id: "same-for-less",
    group: "track",
    name: msg("Same for less"),
    blurb: msg("Cheaper phones that score as well in the same areas."),
    href: phoneHref("#value-title"),
    where: ON_PHONE_PAGE,
    added: "2026-11-24",
  },
  {
    id: "shop-checklist",
    group: "track",
    name: msg("Shop checklist"),
    blurb: msg("What to check in the store: this phone's name, official price and update promise from its evidence, then the tests to run before you pay."),
    href: phoneHref("#checklist"),
    where: ON_PHONE_PAGE,
    added: "2026-11-24",
  },
  {
    id: "follow-phone",
    group: "track",
    name: msg("Follow a phone"),
    blurb: msg("Follow a phone and Basis shows a banner on a later visit when its scores or evidence change. Saved on your device only."),
    href: phoneHref(""),
    where: ON_PHONE_PAGE,
    added: "2026-11-24",
  },
  {
    id: "install-app",
    group: "track",
    name: msg("Install Basis as an app"),
    blurb: msg("Add Basis to your Home Screen or app list so it opens like an app. Nothing extra is stored, and on iPhone it is what lets price-drop notifications arrive."),
    href: "/",
    where: msg("In the menu, on browsers that can install it"),
    added: "2026-11-26",
  },
  {
    id: "last-year",
    group: "track",
    name: msg("Compared with last year's model"),
    blurb: msg("What a new phone gave you more of, and what it gave you less of."),
    href: phoneHref("#changed-title"),
    where: ON_PHONE_PAGE,
    added: "2026-11-04",
  },
  {
    id: "proof",
    group: "track",
    name: msg("Show me the proof"),
    blurb: msg("Shows the source, evidence type and date under every value, with nothing saved."),
    href: phoneHref("#proof-toggle"),
    where: ON_PHONE_PAGE,
    added: "2026-11-04",
  },
  {
    id: "local-prices",
    group: "track",
    name: msg("Local prices and country picker"),
    blurb: msg("Official store prices in Egypt and Saudi Arabia, and prices in your currency."),
    href: phoneHref("#prices"),
    where: msg("On phone pages, and the country picker in the header"),
    added: "2026-11-02",
  },

  // ASK
  {
    id: "ask",
    group: "ask",
    name: msg("Ask Basis"),
    blurb: msg("An AI advisor you can ask in plain words. It is instructed to answer only from Basis's scores and evidence, and it can still make mistakes."),
    href: "/ask/",
    when: () => SITE.askBasis,
  },
];

/** The features that exist on this build. */
export const activeFeatures = () => FEATURES.filter((f) => !f.when || f.when());

/** Today as YYYY-MM-DD (UTC). The only clock read: it runs while the site is built, so pages stay static. */
export const buildDate = () => new Date().toISOString().slice(0, 10);

/** The registry in one language, ready for the panel and the index: text translated, links localised, badges decided. */
export function resolveFeatures(locale: Locale, today: string = buildDate()): FeatureItem[] {
  const other: Locale = locale === "en" ? "ar" : "en";
  return activeFeatures().map((f) => {
    const whereText = f.where ? t(locale, f.where) : null;
    const path = f.href.replace(/#.*/, "");
    return {
      id: f.id,
      group: f.group,
      name: t(locale, f.name),
      blurb: t(locale, f.blurb),
      where: whereText ?? localHref(locale, path),
      whereIsPath: !whereText,
      href: localHref(locale, f.href),
      isNew: isNew(f.added, today),
      hay: searchText(t(locale, f.name), t(locale, f.blurb), t(other, f.name), t(other, f.blurb)),
    };
  });
}

/** Group headings in one language. */
export const resolveGroups = (locale: Locale) => FEATURE_GROUPS.map((g) => ({ id: g.id, label: t(locale, g.label), intro: t(locale, g.intro) }));
