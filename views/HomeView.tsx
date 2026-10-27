import { Advisor } from "../components/Advisor.tsx";
import { ConsequenceCards } from "../components/ConsequenceCards.tsx";
import { MatcherLoader } from "../components/PhoneData.tsx";
import { PhoneCard } from "../components/PhoneCard.tsx";
import { PhoneIllustration } from "../components/PhoneIllustration.tsx";
import { arrow, href, msg, t, type Locale } from "../lib/i18n.ts";
import { localizePhone } from "../lib/localize.ts";
import { pageMeta } from "../lib/meta.ts";
import { phones } from "../lib/phones.ts";
import { scorePhone } from "../lib/scoring.ts";
import { SITE } from "../lib/site.ts";

export const homeMeta = (locale: Locale) =>
  pageMeta(locale, "/", {
    title: "Basis — What phone specs actually change",
    absoluteTitle: true,
    description:
      "Basis translates smartphone specs into what they change for you: spec → hardware → capability → real-world benefit, with computed scores and every source shown.",
    ogTitle: "Basis — Technology, translated.",
    ogDescription: "What smartphone hardware actually lets you do.",
  });

const CHAIN = [
  [msg("Specification"), msg("What the manufacturer lists")],
  [msg("Hardware"), msg("The component or system that delivers it")],
  [msg("Capability"), msg("What that hardware can actually do")],
  [msg("Real-world benefit"), msg("What changes for an owner")],
  [msg("Best use case"), msg("Who should care, and who shouldn't")],
];

const TOOLS = [
  ["/upgrade/", msg("Upgrade check"), msg("Pick the phone you have and the one you're eyeing. See what you'd gain and what you'd give up.")],
  ["/translate/", msg("Spec translator"), msg("Paste any phone's spec sheet — even one Basis hasn't reviewed — and see what each figure means.")],
  ["/best/", msg("Best by budget"), msg("The strongest phone at each price, computed from evidence, with ties called as ties.")],
  ["/evidence/", msg("Evidence ledger"), msg("What Basis has measured, what is only claimed, and which tests are still missing.")],
];

const METHOD = [
  [msg("Computed, not typed"), msg("Every score is calculated from weighted factors with a fixed rubric. Every phone page shows the formula behind each score.")],
  [msg("Claims are labelled"), msg("Official specifications, manufacturer claims, independent measurements and Basis analysis are always shown separately.")],
  [msg("Gaps stay visible"), msg("A missing test stays “Data pending”. It is excluded from the score and lowers evidence coverage instead.")],
];

export function HomeView({ locale }: { locale: Locale }) {
  const featured = [...phones].sort((a, b) => scorePhone(b).coverage - scorePhone(a).coverage).slice(0, 4);
  const heroPhone = featured[0];
  const a = arrow(locale);
  return (
    <>
      <section className="hero home-hero section-shell" aria-labelledby="home-title">
        <p className="eyebrow">{t(locale, "Phone intelligence, not spec sheets")}</p>
        <div className="hero-layout">
          <div className="hero-copy">
            <h1 id="home-title">{t(locale, SITE.tagline)}</h1>
            <p className="philosophy">{t(locale, SITE.philosophy)}</p>
            <p className="hero-links">
              <a className="text-link" href={href(locale, "/phones/")}>
                {t(locale, "Browse the phones")} <span>{a}</span>
              </a>
              <a className="text-link" href="#matcher">
                {t(locale, "Find my phone")} <span>↓</span>
              </a>
            </p>
          </div>
          {heroPhone ? <PhoneIllustration phone={localizePhone(heroPhone, locale)} locale={locale} /> : null}
        </div>
      </section>

      <section className="section section-shell" aria-labelledby="problem-title">
        <div className="problem">
          <h2 id="problem-title">{t(locale, "Specs tell you what exists. They don't tell you what it changes.")}</h2>
          <p>
            {t(
              locale,
              "A 5× periscope, a vapor chamber or a bigger battery only matters if it changes something you do. Basis follows each spec to its consequence — and stops where the evidence stops.",
            )}
          </p>
        </div>
      </section>

      <section className="basis-moment section-shell" aria-labelledby="method-title">
        <div>
          <p className="eyebrow">{t(locale, "The Basis method")}</p>
          <h2 id="method-title">{t(locale, "Every claim follows the same chain.")}</h2>
        </div>
        <ol className="hero-chain">
          {CHAIN.map(([b, s]) => (
            <li key={b}>
              <b>{t(locale, b)}</b>
              <span>{t(locale, s)}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="section section-shell" aria-labelledby="cq-title">
        <div className="section-heading" style={{ marginBottom: 32 }}>
          <p className="eyebrow">{t(locale, "Spec to consequence")}</p>
          <h2 id="cq-title">{t(locale, "Open a spec. See what it changes.")}</h2>
          <p>{t(locale, "Each card follows one common specification through to its practical effect, and says where the effect stops being reliable.")}</p>
        </div>
        <ConsequenceCards />
        <p style={{ marginTop: 28 }}>
          <a className="text-link" href={href(locale, "/learn/")}>
            {t(locale, "Read the full explainers, with every phone on Basis measured")} <span aria-hidden="true">{arrow(locale)}</span>
          </a>
        </p>
      </section>

      <section className="section section-shell" aria-labelledby="tools-title">
        <div className="section-heading" style={{ marginBottom: 32 }}>
          <p className="eyebrow">{t(locale, "Ways to decide")}</p>
          <h2 id="tools-title">{t(locale, "Tools that start from you, not the spec sheet.")}</h2>
        </div>
        <div className="tools-grid">
          {TOOLS.map(([path, title, text]) => (
            <a className="tool lift" href={href(locale, path)} key={path}>
              <b>{t(locale, title)}</b>
              <span>{t(locale, text)}</span>
            </a>
          ))}
        </div>
      </section>

      <section className="section section-shell" aria-labelledby="featured-title">
        <div className="section-heading" style={{ marginBottom: 32 }}>
          <p className="eyebrow">{t(locale, "Featured phones")}</p>
          <h2 id="featured-title">{t(locale, "Read a phone in two minutes.")}</h2>
          <p>{t(locale, "The verdict up top for buyers. The factors, sources and formulas underneath for anyone who wants to check the work.")}</p>
        </div>
        <div className="feature-row">
          {featured.map((p) => (
            <PhoneCard key={p.identity.slug} phone={p} locale={locale} compact />
          ))}
        </div>
        <p style={{ marginTop: 24 }}>
          <a className="text-link" href={href(locale, "/phones/")}>
            {t(locale, "All {n} phones", { n: phones.length })} <span>{a}</span>
          </a>
        </p>
      </section>

      {SITE.askBasis ? (
        <section className="section section-shell" aria-labelledby="ask-title">
          <div className="ask-home">
            <div>
              <p className="eyebrow">{t(locale, "Ask Basis")}</p>
              <h2 id="ask-title" className="ask-title">
                {t(locale, "Or just ask.")}
              </h2>
              <p className="lede-muted">
                {t(
                  locale,
                  "Describe how you use your phone. The AI advisor is instructed to answer only from Basis's own scores and evidence, to name the compromise, and to say when something hasn't been measured.",
                )}
              </p>
              <p>
                <a className="text-link" href={href(locale, "/ask/")}>
                  {t(locale, "Open Ask Basis")} <span>{a}</span>
                </a>
              </p>
            </div>
            <Advisor names={Object.fromEntries(phones.map((p) => [p.identity.slug, p.identity.model]))} compact />
          </div>
        </section>
      ) : null}

      <section id="matcher" className="matcher" aria-labelledby="matcher-title">
        <div className="matcher-inner section-shell">
          <div className="matcher-intro">
            <p className="eyebrow">{t(locale, "Find my phone")}</p>
            <h2 id="matcher-title">{t(locale, "Start with what you'll actually do.")}</h2>
            <p>
              {t(
                locale,
                "Weight your priorities. Your fit is a weighted average of each phone's computed scores — transparent, never a hidden recommendation model. Priorities without scored data are named, not guessed.",
              )}
            </p>
            <p>
              <a className="text-link" href={href(locale, "/find-my-phone/")} style={{ color: "var(--m-accent)", borderColor: "var(--m-line)" }}>
                {t(locale, "Open the full matcher")} <span>{a}</span>
              </a>
            </p>
          </div>
          <div className="matcher-panel">
            <MatcherLoader />
          </div>
        </div>
      </section>

      <section className="methodology" aria-labelledby="methodology-title">
        <div className="section-shell">
          <p className="eyebrow">{t(locale, "Methodology")}</p>
          <h2 id="methodology-title">{t(locale, "Scores should be inspectable.")}</h2>
          <div className="method-grid">
            {METHOD.map(([b, p]) => (
              <article key={b}>
                <b>{t(locale, b)}</b>
                <p>{t(locale, p)}</p>
              </article>
            ))}
          </div>
          <p style={{ marginTop: 32 }}>
            <a className="text-link" href={href(locale, "/methodology/")}>
              {t(locale, "Read the full methodology")} <span>{a}</span>
            </a>
          </p>
        </div>
      </section>
    </>
  );
}
