// Official sale in Egypt and Saudi Arabia (data/availability.ts). Unknown is the default and never means "not sold".
import { AVAILABILITY, AVAILABILITY_STATUSES, type AvailabilityClaim, type AvailabilityCountry, type AvailabilityStatus } from "../data/availability.ts";
import { t, type Locale } from "./i18n.ts";
import { MARKETS, type Market } from "./prices.ts";

export const COUNTRY_KEY_OF: Record<Market, AvailabilityCountry> = { EG: "eg", SA: "sa" };

type Table = Record<string, Partial<Record<AvailabilityCountry, AvailabilityClaim>>>;

export function availabilityOf(slug: string, market: Market, table: Table = AVAILABILITY): AvailabilityClaim {
  return table[slug]?.[COUNTRY_KEY_OF[market]] ?? { status: "unknown" };
}

/** The plain line on a phone page. */
export function availabilityText(status: AvailabilityStatus, market: Market, locale: Locale = "en"): string {
  const country = t(locale, MARKETS[market].name);
  if (status === "official") return t(locale, "Officially sold in {country}: yes", { country });
  if (status === "not-sold") return t(locale, "Not officially sold in {country}: warranty and update support may differ", { country });
  if (status === "grey-import") return t(locale, "Reaches {country} as a grey import: warranty and update support may differ", { country });
  return t(locale, "Officially sold in {country}: not confirmed", { country });
}

const DAY = /^\d{4}-\d{2}-\d{2}$/;
// www.oppostore.com is OPPO's shop for Egypt only and www.vivostore.me vivo's for Saudi Arabia, so their address has no country part to look for.
// Nothing puts the country in front (sa.nothing.tech is its Saudi store), so that one address is named too.
const COUNTRY_HOST: Record<AvailabilityCountry, RegExp> = { eg: /\/\/[^/]*\/(?:[^?#]*\/)?eg(?:[/\-.]|$)|\/\/(?:www\.)?[^/]*\.eg\/|^https:\/\/www\.oppostore\.com\//i, sa: /\/\/[^/]*\/(?:[^?#]*\/)?sa(?:[/\-_.]|$)|\/\/(?:www\.)?[^/]*\.sa\/|^https:\/\/sa\.nothing\.tech\/|^https:\/\/www\.vivostore\.me\//i };

/**
 * Problems with the availability table, as messages (empty = fine). Rules: known phones and countries only;
 * a claim other than "unknown" needs an https URL on that country's page and a past check date; "not-sold"
 * needs a note; "grey-import" needs a note naming its source; and a phone with a tracked official-store page
 * (data/price-sources.ts) must be "official" with exactly that page.
 */
export function checkAvailability(
  table: Table,
  slugs: string[],
  sources: { slug: string; market: Market; url: string }[],
  today: string,
): string[] {
  const out: string[] = [];
  const known = new Set(slugs);
  for (const [slug, a] of Object.entries(table)) {
    if (!known.has(slug)) out.push(`${slug}: not a published phone`);
    for (const [c, claim] of Object.entries(a as Record<string, AvailabilityClaim>)) {
      const id = `${slug} ${c}`;
      if (!(c === "eg" || c === "sa")) { out.push(`${id}: unknown country (only eg and sa)`); continue; }
      if (!AVAILABILITY_STATUSES.includes(claim.status)) { out.push(`${id}: bad status ${String(claim.status)}`); continue; }
      if (claim.status === "unknown") {
        if (claim.url || claim.checked) out.push(`${id}: an unknown status must not carry a source`);
        continue;
      }
      if (!claim.url || !/^https:\/\/[^\s]+$/.test(claim.url)) out.push(`${id}: ${claim.status} needs the https URL of a page that was opened`);
      else if (!COUNTRY_HOST[c].test(claim.url)) out.push(`${id}: ${claim.url} does not look like that country's own page`);
      if (!claim.checked || !DAY.test(claim.checked) || claim.checked > today) out.push(`${id}: needs a past YYYY-MM-DD check date`);
      if (claim.status !== "official" && !claim.note?.trim()) out.push(`${id}: ${claim.status} needs a note saying what the source showed`);
    }
  }
  for (const s of sources) {
    const claim = table[s.slug]?.[COUNTRY_KEY_OF[s.market]];
    if (claim?.status !== "official") out.push(`${s.slug} ${s.market}: has a tracked official-store page, so availability must be "official"`);
    else if (claim.url !== s.url) out.push(`${s.slug} ${s.market}: official source must be the tracked store page ${s.url}`);
  }
  return out;
}
