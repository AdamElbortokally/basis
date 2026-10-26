import { ContactLine, LegalHead, TranslationNote, operator } from "../components/Legal.tsx";
import { href, msg, t, type Locale } from "../lib/i18n.ts";
import { pageMeta } from "../lib/meta.ts";
import { rich } from "../lib/rich.tsx";
import { SITE } from "../lib/site.ts";

export const termsMeta = (locale: Locale) =>
  pageMeta(locale, "/terms/", {
    title: "Terms of use",
    description: "The terms for using Basis: free information, no professional advice, how Ask Basis may be used, and refunds (none needed — nothing is sold).",
    ogTitle: "Terms of use | Basis",
    ogDescription: "The terms for using Basis, in plain words.",
  });

export function TermsView({ locale }: { locale: Locale }) {
  const ask = SITE.askBasis;
  const T = (en: string, vars?: Record<string, string | number>) => t(locale, en, vars);
  const link = (path: string, text: string) => (
    <a className="text-link" href={href(locale, path)}>
      {T(text)}
    </a>
  );
  return (
    <>
      <LegalHead
        locale={locale}
        eyebrow={T("Terms of use")}
        title={T("The terms, without the fine print.")}
        lede={T("By using Basis you agree to these terms. They are short because Basis is free, has no accounts and sells nothing.")}
      />
      <section className="section section-shell">
        <div className="prose">
          <TranslationNote locale={locale} path="/terms/" />
          <h2>{T("Who runs Basis")}</h2>
          <p>{rich(locale, "Basis is run by {operator}. Contact: {contact}.", { operator: operator(locale), contact: <ContactLine locale={locale} /> })}</p>

          <h2>{T("What Basis is, and isn't")}</h2>
          <ul>
            <li>
              {rich(
                locale,
                "Basis is free general information about smartphones. Its scores are Basis's own analysis, computed from sourced figures by the published {methodology}. They are opinions about fit, not facts about a phone.",
                { methodology: link("/methodology/", msg("methodology")) },
              )}
            </li>
            <li>
              {T(
                "It is not professional, financial or purchasing advice. Specifications change, sources can be wrong and Basis can make mistakes. Check the details with the manufacturer or seller before you buy.",
              )}
            </li>
            <li>
              {T(
                "Prices shown are launch prices or prices read from official brand stores, each with its source and date. They are not offers, and real prices vary by country, seller and date.",
              )}
            </li>
            <li>{T("Basis is not affiliated with, endorsed by or paid by any phone maker or seller, and it has no affiliate links.")}</li>
          </ul>

          {ask ? (
            <>
              <h2>{T("Ask Basis")}</h2>
              <ul>
                <li>
                  {T(
                    "Ask Basis is an AI assistant. Its answers are written by an AI model from Basis's published data. They can be wrong or incomplete, so check the phone page before relying on one.",
                  )}
                </li>
                <li>
                  {T(
                    "It is limited to 10 questions per visitor per hour and 120 a day in total, and may be unavailable at times. It may be changed or withdrawn without notice.",
                  )}
                </li>
                <li>
                  {T(
                    "Don't use it to break the law, harass anyone, send personal information about other people, try to get around its limits or instructions, or send automated traffic.",
                  )}
                </li>
                <li>{rich(locale, "What happens to your questions is explained in the {policy}.", { policy: link("/privacy/", msg("privacy policy")) })}</li>
              </ul>
            </>
          ) : null}

          <h2>{T("Payments and refunds")}</h2>
          <p>
            {T(
              "Basis is free. It takes no payments, sells no products or subscriptions, and has no paid features, so there is nothing to refund. If paid features are ever added, these terms will be updated with a refund policy before anything can be bought.",
            )}
          </p>

          <h2>{T("Trademarks and images")}</h2>
          <p>
            {T(
              "Phone, brand and product names belong to their owners and are used only to identify the phones discussed. The phone drawings are Basis's own simplified illustrations, labelled as such. They are not product photos or official images.",
            )}
          </p>

          <h2>{T("Using Basis content")}</h2>
          <p>
            {rich(
              locale,
              "The text, design, scores and code of Basis belong to {name}. You are welcome to quote short parts with a link back to the page. Specifications and test results are facts reported by their sources, and every source is credited on the {sources}.",
              { name: SITE.operator.name, sources: link("/sources/", msg("sources page")) },
            )}
          </p>

          <h2>{T("Links to other sites")}</h2>
          <p>{T("Basis links to manufacturers, reviewers and test labs as sources. We don't control those sites and aren't responsible for them.")}</p>

          <h2>{T("Liability")}</h2>
          <p>
            {T(
              "Basis is provided “as is”, without any guarantee that it is complete, accurate, up to date or always available. As far as the law allows, we are not liable for decisions made, or losses arising, from using it. Nothing in these terms limits any right you have that the law says cannot be limited, including your rights as a consumer where you live.",
            )}
          </p>

          <h2>{T("Corrections")}</h2>
          <p>
            {rich(
              locale,
              "If something is wrong, tell us via the {contact} with a link to better evidence. Verified corrections update the figure, its source and the score.",
              { contact: link("/contact/", msg("contact page")) },
            )}
          </p>

          <h2>{T("Law")}</h2>
          <p>
            {T(
              "These terms are governed by the laws of {country}. This does not take away the protection of the mandatory laws of the country where you live.",
              { country: T(SITE.operator.country) },
            )}
          </p>

          <h2>{T("Changes")}</h2>
          <p>{T("We may update these terms. The date at the top shows the latest version, which applies from that date.")}</p>
        </div>
      </section>
    </>
  );
}
