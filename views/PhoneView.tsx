import { notFound } from "next/navigation";
import { EvidenceLegend, Meter } from "../components/Evidence.tsx";
import { EvidenceBar } from "../components/EvidenceBar.tsx";
import { Fingerprint } from "../components/Fingerprint.tsx";
import { bestInClassSlugs } from "../lib/bestpick.ts";
import { MatcherLoader } from "../components/PhoneData.tsx";
import { PhoneStrip } from "../components/PhoneStrip.tsx";
import { PhoneIllustration } from "../components/PhoneIllustration.tsx";
import { ProofToggle, SpecProof } from "../components/Proof.tsx";
import { StorageGuide } from "../components/StorageGuide.tsx";
import { LocalBuyCard } from "../components/LocalBuyCard.tsx";
import { ShareButton } from "../components/ShareButton.tsx";
import { ShortlistButton } from "../components/ShortlistButton.tsx";
import { Price } from "../components/Price.tsx";
import { CalcPanel, EvidenceTable, ScoreGrid, ScoreNumber } from "../components/Scores.tsx";
import { AreaAnswers, AreaFacts } from "../components/AreaAnswers.tsx";
import { Fold } from "../components/Fold.tsx";
import { FoldLinks } from "../components/FoldLinks.tsx";
import { TermText } from "../components/Term.tsx";
import { Usd } from "../components/Usd.tsx";
import { WhatChanged } from "../components/WhatChanged.tsx";
import { FollowPhone } from "../components/FollowPhone.tsx";
import { WatchPrice } from "../components/WatchPrice.tsx";
import { PriceChart } from "../components/PriceChart.tsx";
import { WatchTests } from "../components/WatchTests.tsx";
import { bestForAreas } from "../lib/area-answers.ts";
import { ranksOf } from "../lib/best-for.ts";
import { tierPhrase } from "../lib/best-for-meta.ts";
import { pendingTests } from "../lib/evidence-file.ts";
import { entrySummary, historyOf, latestChange, scoreText, typeLabel } from "../lib/changelog-text.ts";
import { feedPath } from "../lib/changes-feed.ts";
import { arrow, href, msg, t, type Locale } from "../lib/i18n.ts";
import { giveUps, sameForLess, supportOf } from "../lib/insights.ts";
import { shopChecklist } from "../lib/checklist.ts";
import { assessment, explanation, groupName, scaleLabel } from "../lib/labels.ts";
import { fullyArabic, localizePhone } from "../lib/localize.ts";
import { BreadcrumbLd, JsonLd } from "../components/JsonLd.tsx";
import { publisherRef } from "../lib/jsonld.ts";
import { rawMeta } from "../lib/meta.ts";
import { phoneText } from "../lib/seo.ts";
import { compareUrl, featuredPairs, formatDate, formatMonth, fullName, getPhone, phones } from "../lib/phones.ts";
import { COUNTRIES, MARKETS, MAX_PRICE_AGE_DAYS, listingText, localPrices, money, officialListing, priceDrop, priceVerdict, rateFor, VERDICT_DAYS } from "../lib/prices.ts";
import { availabilityOf, availabilityText } from "../lib/availability.ts";
import { sellerLinks } from "../data/sellers.ts";
import { EuLabelCard } from "../components/EuLabelCard.tsx";
import { rich } from "../lib/rich.tsx";
import { MIN_COVERAGE, classOf, classStanding, scorePhone } from "../lib/scoring.ts";
import { SITE } from "../lib/site.ts";
import { CATEGORY_IDS } from "../lib/types.ts";

export const phoneParams = () => phones.map((p) => ({ slug: p.identity.slug }));

export function phoneMeta(locale: Locale, slug: string) {
  const base = getPhone(slug);
  if (!base) return {};
  const p = localizePhone(base, locale);
  const { title, description } = phoneText(base, locale);
  const alt = t(locale, "{name}: Basis scores and launch price", { name: fullName(p) });
  const m = rawMeta(locale, `/phones/${slug}/`, title, description, { url: `/phones/${slug}/card.png`, alt });
  // Advertise this phone's own change feed (<link rel="alternate" type="application/rss+xml">).
  return { ...m, alternates: { ...m.alternates, types: { "application/rss+xml": href(locale, feedPath(slug)) } } };
}

export function PhoneView({ locale, slug }: { locale: Locale; slug: string }) {
  const base = getPhone(slug);
  if (!base) notFound();
  const p = localizePhone(base, locale);
  const T = (en: string, vars?: Record<string, string | number>) => t(locale, en, vars);
  const a = arrow(locale);
  const localUrl = (u: string) => (u.startsWith("/compare/") ? `${href(locale, "/compare/")}${u.slice("/compare/".length)}` : href(locale, u));
  // One honest number: the whole-market scale, the same one the library, comparisons and Find my phone use.
  // The class standing is a clearly labelled second read, never the headline.
  const s = scorePhone(p);
  const standing = classStanding(base, phones);
  const best = bestInClassSlugs(phones).has(base.identity.slug);
  const cats = CATEGORY_IDS.map((c) => s.groups[c]);
  const top = s.topUseCases[0] ?? "photography";
  // A weak area is never sold as "Best for", even when it is the phone's strongest one.
  const goodAt = bestForAreas(s);
  const localNow = (["EG", "SA"] as const).flatMap((m) => {
    // The lowest price that is in stock; an out-of-stock price is only shown inside, with its note.
    const now = localPrices(p.identity.slug, m)
      .filter((x) => x.inStock)
      .sort((x, y) => x.price - y.price)[0];
    return now ? [money(now.price, MARKETS[m].currency, locale)] : [];
  });
  const topChain = p.useCases[top].chain;
  const releaseSrc = p.sources.find((x) => x.id === p.identity.releaseSourceId);
  // Suggested comparisons: the curated pairs first (they have their own pages), then the same-format phones in
  // the same price class, closest price first. Any other phone is one pick away on /compare/.
  const fold = (x: typeof p) => /fold|flip/i.test(x.identity.slug);
  const featured = featuredPairs().flatMap(([x, y]) => (x === base ? [y] : y === base ? [x] : []));
  const price = (x: typeof p) => x.pricing.launchPriceUSD ?? Infinity;
  const sameClass =
    classOf(base) === null
      ? []
      : phones
          .filter((o) => o !== base && !featured.includes(o) && classOf(o) === classOf(base) && fold(o) === fold(base))
          .sort((x, y) => Math.abs(price(x) - price(base)) - Math.abs(price(y) - price(base)) || price(x) - price(y));
  const rivals = [...featured, ...sameClass].slice(0, 8);
  // Only phones in the top of a computed /best/ ranking (full-market scale), never a claim typed by hand.
  const ranks = ranksOf(base.identity.slug).slice(0, 4);
  const support = supportOf(p, locale);
  // A maker that dates only its security updates is not "no written period": show what it does promise.
  const securityOnly = !support && /security (updates|support)/.test(base.factors["software-support-years"]?.value ?? "") ? p.factors["software-support-years"]?.value : null;
  const savings = sameForLess(base, phones);
  const waiting = pendingTests(base);
  const change = latestChange(p.identity.slug);
  const history = historyOf(p.identity.slug);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: fullName(p),
    brand: { "@type": "Brand", name: p.identity.brand },
    category: "Smartphone",
    releaseDate: p.identity.released,
    description: p.verdict.headline,
    url: `${SITE.url}${href(locale, `/phones/${p.identity.slug}/`)}`,
    inLanguage: locale,
    subjectOf: {
      "@type": "WebPage",
      name: T("Basis analysis of the {model}", { model: p.identity.model }),
      dateModified: p.analysisUpdated,
      publisher: publisherRef(),
    },
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <BreadcrumbLd locale={locale} trail={["/phones/", { name: fullName(p), path: `/phones/${p.identity.slug}/` }]} />

      <section id="phone-hero" className="hero section-shell" aria-labelledby="phone-title">
        <p className="eyebrow">{T("Phone intelligence, not spec sheets")}</p>
        <div className="hero-layout">
          <div className="hero-copy">
            {p.identity.model.toLowerCase().startsWith(p.identity.brand.toLowerCase()) ? null : <p className="brand">{p.identity.brand}</p>}
            <h1 id="phone-title">{p.identity.model}</h1>
            <p className="meta">
              <Price phone={p} withNote={false} /> · {T("Released {date}", { date: formatDate(p.identity.released, locale) })}
              {releaseSrc?.url ? (
                <>
                  {" "}
                  ·{" "}
                  <a className="text-link" href={releaseSrc.url} target="_blank" rel="noopener noreferrer">
                    {T("source")}
                  </a>
                </>
              ) : null}
            </p>
            {locale === "ar" && !fullyArabic(base) ? (
              <p className="updated" lang="ar">
                {T("Parts of this phone's write-up haven't been translated yet and are shown in English. Scores, specifications and prices are the same in both languages.")}
              </p>
            ) : null}
            <p className="verdict">{p.verdict.headline}</p>
            <ul className="tags" aria-label={goodAt.length || !s.topUseCases.length ? T("Best for") : T("Strongest area")}>
              <li>
                <b>{goodAt.length || !s.topUseCases.length ? T("Best for:") : T("Strongest area, but still weak:")}</b>
              </li>
              {s.topUseCases.length ? (
                (goodAt.length ? goodAt : s.topUseCases.slice(0, 1)).map((c) => (
                  <li key={c}>
                    {groupName(locale, c)} · {s.groups[c].confident?.toFixed(1)}
                  </li>
                ))
              ) : (
                <li>{T("Not enough evidence yet")}</li>
              )}
            </ul>
            {p.verdict.bestFor.length || p.verdict.avoidIf.length ? (
              <div className="quick-view" aria-label={T("In short")} role="group">
                {p.verdict.bestFor.length ? (
                  <div>
                    <p className="qv-h">{T("Great for")}</p>
                    <ul>
                      {p.verdict.bestFor.map((x) => (
                        <li key={x}>{x}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}
                {p.verdict.avoidIf.length ? (
                  <div className="qv-warn">
                    <p className="qv-h">{T("Less ideal for")}</p>
                    <ul>
                      {p.verdict.avoidIf.map((x) => (
                        <li key={x}>{x}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}
                <a className="qv-more" href="#verdict-title">
                  {T("The full verdict")} <span aria-hidden="true">↓</span>
                </a>
              </div>
            ) : null}
            <div className="overall-fp">
            <div className="overall">
              <strong className={best ? "best-pick" : undefined}>{s.overall?.toFixed(1) ?? "—"}</strong>
              <div className="overall-text">
                {T("Overall Basis read")} · {assessment(locale, s.overall, s)}
                <Fold small title={T("How this score works")}>
                {T("Mean of the five use-case scores, given only when each has at least 60% evidence")}
                <br />
                {s.thinAreas.length
                  ? `${T(s.thinAreas.length === 1 ? "Includes one area that rests on fewer than 3 evidenced factors: {list}." : s.thinAreas.length === 2 ? "Includes two areas that rest on fewer than 3 evidenced factors: {list}." : "Includes {n} areas that rest on fewer than 3 evidenced factors: {list}.", { n: s.thinAreas.length, list: s.thinAreas.map((c) => groupName(locale, c)).join(locale === "ar" ? "، " : ", ") })} `
                  : ""}
                {s.thinAreas.length ? <br /> : null}
                {scaleLabel(locale)}{" "}
                <a className="text-link" href={href(locale, "/methodology/#price-classes")}>
                  {T("How")}
                </a>
                </Fold>
                {standing ? (
                  <>
                    {T("Among phones at its price: {score}/10, rank {rank} of {of}", { score: standing.score.toFixed(1), rank: standing.rank, of: standing.of })}
                  </>
                ) : null}
                {best ? (
                  <>
                    {standing ? <br /> : null}
                    <b>{T("Best overall in its price range")}</b>
                  </>
                ) : null}
              </div>
            </div>
            <Fingerprint series={[{ name: p.identity.model, score: s }]} locale={locale} size="md" />
            </div>
            <AreaAnswers groups={cats} locale={locale} />
          </div>
          <div className="hero-side">
            <PhoneIllustration phone={p} locale={locale} />
            <Fold small title={T("Score history and updates")}>
            {history.length ? (
              <div className="score-history">
                <p className="score-history-h">{T("Score history")}</p>
                <ol>
                  {history.map((h) => (
                    <li key={h.id}>
                      <a href={`${href(locale, "/changes/")}#${h.id}`}>
                        <time dateTime={h.date}>{formatDate(h.date, locale)}</time>
                        <strong>{scoreText(locale, "overall", h.overall)}</strong>
                        <span>{typeLabel(locale, h.entry)}</span>
                      </a>
                    </li>
                  ))}
                </ol>
              </div>
            ) : null}
            <EvidenceBar value={s.coverage} label={msg("Overall evidence coverage")} locale={locale} />
            <p className="updated">
              {T("Basis analysis updated {date}. Figures are not live and may change with new testing.", { date: formatMonth(p.analysisUpdated, locale) })}
            </p>
            {change ? (
              <p className="updated">
                {T("Latest change ({date}):", { date: formatDate(change.entry.date, locale) })}{" "}
                <a className="text-link" href={`${href(locale, "/changes/")}#${change.id}`}>
                  {entrySummary(locale, change.entry)}
                </a>
                {" · "}
                <a className="text-link" href={href(locale, feedPath(p.identity.slug))}>
                  {T("Follow this phone in a feed reader (RSS)")}
                </a>
              </p>
            ) : null}
            </Fold>
            {/* SHORTLIST SLOT: browser-only "Save" toggle (components/ShortlistButton.tsx) */}
            <p className="hero-links shortlist-slot-page">
              <ShortlistButton slug={p.identity.slug} name={p.identity.model} variant="page" />
              <ShareButton title={`${fullName(p)} | Basis Phones`} />
              <FollowPhone slug={p.identity.slug} latest={change?.id ?? null} />
            </p>
            <p className="hero-links">
              <a className="text-link" href="#fit">
                {T("Match it to your priorities")} <span>↓</span>
              </a>
              <a className="text-link" href={`${href(locale, "/upgrade/")}?from=${p.identity.slug}`}>
                {T("Own one? See what an upgrade changes")} <span>{a}</span>
              </a>
            </p>
          </div>
        </div>
      </section>

      <PhoneStrip
        brand={p.identity.brand}
        model={p.identity.model}
        overall={s.overall?.toFixed(1) ?? null}
        overallLabel={T("Overall")}
        areas={cats.map((g) => ({ id: g.id, label: groupName(locale, g.id), score: g.score === null ? null : g.score.toFixed(1), provisional: g.provisional }))}
        jumps={[
          { id: "scores", label: T("Scores") },
          { id: "prices", label: T("Prices") },
          { id: "photography", label: T("Photos") },
          { id: "battery", label: T("Battery") },
          { id: "specs", label: T("Evidence") },
        ]}
        phone={{ identity: p.identity, pricing: p.pricing }}
        heroId="phone-hero"
        regionLabel={T("At a glance")}
        jumpLabel={T("Jump to a section")}
      />
      <ProofToggle locale={locale} />
      <FoldLinks />
      <h2 className="fold-title section-shell">{T("Open what you need")}</h2>

      <Fold title={T("How the scores are built")} hint={T("The reasoning chain and the evidence behind each number")}>

      <section className="basis-moment section-shell" aria-labelledby="chain-title">
        <div>
          <p className="eyebrow">
            {T("The Basis chain")} · {groupName(locale, top)}
          </p>
          <h2 id="chain-title">{T("What the hardware means in practice")}</h2>
        </div>
        <Chain locale={locale} chain={topChain} className="hero-chain" />
      </section>

      <section id="scores" className="score-strip section-shell" aria-labelledby="score-heading">
        <div>
          <p className="eyebrow">{T("Basis read")}</p>
          <h2 id="score-heading">{T("Five computed scores")}</h2>
          <p className="fine-print">
            {T(
              "Each score is computed from the evidenced factors in its table below. Tap a score for a one-line explanation. Evidence coverage shows how much of the score's weight has verified evidence.",
            )}
          </p>
        </div>
        <ScoreGrid groups={cats} locale={locale} />
        {waiting.length ? <WatchTests slug={base.identity.slug} tests={waiting} /> : null}
      </section>

      </Fold>

      <Fold title={T("Prices in Egypt and Saudi Arabia")} hint={localNow.length ? localNow.join(" · ") : localPrices(p.identity.slug, "EG").length || localPrices(p.identity.slug, "SA").length ? T("Out of stock at the official stores") : T("No official-store price tracked yet.")}>
      <section className="section section-shell" aria-labelledby="value-title">
          <div className="split">
            <div>
              <p className="eyebrow">{T("Long-term value")}</p>
              <h2 id="value-title">{T("What it costs, how long it lasts, and what matches it for less")}</h2>
            </div>
            <div className="value-grid">
              <article className="value-wide">
                <p className="detail-label" id="prices">
                  {T("Prices in Egypt and Saudi Arabia")}
                </p>
                <div className="local-prices">
                  {(["EG", "SA"] as const).map((m) => {
                    const list = localPrices(p.identity.slug, m);
                    const cur = MARKETS[m].currency;
                    const rate = rateFor(cur);
                    return (
                      <div key={m}>
                        <b>{T(MARKETS[m].name)}</b>
                        {(() => {
                          // Official sale comes only from data/availability.ts (sources opened and dated); unknown is not "not sold".
                          const av = availabilityOf(p.identity.slug, m);
                          const line = availabilityText(av.status, m, locale);
                          const listing = officialListing(p.identity.slug, m);
                          return (
                            <>
                              <small className={`listing-line${av.status === "official" ? " listed" : ""}`}>
                                {av.url ? (
                                  <a href={av.url} target="_blank" rel="noopener noreferrer">
                                    {line}
                                  </a>
                                ) : (
                                  line
                                )}
                                {av.checked ? ` (${T("checked {date}", { date: formatDate(av.checked, locale) })})` : ""}
                              </small>
                              {listing ? (
                                <small className="listing-line listed">
                                  <a href={listing.url} target="_blank" rel="noopener noreferrer">
                                    {listingText(p, m, locale, (d) => formatDate(d, locale))}
                                  </a>
                                </small>
                              ) : null}
                            </>
                          );
                        })()}
                        {list.length ? (
                          list.map((x) => {
                            // No memory size stated (sold out): nothing to compare over time, chart or watch.
                            const drop = x.variant ? priceDrop(x) : null;
                            const verdict = x.variant ? priceVerdict(x) : null;
                            return (
                              <div className="local-price" key={`${x.url}|${x.variant}`}>
                                <span className="value-big">{money(x.price, cur, locale)}</span>
                                {drop ? (
                                  <span className="price-drop">
                                    ↓ {T("{saving} since {date}", { saving: money(drop.was - drop.now, cur, locale), date: formatDate(drop.since, locale) })}
                                    {drop.lowest ? ` · ${T("lowest Basis has tracked")}` : ""}
                                  </span>
                                ) : null}
                                <small>
                                  {rich(locale, x.inStock ? "{variant} at {store}" : x.variant ? "{variant}, out of stock at {store}" : "Out of stock at {store}, which no longer lists a memory size", {
                                    variant: <bdi dir="ltr">{x.variant}</bdi>,
                                    store: (
                                      <a href={x.url} target="_blank" rel="noopener noreferrer">
                                        {T(x.store)}
                                      </a>
                                    ),
                                  })}{" "}
                                  · {T("checked {date}", { date: formatDate(x.checked, locale) })}
                                </small>
                                {verdict?.kind === "judged" ? (
                                  <small className={`price-verdict${verdict.lowest ? " good" : ""}`}>
                                    {verdict.lowest
                                      ? T("Lowest price at this store in the last {n} days (range {low} to {high}).", { n: VERDICT_DAYS, low: money(verdict.low, cur, locale), high: money(verdict.high, cur, locale) })
                                      : T("{over} above this store's lowest in the last {n} days ({low}).", { over: money(x.price - verdict.low, cur, locale), n: VERDICT_DAYS, low: money(verdict.low, cur, locale) })}
                                  </small>
                                ) : null}
                                {x.variant ? (
                                  <>
                                    <PriceChart price={x} locale={locale} />
                                    <WatchPrice price={x} name={p.identity.model} />
                                  </>
                                ) : null}
                              </div>
                            );
                          })
                        ) : null}
                        {(() => {
                          // One note per country while Basis can't judge yet, rather than the same sentence under every option.
                          const wait = list.filter((x) => x.variant).map((x) => priceVerdict(x)).find((v) => v.kind === "too-soon");
                          if (!wait || wait.kind !== "too-soon") return null;
                          return (
                            <small className="price-verdict">
                              {wait.gap
                                ? T("Is it a good price? Not enough readings yet: recorded since {since}, with none from {from} to {to}. Basis needs {n} days without a gap longer than a week.", { since: formatDate(wait.since, locale), from: formatDate(wait.gap.from, locale), to: formatDate(wait.gap.to, locale), n: VERDICT_DAYS })
                                : T("Is it a good price? Not enough readings yet: recorded since {since}. Basis needs {n} days of readings.", { since: formatDate(wait.since, locale), n: VERDICT_DAYS })}
                            </small>
                          );
                        })()}
                        {list.length ? null : (
                          <p>
                            {T("No official-store price tracked yet.")}
                            {p.pricing.launchPriceUSD !== null && rate ? (
                              <small>
                                {T(
                                  p.pricing.converted
                                    ? "The launch price in another country converts to about {price} at {rate} {cur}/USD ({date}) — a conversion, not a local price; local prices can differ a lot because of taxes and import costs."
                                    : "The US launch price converts to about {price} at {rate} {cur}/USD ({date}) — a conversion, not a local price; local prices can differ a lot because of taxes and import costs.",
                                  {
                                    price: money(p.pricing.launchPriceUSD * rate.perUSD, cur, locale),
                                    rate: String(rate.perUSD),
                                    cur,
                                    date: formatDate(rate.asOf, locale),
                                  },
                                )}
                              </small>
                            ) : null}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
                <StorageGuide phone={p} locale={locale} />
                {(() => {
                  // Link only: Basis reads no Amazon price and shows none (see data/sellers.ts).
                  const links = sellerLinks(p.identity.slug);
                  if (!links.length) return null;
                  const latest = links.map((x) => x.checked).sort().at(-1) as string;
                  return (
                    <p className="seller-links">
                      <b>{T("Also sold on Amazon")}</b> (<bdi dir="ltr">{links[0].variant}</bdi>):{" "}
                      {links.map((x, i) => (
                        <span key={x.country}>
                          {i ? " · " : ""}
                          <a href={x.url} target="_blank" rel="noopener noreferrer">
                            {T(COUNTRIES[x.country].name)} ({x.store})
                          </a>
                        </span>
                      ))}
                      <small>
                        {T("Each link opens one colour’s listing; the other colours are on that page. Basis does not read Amazon’s prices, so none is shown. Links checked {date}.", { date: formatDate(latest, locale) })}
                      </small>
                    </p>
                  );
                })()}
                <small>
                  {rich(
                    locale,
                    "Read automatically from official brand stores every day; a store price not re-confirmed within {days} days of the latest check is hidden. “Watch this price” is remembered on this device only, and Basis shows a banner here when it drops. Exchange rates by {fx}.",
                    {
                      days: String(MAX_PRICE_AGE_DAYS),
                      fx: (
                        <a href="https://www.exchangerate-api.com" target="_blank" rel="noopener noreferrer">
                          ExchangeRate-API
                        </a>
                      ),
                    },
                  )}{" "}
                  <a href={href(locale, "/methodology/#prices")}>{T("How prices are tracked")}</a>
                </small>
              </article>
              <LocalBuyCard phone={p} locale={locale} />
              <article>
                <p className="detail-label">{T("Supported until")}</p>
                {support ? (
                  <>
                    <p className="value-big">{T("About {date}", { date: support.until })}</p>
                    <p>
                      {T("Basis estimate: {n} years of both OS and security updates, counted from release and read from the written promise below.", { n: support.years })}{" "}
                      {T("The maker's promise, as written: {text}.", { text: p.factors["software-support-years"]?.value ?? "" })}
                      {support.perYear !== null ? (
                        <>
                          {" "}
                          {rich(locale, "At its launch price that is {price} for each supported year.", {
                            price: <Usd amount={support.perYear} about={support.converted} />,
                          })}
                        </>
                      ) : null}
                    </p>
                  </>
                ) : securityOnly ? (
                  <p>
                    {T("On record: {text}.", { text: securityOnly })}{" "}
                    {T("Basis gives a date only when the maker promises both OS and security updates in writing.")}
                  </p>
                ) : (
                  <p>
                    {T("{brand} has no written update period for this phone on the pages Basis read, so Basis can't say how long it will be supported.", {
                      brand: p.identity.brand,
                    })}
                  </p>
                )}
              </article>
              <article>
                <p className="detail-label">{T("Same for less")}</p>
                {savings.length ? (
                  <ul className="same-less">
                    {savings.map((x) => (
                      <li key={x.area}>
                        <b>{groupName(locale, x.area)}:</b>{" "}
                        {rich(locale, "the {phone} scores {a} vs {b} and launched {saving} cheaper.", {
                          phone: <a href={href(locale, `/phones/${x.phone.identity.slug}/`)}>{fullName(x.phone)}</a>,
                          a: x.score.toFixed(1),
                          b: x.ownScore.toFixed(1),
                          saving: <Usd amount={x.saving} about={!!(x.phone.pricing.converted || p.pricing.converted)} />,
                        })}
                        {(() => {
                          const lose = giveUps(p, x.phone, locale);
                          return (
                            <span className="same-less-cost">
                              {lose.length ? (
                                <>
                                  {T("You'd give up:")}{" "}
                                  {lose.map((c) => c.text.replace(/\.$/, "")).join(locale === "ar" ? "؛ " : "; ")}.
                                </>
                              ) : (
                                T("No counted spec is worse on it.")
                              )}{" "}
                              <a href={href(locale, `/upgrade/?from=${p.identity.slug}&to=${x.phone.identity.slug}`)}>{T("See the whole trade-off")}</a>
                            </span>
                          );
                        })()}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p>
                    {p.pricing.launchPriceUSD === null
                      ? T("Basis has no launch price for this phone, so it can't look for cheaper equals.")
                      : T("No cheaper phone on Basis matches it in any area it is scored in.")}
                  </p>
                )}
                <small>{T("Full-market scores, like comparisons. A phone only counts as a match within 0.3 points, and areas scored on too few factors are left out. What you'd give up lists counted specs only.")}</small>
              </article>
              <EuLabelCard phone={p} locale={locale} />
            </div>
          </div>
        </section>

      </Fold>

      <Fold title={T("Match it to your priorities")} hint={T("Set what matters to you and see if it fits")}>
      <section id="fit" className="matcher" aria-labelledby="fit-title">
        <div className="matcher-inner section-shell">
          <div className="matcher-intro">
            <p className="eyebrow">{T("Your fit")}</p>
            <h2 id="fit-title">{T("Does it fit what you'll actually do?")}</h2>
            <p>
              {T("Set your priorities. Your fit is the weighted average of this phone's computed scores for them — the formula is shown under the result.")}
            </p>
          </div>
          <div className="matcher-panel">
            <MatcherLoader focusSlug={p.identity.slug} />
          </div>
        </div>
      </section>

      </Fold>

      <Fold title={T("What the hardware gives you")} hint={T("Each area in full: facts, sources and limits")}>
      <section className="deep-dives section-shell" aria-labelledby="deep-dives-title">
        <div className="section-heading">
          <p className="eyebrow">{T("The practical read")}</p>
          <h2 id="deep-dives-title">{T("What the hardware gives you")}</h2>
          <p>{T("Specifications are only the starting point. Each section makes the reasoning, evidence and limits visible.")}</p>
          <EvidenceLegend locale={locale} />
        </div>
        {cats.map((g, i) => {
          const u = p.useCases[g.id as keyof typeof p.useCases];
          const groupWaiting = pendingTests(base, g.factors.map((f) => f.key));
          return (
            <article className="use-case" id={g.id} key={g.id}>
              <div className="use-index">
                0{i + 1}
                <span>
                  <ScoreNumber group={g} locale={locale} />
                  <small>{g.score === null ? T("not scored") : g.provisional ? T("/10 provisional") : T("/10 computed")}</small>
                </span>
                <em>{T("{c}% evidence", { c: g.coverage })}</em>
              </div>
              <div className="use-body">
                <h3>{groupName(locale, g.id)}</h3>
                <p className="lead">
                  <TermText text={u.summary} locale={locale} />
                </p>
                <AreaFacts group={g} locale={locale} />
                <div className="detail-grid">
                  <div>
                    <p className="detail-label">{T("What it can actually do")}</p>
                    <p>
                      {u.chain.capability}. {u.chain.benefit}.
                    </p>
                  </div>
                  <div>
                    <p className="detail-label">{T("Best scenarios")}</p>
                    <ul>
                      {u.scenarios.map((sc) => (
                        <li key={sc}>{sc}</li>
                      ))}
                    </ul>
                  </div>
                </div>
                <div className="reasoning">
                  <p className="detail-label">{T("The Basis chain")}</p>
                  <Chain locale={locale} chain={u.chain} />
                </div>
                <p className="limitations">
                  <b>{T("Where this stops being true")}</b>
                  <TermText text={u.limitations} locale={locale} />
                </p>
                {groupWaiting.length ? <WatchTests slug={base.identity.slug} tests={groupWaiting} /> : null}
                <details>
                  <summary>
                    {T("Evidence & scoring")} <span aria-hidden="true">+</span>
                  </summary>
                  <div className="evidence">
                    <p>
                      {rich(locale, "{b} of weighted factors have verified evidence. Manufacturer claims are labelled as claims and never shown as measurements.", {
                        b: <b>{T("Evidence coverage: {c}%", { c: g.coverage })}</b>,
                      })}
                    </p>
                    <EvidenceTable group={g} locale={locale} slug={base.identity.slug} />
                    <CalcPanel group={g} locale={locale} />
                  </div>
                </details>
              </div>
            </article>
          );
        })}
      </section>

      <section className="section section-shell" aria-labelledby="extra-title">
        <div className="split">
          <div className="split-intro">
            <p className="eyebrow">{T("Matcher-only reads")}</p>
            <h2 id="extra-title">{T("Travel and value")}</h2>
            <p>{T("These feed Find my phone. They use the same computed method and show their gaps.")}</p>
          </div>
          <div className="extra-groups">
            {(["travel", "value"] as const).map((id) => {
              const g = s.groups[id];
              return (
                <article key={id}>
                  <p className="detail-label">{groupName(locale, g.id)}</p>
                  <h3>
                    <ScoreNumber group={g} locale={locale} /> {g.score !== null ? <small style={{ fontSize: 13 }}>/10</small> : null}
                  </h3>
                  <p>{explanation(locale, g, MIN_COVERAGE)}</p>
                  <Meter value={g.coverage} locale={locale} />
                  <details>
                    <summary>
                      {T("Evidence & scoring")} <span aria-hidden="true">+</span>
                    </summary>
                    <EvidenceTable group={g} locale={locale} slug={base.identity.slug} />
                    <CalcPanel group={g} locale={locale} />
                  </details>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      </Fold>

      <Fold title={T("The full verdict")} hint={T("Strengths, limitations and what is easy to miss")}>
      <section className="section section-shell" aria-labelledby="sw-title">
        <h2 id="sw-title" className="visually-hidden">
          {T("Strengths and limitations")}
        </h2>
        <div className="sw-grid">
          <div>
            <p className="section-kicker">{T("Strengths")}</p>
            <h3>{T("Where it earns its place")}</h3>
            <ul>
              {p.strengths.map((x) => (
                <li key={x}>
                  <TermText text={x} locale={locale} />
                </li>
              ))}
            </ul>
          </div>
          <div className="lim">
            <p className="section-kicker warn">
              {T("Limitations")}
            </p>
            <h3>{T("Where it falls short")}</h3>
            <ul>
              {p.weaknesses.map((x) => (
                <li key={x}>
                  <TermText text={x} locale={locale} />
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {base.identity.predecessor ? (
        <WhatChanged
          phone={p}
          locale={locale}
          compareHref={localUrl(compareUrl(phones.find((o) => o.identity.slug === base.identity.predecessor) ?? base, base))}
        />
      ) : null}

      <section className="section section-shell" aria-labelledby="verdict-title">
        <div className="split">
          <div>
            <p className="eyebrow">{T("Basis verdict")}</p>
            <h2 id="verdict-title">{T("The short answer")}</h2>
          </div>
          <div className="verdict-grid">
            <article>
              <h3>{T("Reason to buy")}</h3>
              <p>{p.verdict.reasonToBuy}</p>
            </article>
            <article className="warn">
              <h3>{T("Reason not to")}</h3>
              <p>{p.verdict.reasonNotTo}</p>
            </article>
            <article>
              <h3>{T("Biggest overlooked advantage")}</h3>
              <p>{p.verdict.overlookedAdvantage}</p>
            </article>
            <article className="warn">
              <h3>{T("Biggest overlooked weakness")}</h3>
              <p>{p.verdict.overlookedWeakness}</p>
            </article>
          </div>
        </div>
      </section>

      </Fold>

      <Fold title={T("Full specifications")} hint={T("Every row links to where it came from.")}>
      <section id="specs" className="section section-shell" aria-labelledby="specs-title">
        <div className="split">
          <div className="split-intro">
            <p className="eyebrow">{T("Full specifications")}</p>
            <h2 id="specs-title">{T("The raw inputs")}</h2>
            <p>
              {T("Every row links to where it came from.")} {p.pricing.note}
            </p>
          </div>
          <div className="table-wrap" tabIndex={0} role="region" aria-label={T("Full specifications")}>
            <table className="spec-table">
              <thead>
                <tr>
                  <th scope="col">{T("Specification")}</th>
                  <th scope="col">{T("Value")}</th>
                  <th scope="col">{T("Source")}</th>
                </tr>
              </thead>
              <tbody>
                {p.specs.map((row, i) => {
                  const src = p.sources.find((x) => x.id === row.sourceId);
                  const newGroup = i === 0 || p.specs[i - 1].group !== row.group;
                  return (
                    <SpecRows key={`${row.group}-${row.label}-${i}`} group={newGroup ? T(row.group) : null}>
                      <tr>
                        <td>{T(row.label)}</td>
                        <td>
                          <TermText text={row.value} locale={locale} />
                          <SpecProof source={src} locale={locale} />
                        </td>
                        <td>
                          {src?.url && src.status === "verified" ? (
                            <a href={src.url} target="_blank" rel="noopener noreferrer">
                              {src.publisher}
                            </a>
                          ) : src ? (
                            <span className="status-unavail">
                              {src.publisher} ({T("unavailable")})
                            </span>
                          ) : (
                            "—"
                          )}
                        </td>
                      </tr>
                    </SpecRows>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      </Fold>

      <Fold title={T("What changes where you buy it")} hint={T("SIM, bands, charging and availability by market")}>
      <section className="section section-shell" aria-labelledby="regions-title">
        <div className="section-heading" style={{ marginBottom: 28 }}>
          <p className="eyebrow">{T("Regional notes")}</p>
          <h2 id="regions-title">{T("What changes where you buy it")}</h2>
          <p>{T("SIM configuration, bands, charging and availability differ by market. Check the exact model before buying or travelling.")}</p>
        </div>
        <div className="region-grid">
          {(
            [
              ["us", msg("United States")],
              ["europe", msg("Europe")],
              ["middleEast", msg("Middle East")],
              ["asia", msg("Asia")],
            ] as const
          ).map(([k, label]) => {
            const r = p.regional[k];
            return (
              <article key={k}>
                <h3>{T(label)}</h3>
                <dl>
                  <dt>{T("SIM")}</dt>
                  <dd>{r.sim}</dd>
                  <dt>{T("Bands")}</dt>
                  <dd>{r.bands}</dd>
                  <dt>{T("Charging")}</dt>
                  <dd>{r.charging}</dd>
                  <dt>{T("Availability")}</dt>
                  <dd>{r.availability}</dd>
                </dl>
              </article>
            );
          })}
        </div>
      </section>

      </Fold>

      <Fold title={T("A checklist for the shop")} hint={T("What to check before you pay")}>
      <section id="checklist" className="section section-shell shop-check" aria-labelledby="checklist-title">
        <div className="section-heading" style={{ marginBottom: 28 }}>
          <p className="eyebrow">{T("Before you buy")}</p>
          <h2 id="checklist-title">{T("A checklist for the shop")}</h2>
          <p>{T("Tick the lines off on your phone in the store. Ticks stay on this page only and are not saved.")}</p>
        </div>
        {(() => {
          const list = shopChecklist(base, locale, fullName(p), p);
          const group = (title: string, note: string, lines: typeof list.data) => (
            <article>
              <h3>{title}</h3>
              <p className="shop-check-note">{note}</p>
              <ul>
                {lines.map((l) => (
                  <li key={l.text}>
                    <label>
                      <input type="checkbox" /> <span>{l.text}</span>
                    </label>
                    {l.url ? (
                      <a className="shop-check-src" href={l.url} target="_blank" rel="noopener noreferrer">
                        {T("Source")}
                      </a>
                    ) : null}
                  </li>
                ))}
              </ul>
            </article>
          );
          return (
            <div className="shop-check-grid">
              {group(T("Check it's this phone"), T("From this phone's evidence on Basis. A line is missing when Basis doesn't have the figure."), list.data)}
              {group(T("Test it before you pay"), T("Basis analysis: general checks for any new phone, not claims about this one."), list.basis)}
            </div>
          );
        })()}
      </section>

      </Fold>

      <Fold title={T("Compare by what changes for you")} hint={T("Rankings and suggested comparisons")}>
      <section className="compare section-shell" aria-labelledby="cmp-title">
        <div>
          <p className="eyebrow">{T("Comparison")}</p>
          <h2 id="cmp-title">{T("Compare by what changes for you")}</h2>
        </div>
        <div>
          {ranks.length ? (
            <>
              <p className="detail-label">{T("Where it ranks")}</p>
              <ul className="pair-list">
                {ranks.map(({ page, rank, of }) => (
                  <li key={page.path}>
                    <a href={href(locale, page.path)}>
                      {page.tier
                        ? T("#{rank} of {of} for {area} at {tier}", { rank, of, area: T(page.area.short), tier: tierPhrase(locale, page.tier) })
                        : T("#{rank} of {of} for {area}", { rank, of, area: T(page.area.short) })}{" "}
                      {a}
                    </a>
                  </li>
                ))}
              </ul>
            </>
          ) : null}
          {rivals.length ? (
            <>
              <p className="detail-label">{T("Suggested comparisons")}</p>
              <ul className="pair-list">
                {rivals.map((other) => (
                  <li key={other.identity.slug}>
                    <a href={localUrl(compareUrl(base, other))}>
                      {T("{a} vs {b}", { a: p.identity.model, b: other.identity.model })} {a}
                    </a>
                  </li>
                ))}
              </ul>
            </>
          ) : null}
          <p>
            <a className="text-link" href={`${href(locale, "/compare/")}?a=${p.identity.slug}`}>
              {T("Compare with any other phone")} <span>{a}</span>
            </a>
          </p>
          <p className="fine-print">
            {rich(locale, "All {n} sources for this phone are listed on the {page}.", {
              n: String(p.sources.length),
              page: (
                <a className="text-link" href={href(locale, `/sources/#${p.identity.slug}`)}>
                  {T("sources page")}
                </a>
              ),
            })}
          </p>
        </div>
      </section>
      </Fold>
    </>
  );
}

function SpecRows({ group, children }: { group: string | null; children: React.ReactNode }) {
  return (
    <>
      {group ? (
        <tr className="spec-group">
          <td colSpan={3}>{group}</td>
        </tr>
      ) : null}
      {children}
    </>
  );
}

const CHAIN_STEPS = [
  ["spec", msg("Specification")],
  ["hardware", msg("Hardware")],
  ["capability", msg("Capability")],
  ["benefit", msg("Real-world benefit")],
  ["bestFor", msg("Best use case")],
] as const;

function Chain({ locale, chain, className }: { locale: Locale; chain: Record<(typeof CHAIN_STEPS)[number][0], string>; className?: string }) {
  return (
    <ol className={className}>
      {CHAIN_STEPS.map(([k, label]) => (
        <li key={k}>
          <b>{t(locale, label)}</b>
          <span>{k === "spec" || k === "hardware" ? <TermText text={chain[k]} locale={locale} /> : chain[k]}</span>
        </li>
      ))}
    </ol>
  );
}
