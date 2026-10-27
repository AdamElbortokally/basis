// RSS 2.0 feed of the "What changed" log, one item per entry, newest first. Served as a static file
// at /changes/feed.xml (and /ar/changes/feed.xml) by the route handlers in app/.
import { changesNewestFirst, entryLines, entryTitle } from "./changelog-text.ts";
import { href, t, type Locale } from "./i18n.ts";
import { SITE } from "./site.ts";

/** Items in the feed; the page keeps the full log. */
const LIMIT = 100;

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
/** RFC 822 date for a YYYY-MM-DD entry date. */
const rfc822 = (d: string) => new Date(`${d}T00:00:00Z`).toUTCString();

export function changesFeed(locale: Locale): string {
  const page = `${SITE.url}${href(locale, "/changes/")}`;
  const self = `${SITE.url}${href(locale, "/changes/feed.xml")}`;
  const items = changesNewestFirst().slice(0, LIMIT);
  const body = items
    .map(({ entry, id }) => {
      const link = `${page}#${id}`;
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
    `<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">`,
    "  <channel>",
    `    <title>${esc(t(locale, "What changed | Basis"))}</title>`,
    `    <link>${esc(page)}</link>`,
    `    <atom:link href="${esc(self)}" rel="self" type="application/rss+xml"/>`,
    `    <description>${esc(t(locale, "Every score that moved on Basis, and why."))}</description>`,
    `    <language>${locale}</language>`,
    ...(items.length ? [`    <lastBuildDate>${rfc822(items[0].entry.date)}</lastBuildDate>`] : []),
    body,
    "  </channel>",
    "</rss>",
    "",
  ].join("\n");
}
