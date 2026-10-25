import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EvidenceLegend, Meter } from "../../../components/Evidence.tsx";
import { MatcherLoader } from "../../../components/PhoneData.tsx";
import { PhoneIllustration } from "../../../components/PhoneIllustration.tsx";
import { Price } from "../../../components/Price.tsx";
import { CalcPanel, EvidenceTable, ScoreGrid, ScoreNumber } from "../../../components/Scores.tsx";
import { TermText } from "../../../components/Term.tsx";
import { Usd } from "../../../components/Usd.tsx";
import { WatchPrice } from "../../../components/WatchPrice.tsx";
import { compareUrl, featuredPairs, formatDate, formatMonth, fullName, getPhone, phones } from "../../../lib/phones.ts";
import { sameForLess, supportOf } from "../../../lib/insights.ts";
import { MARKETS, MAX_PRICE_AGE_DAYS, localPrices, money, priceDrop, priceSeries, rateFor } from "../../../lib/prices.ts";
import { assessmentLabel, classOf, scorePhone } from "../../../lib/scoring.ts";
import { OG_IMAGES, SITE } from "../../../lib/site.ts";
import { CATEGORY_IDS } from "../../../lib/types.ts";

export const dynamicParams = false;
export function generateStaticParams() {
  return phones.map((p) => ({ slug: p.identity.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = getPhone(slug);
  if (!p) return {};
  const title = `${p.identity.model} — what it actually lets you do`;
  const description = `${p.verdict.headline} Evidence-led Basis analysis of the ${fullName(p)}: computed scores, sources and limits.`;
  return {
    title,
    description,
    alternates: { canonical: `/phones/${slug}/` },
    openGraph: { title: `${title} | Basis`, description, url: `/phones/${slug}/`, type: "article", images: OG_IMAGES },
  };
}

const USE_NAMES = { photography: "Photography", video: "Video", gaming: "Gaming", productivity: "Productivity", battery: "Battery" } as const;

export default async function PhonePage({ params }: Props) {
  const { slug } = await params;
  const p = getPhone(slug);
  if (!p) notFound();
  // Scored against phones at a similar price; comparisons and Find my phone use the full-market scale.
  const s = scorePhone(p, "class");
  const cats = CATEGORY_IDS.map((c) => s.groups[c]);
  const top = s.topUseCases[0] ?? "photography";
  const topChain = p.useCases[top].chain;
  const releaseSrc = p.sources.find((x) => x.id === p.identity.releaseSourceId);
  // Suggested comparisons: the curated pairs first (they have their own pages), then the same-format phones in
  // the same price class, closest price first. Any other phone is one pick away on /compare/.
  const fold = (x: typeof p) => /fold|flip/i.test(x.identity.slug);
  const featured = featuredPairs().flatMap(([x, y]) => (x === p ? [y] : y === p ? [x] : []));
  const price = (x: typeof p) => x.pricing.launchPriceUSD ?? Infinity;
  const sameClass = classOf(p) === null ? [] : phones
    .filter((o) => o !== p && !featured.includes(o) && classOf(o) === classOf(p) && fold(o) === fold(p))
    .sort((x, y) => Math.abs(price(x) - price(p)) - Math.abs(price(y) - price(p)) || price(x) - price(y));
  const rivals = [...featured, ...sameClass].slice(0, 8);
  const support = supportOf(p);
  const savings = sameForLess(p, phones);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: fullName(p),
    brand: { "@type": "Brand", name: p.identity.brand },
    category: "Smartphone",
    releaseDate: p.identity.released,
    description: p.verdict.headline,
    url: `${SITE.url}/phones/${p.identity.slug}/`,
    subjectOf: {
      "@type": "WebPage",
      name: `Basis analysis of the ${p.identity.model}`,
      dateModified: p.analysisUpdated,
      publisher: { "@type": "Organization", name: "Basis" },
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <section className="hero section-shell" aria-labelledby="phone-title">
        <p className="eyebrow">Phone intelligence, not spec sheets</p>
        <div className="hero-layout">
          <div className="hero-copy">
            <p className="brand">{p.identity.brand}</p>
            <h1 id="phone-title">{p.identity.model}</h1>
            <p className="meta">
              <Price phone={p} withNote={false} /> · Released {formatDate(p.identity.released)}
              {releaseSrc?.url ? (
                <>
                  {" "}
                  ·{" "}
                  <a className="text-link" href={releaseSrc.url} target="_blank" rel="noopener noreferrer">
                    source
                  </a>
                </>
              ) : null}
            </p>
            <p className="verdict">{p.verdict.headline}</p>
            <ul className="tags" aria-label="Best for">
              <li>
                <b>Best for:</b>
              </li>
              {s.topUseCases.length ? (
                s.topUseCases.map((c) => (
                  <li key={c}>
                    {USE_NAMES[c]} · {s.groups[c].confident?.toFixed(1)}
                  </li>
                ))
              ) : (
                <li>Not enough evidence yet</li>
              )}
            </ul>
            <div className="overall">
              <strong>{s.overall?.toFixed(1) ?? "—"}</strong>
              <span>
                Overall Basis read · {assessmentLabel(s.overall, s)}
                <br />
                Mean of the five use-case scores, given only when each has at least 60% evidence
                {s.inClass ? (
                  <>
                    <br />
                    Rated against phones at a similar price.{" "}
                    <a className="text-link" href="/methodology/#price-classes">
                      How
                    </a>
                  </>
                ) : null}
              </span>
            </div>
            <Meter value={s.coverage} label="Overall evidence coverage" />
            <p className="updated">Basis analysis updated {formatMonth(p.analysisUpdated)}. Figures are not live and may change with new testing.</p>
            <p className="hero-links">
              <a className="text-link" href="#fit">
                Match it to your priorities <span>↓</span>
              </a>
              <a className="text-link" href={`/upgrade/?from=${p.identity.slug}`}>
                Own one? See what an upgrade changes <span>→</span>
              </a>
            </p>
          </div>
          <PhoneIllustration phone={p} />
        </div>
      </section>

      <section className="basis-moment section-shell" aria-labelledby="chain-title">
        <div>
          <p className="eyebrow">The Basis chain · {USE_NAMES[top]}</p>
          <h2 id="chain-title">What the hardware means in practice.</h2>
        </div>
        <ol className="hero-chain">
          <li>
            <b>Specification</b>
            <span>
              <TermText text={topChain.spec} />
            </span>
          </li>
          <li>
            <b>Hardware</b>
            <span>
              <TermText text={topChain.hardware} />
            </span>
          </li>
          <li>
            <b>Capability</b>
            <span>{topChain.capability}</span>
          </li>
          <li>
            <b>Real-world benefit</b>
            <span>{topChain.benefit}</span>
          </li>
          <li>
            <b>Best use case</b>
            <span>{topChain.bestFor}</span>
          </li>
        </ol>
      </section>

      <section className="score-strip section-shell" aria-labelledby="score-heading">
        <div>
          <p className="eyebrow">Basis read</p>
          <h2 id="score-heading">Five computed scores.</h2>
          <p className="fine-print">
            Each score is computed from the evidenced factors in its table below. Tap a score for a one-line explanation. Evidence coverage
            shows how much of the score's weight has verified evidence.
          </p>
        </div>
        <ScoreGrid groups={cats} />
      </section>

      <section className="section section-shell" aria-labelledby="value-title">
          <div className="split">
            <div>
              <p className="eyebrow">Long-term value</p>
              <h2 id="value-title">What it costs, how long it lasts, and what matches it for less.</h2>
            </div>
            <div className="value-grid">
              <article className="value-wide">
                <p className="detail-label" id="prices">Prices in Egypt and Saudi Arabia</p>
                <div className="local-prices">
                  {(["EG", "SA"] as const).map((m) => {
                    const list = localPrices(p.identity.slug, m);
                    const cur = MARKETS[m].currency;
                    const rate = rateFor(cur);
                    return (
                      <div key={m}>
                        <b>{MARKETS[m].name}</b>
                        {list.length ? (
                          list.map((x) => {
                            const drop = priceDrop(x);
                            const series = priceSeries(x);
                            return (
                              <div className="local-price" key={`${x.url}|${x.variant}`}>
                                <span className="value-big">{money(x.price, cur)}</span>
                                {drop ? (
                                  <span className="price-drop">
                                    ↓ {money(drop.was - drop.now, cur)} since {formatDate(drop.since)}
                                    {drop.lowest ? " · lowest Basis has tracked" : ""}
                                  </span>
                                ) : null}
                                <small>
                                  {x.variant}
                                  {x.inStock ? "" : ", out of stock"} at{" "}
                                  <a href={x.url} target="_blank" rel="noopener noreferrer">
                                    {x.store}
                                  </a>{" "}
                                  · checked {formatDate(x.checked)}
                                  {series.length > 1
                                    ? ` · tracked since ${formatDate(series[0].checked)}: low ${money(Math.min(...series.map((h) => h.price)), cur)}, high ${money(Math.max(...series.map((h) => h.price)), cur)}`
                                    : ""}
                                </small>
                                <WatchPrice price={x} name={p.identity.model} />
                              </div>
                            );
                          })
                        ) : (
                          <p>
                            No official-store price tracked yet.
                            {p.pricing.launchPriceUSD !== null && rate ? (
                              <small>
                                The US launch price converts to about {money(p.pricing.launchPriceUSD * rate.perUSD, cur)} at {rate.perUSD} {cur}/USD (
                                {formatDate(rate.asOf)}) — a conversion, not a local price; local prices can differ a lot because of taxes and import costs.
                              </small>
                            ) : null}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
                <small>
                  Read automatically from official brand stores every day; a store price not re-confirmed within {MAX_PRICE_AGE_DAYS} days of the latest check is hidden. &ldquo;Watch this price&rdquo; is remembered on this device only, and Basis shows a banner here when it drops. Exchange rates by{" "}
                  <a href="https://www.exchangerate-api.com" target="_blank" rel="noopener noreferrer">
                    ExchangeRate-API
                  </a>
                  .{" "}
                  <a href="/methodology/#prices">How prices are tracked</a>
                </small>
              </article>
              <article>
                <p className="detail-label">Supported until</p>
                {support ? (
                  <>
                    <p className="value-big">About {support.until}</p>
                    <p>
                      {support.years} years of updates promised in writing, counted from release.
                      {support.perYear !== null ? (
                        <>
                          {" "}
                          At its launch price that is <Usd amount={support.perYear} about={support.converted} /> for each supported year.
                        </>
                      ) : null}
                    </p>
                  </>
                ) : (
                  <p>{p.identity.brand} has no written update period for this phone on the pages Basis read, so Basis can&rsquo;t say how long it will be supported.</p>
                )}
              </article>
              <article>
                <p className="detail-label">Same for less</p>
                {savings.length ? (
                  <ul className="same-less">
                    {savings.map((x) => (
                      <li key={x.area}>
                        <b>{USE_NAMES[x.area]}:</b> the <a href={`/phones/${x.phone.identity.slug}/`}>{fullName(x.phone)}</a> scores{" "}
                        {x.score.toFixed(1)} vs {x.ownScore.toFixed(1)} and launched <Usd amount={x.saving} about={!!(x.phone.pricing.converted || p.pricing.converted)} /> cheaper.
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p>
                    {p.pricing.launchPriceUSD === null
                      ? "Basis has no launch price for this phone, so it can't look for cheaper equals."
                      : "No cheaper phone on Basis matches it in any area it is scored in."}
                  </p>
                )}
                <small>Full-market scores, like comparisons. A phone only counts as a match within 0.3 points.</small>
              </article>
            </div>
          </div>
        </section>

      <section id="fit" className="matcher" aria-labelledby="fit-title">
        <div className="matcher-inner section-shell">
          <div className="matcher-intro">
            <p className="eyebrow">Your fit</p>
            <h2 id="fit-title">Does it fit what you'll actually do?</h2>
            <p>
              Set your priorities. Your fit is the weighted average of this phone's computed scores for them — the formula is shown under
              the result.
            </p>
          </div>
          <div className="matcher-panel">
            <MatcherLoader focusSlug={p.identity.slug} />
          </div>
        </div>
      </section>

      <section className="deep-dives section-shell" aria-labelledby="deep-dives-title">
        <div className="section-heading">
          <p className="eyebrow">The practical read</p>
          <h2 id="deep-dives-title">What the hardware gives you.</h2>
          <p>Specifications are only the starting point. Each section makes the reasoning, evidence and limits visible.</p>
          <EvidenceLegend />
        </div>
        {cats.map((g, i) => {
          const u = p.useCases[g.id as keyof typeof p.useCases];
          return (
            <article className="use-case" id={g.id} key={g.id}>
              <div className="use-index">
                0{i + 1}
                <span>
                  <ScoreNumber group={g} />
                  <small>{g.score === null ? "not scored" : g.provisional ? "/10 provisional" : "/10 computed"}</small>
                </span>
                <em>{g.coverage}% evidence</em>
              </div>
              <div className="use-body">
                <h3>{g.name}</h3>
                <p className="lead">
                  <TermText text={u.summary} />
                </p>
                <div className="detail-grid">
                  <div>
                    <p className="detail-label">What it can actually do</p>
                    <p>
                      {u.chain.capability}. {u.chain.benefit}.
                    </p>
                  </div>
                  <div>
                    <p className="detail-label">Best scenarios</p>
                    <ul>
                      {u.scenarios.map((sc) => (
                        <li key={sc}>{sc}</li>
                      ))}
                    </ul>
                  </div>
                </div>
                <div className="reasoning">
                  <p className="detail-label">The Basis chain</p>
                  <ol>
                    <li>
                      <b>Specification</b>
                      <span>
                        <TermText text={u.chain.spec} />
                      </span>
                    </li>
                    <li>
                      <b>Hardware</b>
                      <span>
                        <TermText text={u.chain.hardware} />
                      </span>
                    </li>
                    <li>
                      <b>Capability</b>
                      <span>{u.chain.capability}</span>
                    </li>
                    <li>
                      <b>Real-world benefit</b>
                      <span>{u.chain.benefit}</span>
                    </li>
                    <li>
                      <b>Best use case</b>
                      <span>{u.chain.bestFor}</span>
                    </li>
                  </ol>
                </div>
                <p className="limitations">
                  <b>Where this stops being true</b>
                  <TermText text={u.limitations} />
                </p>
                <details>
                  <summary>
                    Evidence &amp; scoring <span aria-hidden="true">+</span>
                  </summary>
                  <div className="evidence">
                    <p>
                      <b>Evidence coverage: {g.coverage}%</b> of weighted factors have verified evidence. Manufacturer claims are labelled as
                      claims and never shown as measurements.
                    </p>
                    <EvidenceTable group={g} />
                    <CalcPanel group={g} />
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
            <p className="eyebrow">Matcher-only reads</p>
            <h2 id="extra-title">Travel, AI and value.</h2>
            <p>These feed Find my phone. They use the same computed method and show their gaps.</p>
          </div>
          <div className="extra-groups">
            {(["travel", "ai", "value"] as const).map((id) => {
              const g = s.groups[id];
              return (
                <article key={id}>
                  <p className="detail-label">{g.name}</p>
                  <h3>
                    <ScoreNumber group={g} /> {g.score !== null ? <small style={{ fontSize: 13 }}>/10</small> : null}
                  </h3>
                  <p>{g.explanation}</p>
                  <Meter value={g.coverage} />
                  <details>
                    <summary>
                      Evidence &amp; scoring <span aria-hidden="true">+</span>
                    </summary>
                    <EvidenceTable group={g} />
                    <CalcPanel group={g} />
                  </details>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section section-shell" aria-labelledby="sw-title">
        <h2 id="sw-title" className="visually-hidden">
          Strengths and limitations
        </h2>
        <div className="sw-grid">
          <div>
            <p className="section-kicker">Strengths</p>
            <h3>Where it earns its place.</h3>
            <ul>
              {p.strengths.map((x) => (
                <li key={x}>
                  <TermText text={x} />
                </li>
              ))}
            </ul>
          </div>
          <div className="lim">
            <p className="section-kicker" style={{ color: "var(--warn)" }}>
              Limitations
            </p>
            <h3>Where it falls short.</h3>
            <ul>
              {p.weaknesses.map((x) => (
                <li key={x}>
                  <TermText text={x} />
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="section section-shell" aria-labelledby="verdict-title">
        <div className="split">
          <div>
            <p className="eyebrow">Basis verdict</p>
            <h2 id="verdict-title">The short answer.</h2>
          </div>
          <div className="verdict-grid">
            <article>
              <h3>Best for</h3>
              <ul>
                {p.verdict.bestFor.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </article>
            <article className="warn">
              <h3>Avoid if</h3>
              <ul>
                {p.verdict.avoidIf.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </article>
            <article>
              <h3>Reason to buy</h3>
              <p>{p.verdict.reasonToBuy}</p>
            </article>
            <article className="warn">
              <h3>Reason not to</h3>
              <p>{p.verdict.reasonNotTo}</p>
            </article>
            <article>
              <h3>Biggest overlooked advantage</h3>
              <p>{p.verdict.overlookedAdvantage}</p>
            </article>
            <article className="warn">
              <h3>Biggest overlooked weakness</h3>
              <p>{p.verdict.overlookedWeakness}</p>
            </article>
          </div>
        </div>
      </section>

      <section className="section section-shell" aria-labelledby="specs-title">
        <div className="split">
          <div className="split-intro">
            <p className="eyebrow">Full specifications</p>
            <h2 id="specs-title">The raw inputs.</h2>
            <p>Every row links to where it came from. {p.pricing.note}</p>
          </div>
          <div className="table-wrap" tabIndex={0} role="region" aria-label="Full specifications">
            <table className="spec-table">
              <thead>
                <tr>
                  <th scope="col">Specification</th>
                  <th scope="col">Value</th>
                  <th scope="col">Source</th>
                </tr>
              </thead>
              <tbody>
                {p.specs.map((row, i) => {
                  const src = p.sources.find((x) => x.id === row.sourceId);
                  const newGroup = i === 0 || p.specs[i - 1].group !== row.group;
                  return (
                    <SpecRows key={`${row.group}-${row.label}-${i}`} group={newGroup ? row.group : null}>
                      <tr>
                        <td>{row.label}</td>
                        <td>
                          <TermText text={row.value} />
                        </td>
                        <td>
                          {src?.url && src.status === "verified" ? (
                            <a href={src.url} target="_blank" rel="noopener noreferrer">
                              {src.publisher}
                            </a>
                          ) : src ? (
                            <span className="status-unavail">{src.publisher} (unavailable)</span>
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

      <section className="section section-shell" aria-labelledby="regions-title">
        <div className="section-heading" style={{ marginBottom: 28 }}>
          <p className="eyebrow">Regional notes</p>
          <h2 id="regions-title">What changes where you buy it.</h2>
          <p>SIM configuration, bands, charging and availability differ by market. Check the exact model before buying or travelling.</p>
        </div>
        <div className="region-grid">
          {(
            [
              ["us", "United States"],
              ["europe", "Europe"],
              ["middleEast", "Middle East"],
              ["asia", "Asia"],
            ] as const
          ).map(([k, label]) => {
            const r = p.regional[k];
            return (
              <article key={k}>
                <h3>{label}</h3>
                <dl>
                  <dt>SIM</dt>
                  <dd>{r.sim}</dd>
                  <dt>Bands</dt>
                  <dd>{r.bands}</dd>
                  <dt>Charging</dt>
                  <dd>{r.charging}</dd>
                  <dt>Availability</dt>
                  <dd>{r.availability}</dd>
                </dl>
              </article>
            );
          })}
        </div>
      </section>

      <section className="compare section-shell" aria-labelledby="cmp-title">
        <div>
          <p className="eyebrow">Comparison</p>
          <h2 id="cmp-title">Compare by what changes for you.</h2>
        </div>
        <div>
          {rivals.length ? (
            <>
              <p className="detail-label">Suggested comparisons</p>
              <ul className="pair-list">
                {rivals.map((other) => (
                  <li key={other.identity.slug}>
                    <a href={compareUrl(p, other)}>
                      {p.identity.model} vs {other.identity.model} →
                    </a>
                  </li>
                ))}
              </ul>
            </>
          ) : null}
          <p>
            <a className="text-link" href={`/compare/?a=${p.identity.slug}`}>
              Compare with any other phone <span>→</span>
            </a>
          </p>
          <p className="fine-print">
            All {p.sources.length} sources for this phone are listed on the <a className="text-link" href={`/sources/#${p.identity.slug}`}>sources page</a>.
          </p>
        </div>
      </section>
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
