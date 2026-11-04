import { BreadcrumbLd, JsonLd } from "../components/JsonLd.tsx";
import { explainers } from "../data/explainers.ts";
import { arrow, href, msg, t, type Locale } from "../lib/i18n.ts";
import { itemListLd } from "../lib/jsonld.ts";
import { groupName } from "../lib/labels.ts";
import { standings, xt } from "../lib/learn.ts";
import { pageMeta } from "../lib/meta.ts";
import { rich } from "../lib/rich.tsx";
import { PRIORITY_IDS } from "../lib/types.ts";

export const learnMeta = (locale: Locale) =>
  pageMeta(locale, "/learn/");

export const CHAIN_STEPS = [msg("Specification"), msg("Hardware"), msg("Capability"), msg("Real-world benefit"), msg("Who should care")];

export function LearnView({ locale }: { locale: Locale }) {
  const T = (en: string, vars?: Record<string, string | number>) => t(locale, en, vars);
  const a = arrow(locale);
  const groups = PRIORITY_IDS.filter((g) => explainers.some((e) => e.group === g));
  return (
    <>
      <BreadcrumbLd locale={locale} trail={["/learn/"]} />
      <JsonLd data={itemListLd(locale, T("Explainers"), explainers.map((e) => ({ name: xt(locale, e.title), path: `/learn/${e.slug}/` })))} />
      <section className="page-head section-shell">
        <p className="eyebrow">{T("Learn")}</p>
        <h1>{T("What the specs actually do.")}</h1>
        <p className="lede">
          {T(
            "Each explainer follows the Basis chain, from the spec on the box to what it changes for you and where that benefit stops being true. Every page ends with the phones on Basis, measured.",
          )}
        </p>
        <ol className="hero-chain learn-index-chain" aria-label={T("Every explainer follows the same chain")}>
          {CHAIN_STEPS.map((s, i) => (
            <li key={s}>
              <b>{String(i + 1).padStart(2, "0")}</b>
              {T(s)}
            </li>
          ))}
        </ol>
      </section>

      {groups.map((g) => (
        <section className="section section-shell" key={g} aria-labelledby={`learn-${g}`}>
          <div className="section-heading" style={{ marginBottom: 24 }}>
            <p className="eyebrow">{T("Explainers")}</p>
            <h2 id={`learn-${g}`}>{groupName(locale, g)}</h2>
          </div>
          <div className="tools-grid learn-grid">
            {explainers
              .filter((e) => e.group === g)
              .map((e) => {
                const s = standings(e.factors[0], locale);
                return (
                  <a className="tool lift learn-card" href={href(locale, `/learn/${e.slug}/`)} key={e.slug}>
                    <b>{xt(locale, e.title)}</b>
                    <span>{xt(locale, e.headline)}</span>
                    <small>
                      {T("Evidenced for {n} of {total} phones", { n: s.rated.length, total: s.total })} <span aria-hidden="true">{a}</span>
                    </small>
                  </a>
                );
              })}
          </div>
        </section>
      ))}

      <section className="section section-shell" aria-labelledby="learn-analysis">
        <div className="section-heading" style={{ marginBottom: 24 }}>
          <p className="eyebrow">{T("Analysis")}</p>
          <h2 id="learn-analysis">{T("From Basis's own data")}</h2>
        </div>
        <div className="tools-grid learn-grid">
          <a className="tool lift learn-card" href={href(locale, "/learn/memory-squeeze/")}>
            <b>{T("The 2026 memory squeeze: which phones gave you less")}</b>
            <span>{T("Phones that launched with less RAM, storage or charging speed than the model they replaced.")}</span>
            <small>
              {T("Generated from the data")} <span aria-hidden="true">{a}</span>
            </small>
          </a>
        </div>
      </section>

      <section className="section section-shell" style={{ paddingBottom: 80 }}>
        <p className="fine-print" style={{ fontSize: 14 }}>
          {rich(locale, "Short definitions live in the {glossary}. How every factor is rated and weighted is in the {methodology}.", {
            glossary: (
              <a className="text-link" href={href(locale, "/glossary/")}>
                {T("glossary")}
              </a>
            ),
            methodology: (
              <a className="text-link" href={href(locale, "/methodology/")}>
                {T("methodology")}
              </a>
            ),
          })}
        </p>
      </section>
    </>
  );
}
