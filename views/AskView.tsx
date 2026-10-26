import { Advisor } from "../components/Advisor.tsx";
import { arrow, href, t, type Locale } from "../lib/i18n.ts";
import { pageMeta } from "../lib/meta.ts";
import { phones } from "../lib/phones.ts";
import { rich } from "../lib/rich.tsx";
import { SITE } from "../lib/site.ts";

export const askMeta = (locale: Locale) => ({
  ...pageMeta(locale, "/ask/", {
    title: "Ask Basis — an AI phone advisor built on Basis's evidence",
    description:
      "Ask which phone fits you in plain words. An AI advisor given Basis's published phones, computed scores and evidence coverage. It can make mistakes, so check the phone page.",
    ogTitle: "Ask Basis | Basis",
    ogDescription: "An AI phone advisor built on Basis's own evidence.",
  }),
  // Kept out of search results until the advisor is switched on.
  robots: SITE.askBasis ? undefined : { index: false, follow: true },
});

export function AskView({ locale }: { locale: Locale }) {
  const names = Object.fromEntries(phones.map((p) => [p.identity.slug, p.identity.model]));
  const a = arrow(locale);
  if (!SITE.askBasis)
    return (
      <section className="page-head section-shell" style={{ paddingBottom: 96 }}>
        <p className="eyebrow">{t(locale, "Ask Basis")}</p>
        <h1>{t(locale, "Coming soon.")}</h1>
        <p className="lede">
          {t(
            locale,
            "An AI phone advisor you can ask in plain words, built to answer from Basis's own scores and evidence. Until it opens, describe what you need in Find my phone.",
          )}
        </p>
        <p>
          <a className="text-link" href={href(locale, "/find-my-phone/")}>
            {t(locale, "Go to Find my phone")} <span>{a}</span>
          </a>
        </p>
      </section>
    );
  return (
    <>
      <section className="page-head section-shell">
        <p className="eyebrow">{t(locale, "Ask Basis")}</p>
        <h1>{t(locale, "Ask it like you'd ask a friend.")}</h1>
        <p className="lede">
          {t(
            locale,
            "An AI advisor given the same {n} phones, scores and evidence coverage you see on this site, and instructed to use nothing else and to say when Basis hasn't measured something. Like any AI, it can still make mistakes.",
            { n: phones.length },
          )}
        </p>
      </section>
      <section className="section-shell ask-shell" aria-label={t(locale, "Phone advisor")}>
        <Advisor names={names} />
        <aside className="ask-aside">
          <p className="detail-label">{t(locale, "How it works")}</p>
          <ol>
            <li>{t(locale, "Your question goes to an open AI model (run on Groq) together with Basis's published phone data.")}</li>
            <li>{t(locale, "Scores are computed by the same code as the rest of the site, with their evidence coverage.")}</li>
            <li>{t(locale, "It is instructed to recommend only phones Basis has analysed, and to name the compromise.")}</li>
          </ol>
          <p className="fine-print">
            {rich(
              locale,
              "Questions are sent to the Basis backend and Groq (United States) only after you tick the agreement box, and are not stored by Basis. Don't include personal details. {policy}.",
              { policy: <a href={href(locale, "/privacy/")}>{t(locale, "Privacy policy")}</a> },
            )}
          </p>
          <p>
            <a className="text-link" href={href(locale, "/find-my-phone/")}>
              {t(locale, "Prefer to set priorities yourself? Find my phone")} <span>{a}</span>
            </a>
          </p>
        </aside>
      </section>
    </>
  );
}
