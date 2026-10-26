import { href, t, type Locale } from "../lib/i18n.ts";
import { pageMeta } from "../lib/meta.ts";
import { rich } from "../lib/rich.tsx";
import { SITE } from "../lib/site.ts";

export const contactMeta = (locale: Locale) =>
  pageMeta(locale, "/contact/", {
    title: "Contact and corrections",
    description: "How to reach Basis: corrections, better sources and privacy requests.",
    ogTitle: "Contact | Basis",
    ogDescription: "Report a correction or a better source.",
  });

export function ContactView({ locale }: { locale: Locale }) {
  return (
    <>
      <section className="page-head section-shell">
        <p className="eyebrow">{t(locale, "Contact")}</p>
        <h1>{t(locale, "Found a better source?")}</h1>
        <p className="lede">{t(locale, "Corrections make Basis better. The most useful reports name the phone, the factor and a link to the evidence.")}</p>
      </section>
      <section className="section section-shell">
        <div className="prose">
          {SITE.contactEmail ? (
            <p>
              {rich(locale, "Email {address}.", {
                address: (
                  <a className="text-link" href={`mailto:${SITE.contactEmail}`} dir="ltr">
                    {SITE.contactEmail}
                  </a>
                ),
              })}
            </p>
          ) : (
            <p>{t(locale, "The contact address is being set up and will appear here shortly.")}</p>
          )}
          {locale === "ar" ? <p>{t(locale, "You can write in Arabic or English.")}</p> : null}
          <h2>{t(locale, "What happens next")}</h2>
          <p>
            {t(
              locale,
              "A verified correction updates the factor, its source and date. The score and evidence coverage recalculate automatically, and the phone page's “analysis updated” month changes.",
            )}
          </p>
          <h2>{t(locale, "Who runs Basis")}</h2>
          <p>
            {t(locale, "Basis is run by {name}, an individual based in {country}. It is free, independent and not affiliated with any phone maker or seller.", {
              name: SITE.operator.name,
              country: t(locale, SITE.operator.country),
            })}
          </p>
          <h2>{t(locale, "Privacy requests")}</h2>
          <p>
            {rich(locale, "To see, correct or delete data about you, use the same address. The {policy} explains what little Basis holds.", {
              policy: (
                <a className="text-link" href={href(locale, "/privacy/")}>
                  {t(locale, "privacy policy")}
                </a>
              ),
            })}
          </p>
        </div>
      </section>
    </>
  );
}
