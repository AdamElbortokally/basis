import { MatcherLoader } from "../components/PhoneData.tsx";
import { arrow, href, t, type Locale } from "../lib/i18n.ts";
import { factorName, groupName } from "../lib/labels.ts";
import { pageMeta } from "../lib/meta.ts";
import { GROUPS } from "../lib/rubrics.ts";
import { PRIORITY_IDS } from "../lib/types.ts";

export const findMeta = (locale: Locale) =>
  pageMeta(locale, "/find-my-phone/", {
    title: "Find my phone — match phones to your priorities",
    description:
      "Weight photography, video, gaming, battery, productivity, travel, AI and value. Basis shows the best match, the % fit, the compromise and the formula.",
    ogTitle: "Find my phone | Basis",
    ogDescription: "A transparent phone matcher with a visible formula.",
  });

export function FindMyPhoneView({ locale }: { locale: Locale }) {
  return (
    <>
      <section className="page-head section-shell">
        <p className="eyebrow">{t(locale, "Find my phone")}</p>
        <h1>{t(locale, "Start with what you'll actually do.")}</h1>
        <p className="lede">
          {t(
            locale,
            "Tell Basis what you need in plain words — it answers straight away with your best fit and why — or set each priority yourself. Basis computes a % fit for every phone from its scores and shows exactly how — including which priorities don't have enough evidence yet.",
          )}
        </p>
      </section>
      <section className="matcher" aria-labelledby="matcher-title">
        <div className="matcher-inner section-shell">
          <div className="matcher-intro">
            <h2 id="matcher-title">{t(locale, "The formula")}</h2>
            <p dir="ltr">{t(locale, "fit % = Σ(weight × priority score) ÷ (10 × Σ weight)")}</p>
            <p>{t(locale, "Most important = 3 · Important = 2 · Nice to have = 1 · Off = 0")}</p>
            <p>
              {t(
                locale,
                "Priority scores are the same computed scores shown on every phone page. A priority without scored data for a phone is excluded from that phone's fit and listed, so you can see how much of your weighting each result rests on.",
              )}
            </p>
            <p>
              <a className="text-link" href={href(locale, "/methodology/")} style={{ color: "var(--m-accent)", borderColor: "var(--m-line)" }}>
                {t(locale, "How the scores are built")} <span>{arrow(locale)}</span>
              </a>
            </p>
          </div>
          <div className="matcher-panel">
            <MatcherLoader />
          </div>
        </div>
      </section>
      <section className="section section-shell" aria-labelledby="prio-title">
        <div className="split">
          <div>
            <p className="eyebrow">{t(locale, "What each priority uses")}</p>
            <h2 id="prio-title">{t(locale, "No black boxes.")}</h2>
          </div>
          <div className="table-wrap" tabIndex={0} role="region" aria-label={t(locale, "Factors behind each priority")}>
            <table>
              <thead>
                <tr>
                  <th scope="col">{t(locale, "Priority")}</th>
                  <th scope="col">{t(locale, "Factors and weights")}</th>
                </tr>
              </thead>
              <tbody>
                {PRIORITY_IDS.map((id) => (
                  <tr key={id}>
                    <td>{groupName(locale, id)}</td>
                    <td>{GROUPS[id].factors.map((f) => `${factorName(locale, f.key)} ${f.weight}%`).join(" · ")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </>
  );
}
