// Page titles and descriptions, computed straight from the data for every page in both languages
// (lib/seo.ts), so a missing translation or a duplicate fails `npm run validate` before anything is built.
//   - every title and description exists, ends in the brand, and stays inside the length limits;
//   - Arabic pages have Arabic titles, English pages have none (the old bug: Arabic pages in English);
//   - no two pages share a title or a description, per language;
//   - a phone title only says "battery test" when the phone has a counted independent battery result;
//   - a phone title only names a price in Egypt or Saudi Arabia when the page shows a fresh official-store price there.
// The built pages themselves (one h1, canonical and hreflang pairs, JSON-LD, sitemap) are checked after
// `next build` by scripts/check-out.ts.
import { explainers } from "../data/explainers.ts";
import { featuredPairs, phones } from "../lib/phones.ts";
import { pairSlug } from "../lib/phones.ts";
import { localPrices } from "../lib/prices.ts";
import { BRAND, PAGE_META, batteryTested, explainerText, pageText, phoneText, vsText } from "../lib/seo.ts";

/** Hard limits. Titles aim at 60 (see TITLE_TARGET); Google cuts at about 600px, roughly 60-70 characters. */
export const LIMITS = { titleMax: 75, descMin: 70, descMax: 165 };
const ARABIC = /[؀-ۿ]/;

const problems: string[] = [];
const warnings: string[] = [];
const seen = { title: new Map<string, string>(), description: new Map<string, string>() };

function check(locale: "en" | "ar", url: string, title: string, description: string, opts: { descArabicIsWarning?: boolean } = {}) {
  const at = `${locale} ${url}`;
  if (!title.trim()) problems.push(`${at}: empty title`);
  if (!description.trim()) problems.push(`${at}: empty description`);
  if (!title.endsWith(` | ${BRAND}`)) problems.push(`${at}: title must end with " | ${BRAND}": ${title}`);
  if (title.length > LIMITS.titleMax) problems.push(`${at}: title is ${title.length} characters (max ${LIMITS.titleMax}): ${title}`);
  if (description.length < LIMITS.descMin || description.length > LIMITS.descMax)
    problems.push(`${at}: description is ${description.length} characters (${LIMITS.descMin}-${LIMITS.descMax}): ${description}`);
  if (locale === "ar") {
    if (!ARABIC.test(title)) problems.push(`${at}: Arabic page has a title with no Arabic: ${title}`);
    if (!ARABIC.test(description)) (opts.descArabicIsWarning ? warnings : problems).push(`${at}: Arabic page has a description with no Arabic: ${description}`);
  } else {
    if (ARABIC.test(title)) problems.push(`${at}: English page has Arabic in its title: ${title}`);
    if (ARABIC.test(description)) problems.push(`${at}: English page has Arabic in its description`);
  }
  for (const [kind, value] of [["title", title], ["description", description]] as const) {
    const key = `${locale}|${value}`;
    const other = seen[kind].get(key);
    if (other) problems.push(`${at}: same ${kind} as ${other}`);
    else seen[kind].set(key, url);
  }
}

let pages = 0;
for (const locale of ["en", "ar"] as const) {
  for (const path of Object.keys(PAGE_META)) {
    const { title, description } = pageText(locale, path);
    check(locale, path, title, description);
    pages++;
  }
  for (const e of explainers) {
    const x = explainerText(e.slug, locale)!;
    check(locale, `/learn/${e.slug}/`, x.title, x.description, { descArabicIsWarning: true });
    pages++;
  }
  for (const p of phones) {
    const { title, description } = phoneText(p, locale);
    check(locale, `/phones/${p.identity.slug}/`, title, description, { descArabicIsWarning: true });
    // The title may only mention a battery test the phone page can show.
    const claims = /battery test|اختبار البطارية/.test(title);
    if (claims && !batteryTested(p)) problems.push(`${locale} /phones/${p.identity.slug}/: title claims a battery test but the phone has no counted independent battery evidence`);
    const at = `${locale} /phones/${p.identity.slug}/`;
    if (/(^|\s)سعر\s|\bprice\b/i.test(title)) {
      if (/مصر|egypt/i.test(title) && !localPrices(p.identity.slug, "EG").length) problems.push(`${at}: title names a price in Egypt but no fresh official-store price is tracked there`);
      if (/السعودية|saudi/i.test(title) && !localPrices(p.identity.slug, "SA").length) problems.push(`${at}: title names a price in Saudi Arabia but no fresh official-store price is tracked there`);
    }
    pages++;
  }
  for (const [a, b] of featuredPairs()) {
    const { title, description } = vsText(a, b, locale);
    check(locale, `/vs/${pairSlug(a, b)}/`, title, description, { descArabicIsWarning: true });
    pages++;
  }
}

for (const w of warnings) console.warn(`  warning: ${w}`);
if (problems.length) {
  console.error(`✗ SEO titles and descriptions: ${problems.length} problem(s)`);
  for (const p of problems) console.error(`  - ${p}`);
  process.exit(1);
}
console.log(`✓ SEO: ${pages} page titles and descriptions are unique, in the right language and within limits`);
