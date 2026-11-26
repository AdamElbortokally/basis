import type { Locale } from "./i18n.ts";

// Month and date formatting, kept in a module that imports no phone data. Browser components (Upgrade check through
// lib/insights.ts, the live comparison through ComparisonView) only need these two functions; importing them from
// lib/phones.ts pulled the whole catalogue (data/phones/index.ts, every note and source) into the home, phone and
// compare pages' JavaScript. lib/phones.ts re-exports both, so server code can keep importing them from there.

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
// Egyptian/Levantine month names are the most widely read across Basis's Arabic audience (Egypt, Saudi Arabia).
const MONTHS_AR = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];

export function formatMonth(ym: string, locale: Locale = "en") {
  const [y, m] = ym.split("-");
  return `${(locale === "ar" ? MONTHS_AR : MONTHS)[Number(m) - 1]} ${y}`;
}

export function formatDate(d: string | null, locale: Locale = "en") {
  if (!d) return "—";
  const [y, m, day] = d.split("-");
  if (!m) return y;
  const month = (locale === "ar" ? MONTHS_AR : MONTHS)[Number(m) - 1];
  return day ? `${Number(day)} ${month} ${y}` : `${month} ${y}`;
}
