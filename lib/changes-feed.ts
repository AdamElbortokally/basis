// RSS 2.0 feed of the "What changed" log, one item per entry, newest first. Served as a static file
// at /changes/feed.xml (and /ar/changes/feed.xml) by the route handlers in app/.
import { withoutMarks } from "./bidi.ts";
import { changesForPhone, changesNewestFirst, entryLines, entryTitle } from "./changelog-text.ts";
import { href, t, type Locale } from "./i18n.ts";
import { fullName } from "./names.ts";
import { getPhone } from "./phones.ts";
import { SITE } from "./site.ts";

/** Items in the feed; the page keeps the full log. */
const LIMIT = 100;

const esc = (s: string) => withoutMarks(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
/** RFC 822 date for a YYYY-MM-DD entry date. */
const rfc822 = (d: string) => new Date(`${d}T00:00:00Z`).toUTCString();

/** The feed's address on the site, for the whole log or (with a slug) for one phone. */
export const feedPath = (slug?: string) => (slug ? `/changes/${slug}/feed.xml` : "/changes/feed.xml");

/** The whole log, or, with a phone's slug, only the entries that concern that phone. */
export function changesFeed(locale: Locale, slug?: string): string {
  const phone = slug ? getPhone(slug) : undefined;
  if (slug && !phone) throw new Error(`No phone ${slug}`);
  const name = phone ? fullName(phone) : "";
  const page = `${SITE.url}${href(locale, phone ? `/phones/${slug}/` : "/changes/")}`;
  const entriesPage = `${SITE.url}${href(locale, "/changes/")}`;
  const self = `${SITE.url}${href(locale, feedPath(slug))}`;
  const items = (slug ? changesForPhone(slug) : changesNewestFirst()).slice(0, LIMIT);
  const body = items
    .map(({ entry, id }) => {
      const link = `${entriesPage}#${id}`;
      return [
        "    <item>",
        `      <title>${esc(entryTitle(locale, entry))}</title>`,
        `      <link>${esc(link)}</link>`,
        `      <guid isPermaLink="true">${esc(link)}</guid>`,
        `      <pubDate>${rfc822(entry.date)}</pubDate>`,
        `      <description>${esc(entryLines(locale, entry).join("\n"))}</description>`,
        "    </item>",
      ].join("\n");
    })
    .join("\n");
  return [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    // A browser shows the feed as a readable page (public/feed.xsl); feed readers ignore this line.
    `<?xml-stylesheet type="text/xsl" href="/feed.xsl"?>`,
    `<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">`,
    "  <channel>",
    `    <title>${esc(phone ? t(locale, "{phone}: what changed | Basis", { phone: name }) : t(locale, "What changed | Basis"))}</title>`,
    `    <link>${esc(page)}</link>`,
    `    <atom:link href="${esc(self)}" rel="self" type="application/rss+xml"/>`,
    `    <description>${esc(phone ? t(locale, "Every score change and new evidence for {phone} on Basis.", { phone: name }) : t(locale, "Every score that moved on Basis, and why."))}</description>`,
    `    <language>${locale}</language>`,
    ...(items.length ? [`    <lastBuildDate>${rfc822(items[0].entry.date)}</lastBuildDate>`] : []),
    body,
    "  </channel>",
    "</rss>",
    "",
  ].join("\n");
}
