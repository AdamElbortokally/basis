import { notFound } from "next/navigation";
import { Badge } from "../components/Evidence.tsx";
import { TermText } from "../components/Term.tsx";
import { explainerBySlug, explainers, type Explainer } from "../data/explainers.ts";
import { glossaryById } from "../data/glossary.ts";
import { arrow, href, msg, t, type Locale } from "../lib/i18n.ts";
import { factorMeaning, factorName, groupName, rubricNote } from "../lib/labels.ts";
import { factorWeights, standings, xt, type Standing } from "../lib/learn.ts";
import { BreadcrumbLd, JsonLd } from "../components/JsonLd.tsx";
import { publisherRef } from "../lib/jsonld.ts";
import { rawMeta } from "../lib/meta.ts";
import { explainerText } from "../lib/seo.ts";
import { rich } from "../lib/rich.tsx";
import { FACTORS } from "../lib/rubrics.ts";
import { SITE } from "../lib/site.ts";
import type { FactorKey } from "../lib/types.ts";
import { CHAIN_STEPS } from "./LearnView.tsx";

export const explainerParams = () => explainers.map((e) => ({ topic: e.slug }));

export function explainerMeta(locale: Locale, slug: string) {
  const e = explainerBySlug[slug];
  if (!e) return {};
  const text = explainerText(slug, locale)!;
  return rawMeta(locale, `/learn/${slug}/`, text.title, text.description, {
    url: "/og.png",
    alt: t(locale, msg("Basis — Technology, translated. What phone specs actually change.")),
  });
}

/** How many phones to show at each end of a factor's list. */
const EDGE = 3;

function PhoneRow({ s, locale }: { s: Standing; locale: Locale }) {
  return (
    <li>
      <a href={href(locale, `/phones/${s.phone.identity.slug}/`)}>
        <bdi>{s.name}</bdi>
      </a>
      <span className="learn-value">
        <bdi>{s.value}</bdi>
      </span>
      <span className="learn-meta">
        <Badge type={s.evidence} locale={locale} />
        <span className="learn-rating" dir="ltr">
          {s.rating.toFixed(1)}/10
        </span>
      </span>
    </li>
  );
}

/** Ratings binned to the nearest half point: a single-series histogram of the phones on Basis. */
function Histogram({ rated, locale, name }: { rated: Standing[]; locale: Locale; name: string }) {
  const bins = Array.from({ length: 21 }, () => 0);
  for (const r of rated) bins[Math.round(r.rating * 2)]++;
  const max = Math.max(1, ...bins);
  return (
    <figure className="learn-hist">
      <div className="learn-bars" aria-hidden="true">
        {bins.map((n, i) => (
          <span key={i} title={n ? t(locale, "{n} phones rate {r}/10", { n, r: (i / 2).toFixed(1) }) : undefined}>
            {n ? <em>{n}</em> : null}
            <i style={{ height: n ? `${Math.max(6, (n / max) * 100)}%` : 0 }} />
          </span>
        ))}
      </div>
      <div className="learn-axis" aria-hidden="true">
        <span>0</span>
        <span>5</span>
        <span>10</span>
      </div>
      <figcaption>{t(locale, "How the {n} rated phones spread across the 0–10 rating for {name}.", { n: rated.length, name })}</figcaption>
    </figure>
  );
}

function FactorMeasured({ k, locale }: { k: FactorKey; locale: Locale }) {
  const T = (en: string, vars?: Record<string, string | number>) => t(locale, en, vars);
  const def = FACTORS[k];
  const s = standings(k, locale);
  const name = factorName(locale, k);
  const top = s.rated.slice(0, EDGE);
  const bottom = s.rated.length > EDGE * 2 ? s.rated.slice(-EDGE).reverse() : s.rated.slice(EDGE).reverse();
  const anyCapped = s.rated.some((r) => r.capped);
  return (
    <article className="learn-factor">
      <h3>{name}</h3>
      <p className="learn-count">
        {T("{n} of {total} phones rated", { n: s.rated.length, total: s.total })}
        {s.evidenceMix.length ? (
          <span className="learn-mix">
            {s.evidenceMix.map(([type, n]) => (
              <span key={type}>
                <Badge type={type} locale={locale} /> <span dir="ltr">×{n}</span>
              </span>
            ))}
          </span>
        ) : null}
      </p>
      {def.rubric.kind === "numeric" ? (
        <>
          {s.rated.length ? <Histogram rated={s.rated} locale={locale} name={name} /> : null}
          <div className="learn-ends">
            {top.length ? (
              <div>
                <p className="detail-label">{T("Rated highest")}</p>
                <ol className="learn-phones">
                  {top.map((r) => (
                    <PhoneRow key={r.phone.identity.slug} s={r} locale={locale} />
                  ))}
                </ol>
              </div>
            ) : null}
            {bottom.length ? (
              <div>
                <p className="detail-label">{T("Rated lowest")}</p>
                <ol className="learn-phones">
                  {bottom.map((r) => (
                    <PhoneRow key={r.phone.identity.slug} s={r} locale={locale} />
                  ))}
                </ol>
              </div>
            ) : null}
          </div>
          {anyCapped && def.cappedBy ? (
            <p className="fine-print">
              {T("Some ratings here are lowered to the phone's {name} rating, as the rubric says.", { name: factorName(locale, def.cappedBy) })}
            </p>
          ) : null}
        </>
      ) : (
        <div className="learn-levels">
          {Object.entries(def.rubric.levels)
            .sort((a, b) => b[1].rating - a[1].rating)
            .map(([level, l]) => {
              const at = s.rated.filter((r) => r.measure === level);
              return (
                <div key={level}>
                  <p className="learn-level-head">
                    <b>{t(locale, l.label)}</b>
                    <span dir="ltr">{l.rating}/10</span>
                  </p>
                  <p className="learn-level-count">{T("{n} phones", { n: at.length })}</p>
                  {at.length ? (
                    <p className="learn-level-names">
                      {at.slice(0, 4).map((r, i) => (
                        <span key={r.phone.identity.slug}>
                          {i ? (locale === "ar" ? "، " : ", ") : ""}
                          <a href={href(locale, `/phones/${r.phone.identity.slug}/`)}>
                            <bdi>{r.name}</bdi>
                          </a>
                        </span>
                      ))}
                      {at.length > 4 ? ` ${T("and {n} more", { n: at.length - 4 })}` : ""}
                    </p>
                  ) : null}
                </div>
              );
            })}
        </div>
      )}
      <p className="learn-pending">
        {s.pending.length ? (
          <>
            <Badge type="Data pending" locale={locale} />{" "}
            {T("{n} of {total} phones are not rated: the figure is Data pending or its source could not be verified.", { n: s.pending.length, total: s.total })}{" "}
            {s.pending.map((p, i) => (
              <span key={p.phone.identity.slug}>
                {i ? (locale === "ar" ? "، " : ", ") : ""}
                <a href={href(locale, `/phones/${p.phone.identity.slug}/`)}>
                  <bdi>{p.name}</bdi>
                </a>
              </span>
            ))}
          </>
        ) : (
          T("Every phone on Basis has evidence for this factor.")
        )}
      </p>
    </article>
  );
}

function Block({ kicker, title, id, children }: { kicker: string; title: string; id: string; children: React.ReactNode }) {
  return (
    <section className="section section-shell" aria-labelledby={id}>
      <div className="split">
        <div>
          <p className="eyebrow">{kicker}</p>
          <h2 id={id} className="learn-h2">
            {title}
          </h2>
        </div>
        <div>{children}</div>
      </div>
    </section>
  );
}

export function ExplainerView({ locale, slug }: { locale: Locale; slug: string }) {
  const e: Explainer | undefined = explainerBySlug[slug];
  if (!e) notFound();
  const T = (en: string, vars?: Record<string, string | number>) => t(locale, en, vars);
  const X = (en: string) => xt(locale, en);
  const a = arrow(locale);
  const chain = [e.chain.spec, e.chain.hardware, e.chain.capability, e.chain.benefit, e.chain.whoCares];
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: X(e.headline),
    description: X(e.summary),
    inLanguage: locale,
    url: `${SITE.url}${href(locale, `/learn/${e.slug}/`)}`,
    publisher: publisherRef(),
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <BreadcrumbLd locale={locale} trail={["/learn/", { name: X(e.title), path: `/learn/${e.slug}/` }]} />
      <section className="page-head section-shell">
        <p className="eyebrow">
          <a href={href(locale, "/learn/")}>{T("Learn")}</a> · {groupName(locale, e.group)}
        </p>
        <h1 className="learn-title">{X(e.headline)}</h1>
        <p className="lede">{X(e.summary)}</p>
      </section>

      <section className="section section-shell" aria-labelledby="chain-title">
        <p className="eyebrow">{X(e.title)}</p>
        <h2 id="chain-title" className="learn-h2" style={{ marginBottom: 22 }}>
          {T("From the spec to what it changes")}
        </h2>
        <div className="reasoning learn-chain">
          <ol>
            {chain.map((c, i) => (
              <li key={CHAIN_STEPS[i]}>
                <b>{T(CHAIN_STEPS[i])}</b>
                {X(c)}
              </li>
            ))}
          </ol>
        </div>
        <p className="limitations learn-limits">
          <b>{T("Where the benefit stops")}</b>
          {X(e.chain.limits)}
        </p>
      </section>

      <Block kicker={T("For everyone")} title={T("In plain words")} id="plain-title">
        <div className="prose learn-prose">
          {e.plain.map((p, i) => (
            <p key={i}>
              <TermText text={X(p)} locale={locale} />
            </p>
          ))}
        </div>
        <aside className="learn-deep" aria-labelledby="deep-title">
          <p className="detail-label" id="deep-title">
            {T("For enthusiasts")}
          </p>
          <ul>
            {e.enthusiast.map((p, i) => (
              <li key={i}>
                <TermText text={X(p)} locale={locale} />
              </li>
            ))}
          </ul>
        </aside>
      </Block>

      <Block kicker={T("Methodology")} title={T("How Basis scores it")} id="score-title">
        {e.factors.map((k) => (
          <div className="learn-rubric" key={k}>
            <h3>{factorName(locale, k)}</h3>
            <p>{factorMeaning(locale, k)}</p>
            <p>
              <b>{T("Rubric")}</b> {rubricNote(locale, k)}
            </p>
            <p className="learn-weights">
              {factorWeights(k).map((w) => (
                <span key={w.group}>{T("{w}% of the {group} score", { w: w.weight, group: groupName(locale, w.group) })}</span>
              ))}
            </p>
          </div>
        ))}
        <p className="fine-print">
          {rich(locale, "Every rubric, weight and price-class adjustment is in the {methodology}.", {
            methodology: (
              <a className="text-link" href={href(locale, "/methodology/")}>
                {T("methodology")}
              </a>
            ),
          })}
        </p>
      </Block>

      <section className="section section-shell" aria-labelledby="measured-title">
        <div className="section-heading" style={{ marginBottom: 28 }}>
          <p className="eyebrow">{T("Evidence")}</p>
          <h2 id="measured-title">{T("Phones on Basis, measured")}</h2>
          <p>
            {T(
              "Computed from each phone's sourced figure. Ratings here use the full-market scale, so a phone can rate higher on its own page, where it is compared with phones at a similar price.",
            )}
          </p>
        </div>
        <div className="learn-measured">
          {e.factors.map((k) => (
            <FactorMeasured key={k} k={k} locale={locale} />
          ))}
        </div>
      </section>

      <section className="section section-shell" aria-labelledby="related-title" style={{ paddingBottom: 80 }}>
        <h2 id="related-title" className="visually-hidden">
          {T("Related")}
        </h2>
        <div className="learn-related">
          {e.glossary.length ? (
            <div>
              <p className="detail-label">{T("Glossary terms")}</p>
              <ul className="chips learn-chips">
                {e.glossary.map((id) => (
                  <li key={id}>
                    <a className="chip" href={href(locale, `/glossary/#${id}`)}>
                      {glossaryById[id].term}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          <div>
            <p className="detail-label">{T("Keep reading")}</p>
            <ul className="learn-next">
              {e.related.map((r) => (
                <li key={r}>
                  <a className="text-link" href={href(locale, `/learn/${r}/`)}>
                    {X(explainerBySlug[r].title)} <span aria-hidden="true">{a}</span>
                  </a>
                </li>
              ))}
              <li>
                <a className="text-link" href={href(locale, "/learn/")}>
                  {T("All explainers")} <span aria-hidden="true">{a}</span>
                </a>
              </li>
              <li>
                <a className="text-link" href={href(locale, "/methodology/")}>
                  {T("How Basis scores every factor")} <span aria-hidden="true">{a}</span>
                </a>
              </li>
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
