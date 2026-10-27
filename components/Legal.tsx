import type { ReactNode } from "react";
import { formatDate } from "../lib/phones.ts";
import { href, t, type Locale } from "../lib/i18n.ts";
import { rich } from "../lib/rich.tsx";
import { SITE } from "../lib/site.ts";

/** Page head shared by the privacy policy, terms and cookie policy. */
export function LegalHead({ eyebrow, title, lede, locale }: { eyebrow: string; title: string; lede: ReactNode; locale: Locale }) {
  return (
    <section className="page-head section-shell">
      <p className="eyebrow">{eyebrow}</p>
      <h1>{title}</h1>
      <p className="lede">{lede}</p>
      <p className="updated">{t(locale, "Last updated {date}", { date: formatDate(SITE.legalUpdated, locale) })}</p>
    </section>
  );
}

/** How to reach the operator. Falls back to the contact page while no inbox is published. */
export function ContactLine({ locale }: { locale: Locale }) {
  return SITE.contactEmail ? (
    <a className="text-link" href={`mailto:${SITE.contactEmail}`}>
      {SITE.contactEmail}
    </a>
  ) : (
    <a className="text-link" href={href(locale, "/contact/")}>
      {t(locale, "the address on the contact page")}
    </a>
  );
}

export const operator = (locale: Locale) =>
  t(locale, "{name}, an individual based in {country}", { name: SITE.operator.name, country: t(locale, SITE.operator.country) });

/** On Arabic legal pages: the English text is the binding one. */
export function TranslationNote({ locale, path }: { locale: Locale; path: string }) {
  if (locale === "en") return null;
  return (
    <p className="updated">
      {rich(locale, "This page is a translation. If it differs from the {english}, the English version applies.", {
        english: (
          <a href={path} hrefLang="en" lang="en">
            {t(locale, "English version")}
          </a>
        ),
      })}
    </p>
  );
}
