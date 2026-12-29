import { figureIn } from "../lib/bidi.ts";
import { notFound } from "next/navigation";
import { Badge } from "../components/Evidence.tsx";
import { Price } from "../components/Price.tsx";
import { MARGIN, withinMargin } from "../lib/compare.ts";
import {
  BEST_AREAS,
  BEST_PAGES,
  LIST_LENGTH,
  learnFor,
  pageFor,
  tierPagesOf,
  type BestPage,
  type RankedRow,
} from "../lib/best-for.ts";
import { bestForTitle, tierPhrase } from "../lib/best-for-meta.ts";
import { explainerBySlug } from "../data/explainers.ts";
import { arrow, href, msg, t, type Locale } from "../lib/i18n.ts";
import { basisNote, factorMeaning, factorName, groupName, rubricNote } from "../lib/labels.ts";
import { xt } from "../lib/learn.ts";
import { localizePhone } from "../lib/localize.ts";
import { compareUrl, featuredPairs, formatDate, fullName, pairSlug } from "../lib/phones.ts";
import { MARKETS, localPrices, money, rateFor, tierLabel, type Market } from "../lib/prices.ts";
import { rich } from "../lib/rich.tsx";
import { GROUPS } from "../lib/rubrics.ts";
import { MIN_COVERAGE, RANK_FULL_TRUST } from "../lib/scoring.ts";
import { SITE } from "../lib/site.ts";

export const bestForAreaParams = () => BEST_AREAS.map((a) => ({ area: a.slug }));
export const bestForTierParams = () => BEST_PAGES.filter((p) => p.tier).map((p) => ({ area: p.area.slug, tier: p.tier!.id }));

const MARKET_LIST = ["EG", "SA"] as const satisfies readonly Market[];

function Figures({ row, page, locale }: { row: RankedRow; page: BestPage; locale: Locale }) {
  const local = localizePhone(row.phone, locale);
  return (
    <dl className="bf-figures">
      {page.area.shows.map((key) => {
        const f = row.group.factors.find((x) => x.key === key);
        const entry = local.factors[key];
        return (
          <div key={key}>
            <dt>{factorName(locale, key)}</dt>
            <dd>
              {f?.counted && entry ? (
                <>
                  <bdi>{entry.value}</bdi> <Badge type={entry.evidence} locale={locale} />
                </>
              ) : (
                <Badge type="Data pending" locale={locale} />
              )}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}

function Entry({ row, i, prev, page, locale }: { row: RankedRow; i: number; prev: RankedRow | null; page: BestPage; locale: Locale }) {
  const T = (en: string, vars?: Record<string, string | number>) => t(locale, en, vars);
  const sep = locale === "ar" ? "، " : ", ";
  const local = localizePhone(row.phone, locale);
  const slug = row.phone.identity.slug;
  const counted = row.group.factors.filter((f) => f.counted);
  const weakest = [...counted].sort((a, b) => (a.rating as number) - (b.rating as number) || b.weight - a.weight)[0];
  const weakEntry = weakest ? local.factors[weakest.key] : undefined;
  const pending = row.group.factors.filter((f) => !f.counted);
  const tie = prev && withinMargin(prev.score, row.score);
  const limitation = page.area.group in local.useCases ? local.useCases[page.area.group as keyof typeof local.useCases]?.limitations : null;
  return (
    <li className="bf-item">
      <span className="best-rank">{i + 1}</span>
      <div className="bf-body">
        <h3>
          <a href={href(locale, `/phones/${slug}/`)}>
            <bdi>{fullName(local)}</bdi>
          </a>
        </h3>
        <p className="bf-sub">
          <Price phone={local} withNote={false} inline />
          {tie ? ` · ${T("within {m} points of the phone above: too close to call", { m: String(MARGIN) })}` : ""}
          {basisNote(locale, row.group) ? ` · ${basisNote(locale, row.group)}` : ""}
        </p>
        <Figures row={row} page={page} locale={locale} />
        {weakest && weakEntry && (weakest.rating as number) < 8 ? (
          <p className="bf-note">
            <b>{T("Weakest point here")}</b> {factorName(locale, weakest.key)}: <bdi>{weakEntry.value}</bdi> ({(weakest.rating as number).toFixed(1)}/10)
          </p>
        ) : null}
        {limitation ? (
          <p className="bf-note">
            <b>{T("Trade-off")}</b> {limitation}
          </p>
        ) : null}
        {row.adjusted.toFixed(1) !== row.score.toFixed(1) ? (
          <p className="bf-note">
            <b>{T("Ranked as {n}", { n: row.adjusted.toFixed(1) })}</b> {T("The score is {s}, but only {c}% of its evidence is in.", { s: row.score.toFixed(1), c: String(row.group.coverage) })}
          </p>
        ) : null}
        {pending.length ? (
          <p className="bf-note">
            <b>{T("Still pending")}</b> {pending.map((f) => factorName(locale, f.key)).join(sep)}
          </p>
        ) : null}
        <p className="bf-links">
          <a className="text-link" href={href(locale, `/phones/${slug}/`)}>
            {T("Full analysis")} <span>{arrow(locale)}</span>
          </a>
        </p>
      </div>
      <div className="bf-score">
        <strong>{row.score.toFixed(1)}</strong>
        <small>{T("/10 · computed")}</small>
      </div>
    </li>
  );
}

export function BestForView({ locale, areaSlug, tierId }: { locale: Locale; areaSlug: string; tierId: string | null }) {
  const page = pageFor(areaSlug, tierId);
  if (!page) notFound();
  const { area, tier, ranking } = page;
  const T = (en: string, vars?: Record<string, string | number>) => t(locale, en, vars);
  const sep = locale === "ar" ? "، " : ", ";
  const a = arrow(locale);
  const groupLabel = locale === "en" ? groupName(locale, area.group).toLowerCase() : groupName(locale, area.group);
  const list = ranking.ranked.slice(0, LIST_LENGTH);
  const shownSlugs = new Set(list.map((r) => r.phone.identity.slug));
  const title = bestForTitle(locale, page);
  const group = GROUPS[area.group];
  const byWeight = [...group.factors].sort((x, y) => y.weight - x.weight);
  const learn = learnFor(area).map((s) => explainerBySlug[s]);
  const otherAreas = BEST_AREAS.filter((o) => o.slug !== area.slug);
  const siblings = tierPagesOf(area.slug).filter((p) => p !== page);
  const fx = rateFor("EGP") && rateFor("SAR");

  // Official-store prices for the listed phones: from data/prices.ts only, never converted.
  const official = list.flatMap((r) => {
    const cells = MARKET_LIST.map((m) => ({ m, price: localPrices(r.phone.identity.slug, m).find((x) => x.inStock) ?? null }));
    return cells.some((c) => c.price) ? [{ row: r, cells }] : [];
  });

  // Head-to-head pages between phones on this list, then the top two (their page if it exists, else the picker).
  const pairs = featuredPairs().filter(([x, y]) => shownSlugs.has(x.identity.slug) && shownSlugs.has(y.identity.slug));
  const topTwo = list.length >= 2 ? [list[0].phone, list[1].phone] : null;
  const localUrl = (u: string) => (u.startsWith("/compare/") ? `${href(locale, "/compare/")}${u.slice("/compare/".length)}` : href(locale, u));

  const latest = list.map((r) => r.phone.analysisUpdated).sort().at(-1);
  const base = `${SITE.url}${href(locale, page.path)}`;
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: T("Home"), item: `${SITE.url}${href(locale, "/")}` },
        { "@type": "ListItem", position: 2, name: T("Best by budget"), item: `${SITE.url}${href(locale, "/best/")}` },
        ...(tier
          ? [
              { "@type": "ListItem", position: 3, name: T(area.title), item: `${SITE.url}${href(locale, `/best/${area.slug}/`)}` },
              { "@type": "ListItem", position: 4, name: tierPhrase(locale, tier), item: base },
            ]
          : [{ "@type": "ListItem", position: 3, name: T(area.title), item: base }]),
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: title,
      inLanguage: locale,
      url: base,
      numberOfItems: list.length,
      itemListOrder: "https://schema.org/ItemListOrderDescending",
      itemListElement: list.map((r, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: fullName(r.phone),
        url: `${SITE.url}${href(locale, `/phones/${r.phone.identity.slug}/`)}`,
      })),
    },
  ];

  return (
    <>
      {jsonLd.map((j, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(j) }} />
      ))}
      <section className="page-head section-shell">
        <p className="eyebrow">
          <a href={href(locale, "/best/")}>{T("Best by budget")}</a>
          {tier ? (
            <>
              {" · "}
              <a href={href(locale, `/best/${area.slug}/`)}>{T(area.title)}</a>
            </>
          ) : null}
        </p>
        <h1 className="bf-title">{title}</h1>
        <p className="lede">
          {rich(
            locale,
            "Ranked by each phone's Basis {area} score: a weighted average of {factors}, computed from sourced evidence on the full-market scale, never typed by hand. Only phones with at least {min}% of that evidence are ranked, and scores within {m} points are called a tie. A score with less than {full}% of its evidence in, or resting on fewer than 3 evidenced factors, is ranked as if pulled towards the typical phone, and the phone says so. One resting on fewer than 3 cannot take first place. {how}",
            {
              area: groupLabel,
              factors: group.factors.map((f) => factorName(locale, f.key)).join(sep),
              min: String(MIN_COVERAGE),
              full: String(RANK_FULL_TRUST),
              m: String(MARGIN),
              how: (
                <a className="text-link" href={href(locale, "/methodology/")}>
                  {T("How scores are calculated")}
                </a>
              ),
            },
          )}
        </p>
        <p className="best-count">
          {tier
            ? T("{n} of the {total} phones with a US launch price in this range have enough evidence to be ranked.", { n: ranking.ranked.length, total: ranking.total })
            : T("{n} of the {total} phones on Basis have enough evidence in this area to be ranked.", { n: ranking.ranked.length, total: ranking.total })}
          {latest ? ` ${T("Data last reviewed {date}.", { date: formatDate(latest, locale) })}` : ""}
        </p>
        {tier && fx ? (
          <p className="fine-print" style={{ maxWidth: 760 }}>
            {T(
              "Price ranges follow US launch prices. For a rough idea only, at the {asOf} exchange rate this range is {egp}, or {sar}. That is a currency conversion, not a local price: shop prices in Egypt and Saudi Arabia differ, so use the official store prices below where Basis has them.",
              {
                asOf: figureIn(locale, rateFor("EGP")!.asOf),
                egp: tierLabel(tier, "EGP", locale),
                sar: tierLabel(tier, "SAR", locale),
              },
            )}
          </p>
        ) : null}
      </section>

      <section className="section section-shell" aria-labelledby="bf-ranking">
        <h2 id="bf-ranking" className="learn-h2" style={{ marginBottom: 8 }}>
          {T("The ranking")}
        </h2>
        <p className="best-count" style={{ marginBottom: 18 }}>
          {ranking.ranked.length > list.length
            ? T("The top {shown} of {n} ranked phones. The figures are each phone's own, with the kind of evidence behind them.", { shown: list.length, n: ranking.ranked.length })
            : T("All {n} ranked phones. The figures are each phone's own, with the kind of evidence behind them.", { n: ranking.ranked.length })}
        </p>
        <ol className="bf-list">
          {list.map((row, i) => (
            <Entry key={row.phone.identity.slug} row={row} i={i} prev={i ? list[i - 1] : null} page={page} locale={locale} />
          ))}
        </ol>
      </section>

      {official.length ? (
        <section className="section section-shell" aria-labelledby="bf-local">
          <h2 id="bf-local" className="learn-h2" style={{ marginBottom: 8 }}>
            {T("Official store prices in Egypt and Saudi Arabia")}
          </h2>
          <p className="best-count" style={{ maxWidth: 760, marginBottom: 18 }}>
            {T(
              "Prices Basis read from the phone maker's own store, in local currency, with the date they were checked, for the phones above whose official store Basis tracks. They are never converted from dollars. A missing price means Basis does not track that store, not that the phone is not sold; shops, carriers and offers can differ.",
            )}
          </p>
          <ul className="bf-local">
            {official.map(({ row, cells }) => (
              <li key={row.phone.identity.slug}>
                <a href={href(locale, `/phones/${row.phone.identity.slug}/`)}>
                  <bdi>{fullName(localizePhone(row.phone, locale))}</bdi>
                </a>
                <span>
                  {cells.map(({ m, price }) =>
                    price ? (
                      <small key={m}>
                        <b>{T(MARKETS[m].name)}</b> {money(price.price, price.currency, locale)} · <bdi dir="ltr">{price.variant}</bdi> ·{" "}
                        <a href={price.url} target="_blank" rel="noopener noreferrer">
                          {T(price.store)}
                        </a>{" "}
                        · {T("checked {date}", { date: formatDate(price.checked, locale) })}
                      </small>
                    ) : null,
                  )}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {ranking.unranked.length || ranking.noPrice ? (
        <section className="section section-shell" aria-labelledby="bf-pending">
          <h2 id="bf-pending" className="learn-h2" style={{ marginBottom: 8 }}>
            {T("Not ranked yet")}
          </h2>
          {ranking.unranked.length ? (
            <>
              <p className="best-count" style={{ maxWidth: 760 }}>
                {T("These phones do not have enough verified evidence for this area, so Basis does not rank them. Nothing is implied about how they would score.")}
              </p>
              <ul className="bf-unranked">
                {ranking.unranked.map(({ phone, group: g }) => (
                  <li key={phone.identity.slug}>
                    <a href={href(locale, `/phones/${phone.identity.slug}/`)}>
                      <bdi>{fullName(phone)}</bdi>
                    </a>{" "}
                    <span>
                      {g.score === null
                        ? T("no verified evidence yet")
                        : T("provisional: {c}% of the evidence is in, below the {min}% needed", { c: g.coverage, min: MIN_COVERAGE })}
                      {" · "}
                      {T("pending: {list}", { list: g.factors.filter((f) => !f.counted).map((f) => factorName(locale, f.key)).join(sep) })}
                    </span>
                  </li>
                ))}
              </ul>
            </>
          ) : null}
          {tier && ranking.noPrice ? (
            <p className="fine-print" style={{ maxWidth: 760 }}>
              {T("{n} phones have no US launch price Basis could verify, so no price range holds them. See the all-prices ranking for them.", { n: ranking.noPrice })}{" "}
              <a className="text-link" href={href(locale, `/best/${area.slug}/`)}>
                {T(area.title)}
              </a>
            </p>
          ) : null}
        </section>
      ) : null}

      <section className="section section-shell" aria-labelledby="bf-choose">
        <h2 id="bf-choose" className="learn-h2" style={{ marginBottom: 8 }}>
          {T("How to choose")}
        </h2>
        <p className="best-count" style={{ maxWidth: 760, marginBottom: 14 }}>
          {T("The score weighs these factors, heaviest first. Look at the one that matches how you use your phone, not only the total.")}
        </p>
        {byWeight.map((f) => (
          <div className="learn-rubric" key={f.key}>
            <h3>{factorName(locale, f.key)}</h3>
            <p>{factorMeaning(locale, f.key)}</p>
            <p>
              <b>{T("Rubric")}</b> {rubricNote(locale, f.key)}
            </p>
            <p className="learn-weights">
              <span>{T("{w}% of the {group} score", { w: f.weight, group: groupName(locale, area.group) })}</span>
            </p>
          </div>
        ))}
        {learn.length ? (
          <p className="fine-print" style={{ maxWidth: 760 }}>
            {T("Read more:")}{" "}
            {learn.map((e, i) => (
              <span key={e.slug}>
                {i ? sep : ""}
                <a className="text-link" href={href(locale, `/learn/${e.slug}/`)}>
                  {xt(locale, e.title)}
                </a>
              </span>
            ))}
          </p>
        ) : null}
      </section>

      {topTwo || pairs.length ? (
        <section className="section section-shell" aria-labelledby="bf-compare">
          <h2 id="bf-compare" className="learn-h2" style={{ marginBottom: 14 }}>
            {T("Compare the leaders")}
          </h2>
          <ul className="pair-list">
            {topTwo ? (
              <li>
                <a href={localUrl(compareUrl(topTwo[0], topTwo[1]))}>
                  {T("{a} vs {b}", { a: topTwo[0].identity.model, b: topTwo[1].identity.model })} {a}
                </a>
              </li>
            ) : null}
            {pairs
              .filter(([x, y]) => !topTwo || pairSlug(x, y) !== pairSlug(topTwo[0], topTwo[1]))
              .map(([x, y]) => (
                <li key={pairSlug(x, y)}>
                  <a href={href(locale, `/vs/${pairSlug(x, y)}/`)}>
                    {T("{a} vs {b}", { a: x.identity.model, b: y.identity.model })} {a}
                  </a>
                </li>
              ))}
          </ul>
          <p className="fine-print">
            {rich(locale, "Any other two phones: {compare}. Looking across all use cases and prices: {find}.", {
              compare: (
                <a className="text-link" href={href(locale, "/compare/")}>
                  {T("Compare")}
                </a>
              ),
              find: (
                <a className="text-link" href={href(locale, "/find-my-phone/")}>
                  {T("Find my phone")}
                </a>
              ),
            })}
          </p>
        </section>
      ) : null}

      <section className="section section-shell" aria-labelledby="bf-more" style={{ paddingBottom: 80 }}>
        <h2 id="bf-more" className="learn-h2" style={{ marginBottom: 14 }}>
          {T("More rankings")}
        </h2>
        <div className="learn-related">
          {siblings.length || tier ? (
            <div>
              <p className="detail-label">{T(area.title)}</p>
              <ul className="chips learn-chips">
                {tier ? (
                  <li>
                    <a className="chip" href={href(locale, `/best/${area.slug}/`)}>
                      {T("All prices")}
                    </a>
                  </li>
                ) : null}
                {siblings.map((p) => (
                  <li key={p.path}>
                    <a className="chip" href={href(locale, p.path)}>
                      {tierPhrase(locale, p.tier!)}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          <div>
            <p className="detail-label">{T("Other use cases")}</p>
            <ul className="chips learn-chips">
              {otherAreas.map((o) => {
                const target = tier ? pageFor(o.slug, tier.id) : null;
                return (
                  <li key={o.slug}>
                    <a className="chip" href={href(locale, target ? target.path : `/best/${o.slug}/`)}>
                      {T(o.title)}
                    </a>
                  </li>
                );
              })}
              <li>
                <a className="chip" href={href(locale, "/best/")}>
                  {T("Best by budget")}
                </a>
              </li>
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}

/** The use-case pages as a block for /best/: each area with the price ranges that have a page. */
export function BestForIndex({ locale }: { locale: Locale }) {
  const T = (en: string, vars?: Record<string, string | number>) => t(locale, en, vars);
  return (
    <section className="section section-shell" aria-labelledby="bf-index">
      <div className="split">
        <div>
          <p className="eyebrow">{T("Best by use")}</p>
          <h2 id="bf-index">{T("The best phone for what you do")}</h2>
          <p className="best-count">
            {T("Rankings for one thing at a time, computed from the evidence behind it. Each page also has price-range versions.")}
          </p>
        </div>
        <ul className="bf-index">
          {BEST_AREAS.map((area) => (
            <li key={area.slug}>
              <a className="bf-index-main" href={href(locale, `/best/${area.slug}/`)}>
                {T(area.title)}
              </a>
              <span className="chips">
                {tierPagesOf(area.slug).map((p) => (
                  <a className="chip" key={p.path} href={href(locale, p.path)}>
                    {tierPhrase(locale, p.tier!)}
                  </a>
                ))}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
