import { BreadcrumbLd, JsonLd } from "../components/JsonLd.tsx";
import { Price } from "../components/Price.tsx";
import { BestForIndex } from "./BestForView.tsx";
import { CurrencyNote, TierLabel } from "../components/Usd.tsx";
import { MARGIN, withinMargin } from "../lib/compare.ts";
import { href, t, type Locale } from "../lib/i18n.ts";
import { groupName } from "../lib/labels.ts";
import { itemListLd } from "../lib/jsonld.ts";
import { localizePhone } from "../lib/localize.ts";
import { pageMeta } from "../lib/meta.ts";
import { formatDate, fullName, phones, PRICE_TIERS } from "../lib/phones.ts";
import { MARKETS, localValue, money, officialListing } from "../lib/prices.ts";
import { rich } from "../lib/rich.tsx";
import { scorePhone } from "../lib/scoring.ts";
import { CATEGORY_IDS } from "../lib/types.ts";

export const bestMeta = (locale: Locale) =>
  pageMeta(locale, "/best/");

export function BestView({ locale }: { locale: Locale }) {
  const sep = locale === "ar" ? "، " : ", ";
  const link = (slug: string, name: string) => <a href={href(locale, `/phones/${slug}/`)}>{name}</a>;
  // Every priced phone in a range shares a price class, so ranking them on the class scale is like for like.
  const ranges = PRICE_TIERS.filter((x) => x.id !== "varies").map((tier) => {
    const rows = phones.filter((p) => tier.test(p.pricing.launchPriceUSD)).map((p) => ({ p: localizePhone(p, locale), s: scorePhone(p, "class") }));
    const overall = rows.filter((r) => r.s.overall !== null).sort((a, b) => (b.s.overall as number) - (a.s.overall as number));
    const leaders = CATEGORY_IDS.map((id) => {
      const ranked = rows
        .filter((r) => r.s.groups[id].confident !== null)
        .sort((a, b) => (b.s.groups[id].confident as number) - (a.s.groups[id].confident as number));
      const top = ranked[0];
      const tied = top ? ranked.filter((r) => withinMargin(top.s.groups[id].confident as number, r.s.groups[id].confident as number)) : [];
      return { id, tied, score: top?.s.groups[id].confident ?? null, unranked: rows.length - ranked.length };
    });
    return { tier, rows, overall, leaders, unscored: rows.length - overall.length };
  });
  const unpriced = phones.filter((p) => p.pricing.launchPriceUSD === null);
  // Value at local prices: computed in lib/scoring.ts (localValueRanking) from fresh official-store prices.
  const local = (["EG", "SA"] as const).map((m) => ({ m, ...localValue(phones, m) }));

  return (
    <>
      <BreadcrumbLd locale={locale} trail={["/best/"]} />
      <JsonLd
        data={itemListLd(
          locale,
          t(locale, "The best phone at each price."),
          ranges.flatMap((r) => r.overall.slice(0, 3).map(({ p }) => ({ name: fullName(p), path: `/phones/${p.identity.slug}/` }))),
        )}
      />
      <section className="page-head section-shell">
        <p className="eyebrow">{t(locale, "Best by budget")}</p>
        <h1>{t(locale, "The best phone at each price.")}</h1>
        <p className="lede">
          {t(
            locale,
            "Computed, not curated. Within each price range, phones are ranked by their Basis scores, which rate each phone against others at a similar price. A pick only counts when it has at least 60% of the evidence in, and anything within {m} points is called a tie.",
            { m: String(MARGIN) },
          )}
        </p>
        <CurrencyNote />
      </section>

      <BestForIndex locale={locale} />

      {ranges.map(({ tier, rows, overall, leaders, unscored }) => (
        <section className="section section-shell" key={tier.id} aria-labelledby={`range-${tier.id}`}>
          <div className="split">
            <div>
              <h2 id={`range-${tier.id}`}>
                <TierLabel tier={{ label: tier.label, min: tier.min, max: tier.max }} />
              </h2>
              <p className="best-count">{t(locale, rows.length === 1 ? "{n} phone on Basis" : "{n} phones on Basis", { n: rows.length })}</p>
            </div>
            <div>
              {overall.length ? (
                <ol className="best-overall">
                  {overall.slice(0, 3).map(({ p, s }, i) => (
                    <li key={p.identity.slug}>
                      <span className="best-rank">{i + 1}</span>
                      {link(p.identity.slug, fullName(p))}
                      <span className="best-meta">
                        {(s.overall as number).toFixed(1)} {t(locale, "overall")} · <Price phone={p} withNote={false} inline />
                      </span>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="best-none">{t(locale, "No phone in this range has enough evidence for an overall score yet.")}</p>
              )}
              {unscored ? (
                <p className="best-none">
                  {t(
                    locale,
                    unscored === 1
                      ? "{n} more phone doesn't have enough evidence for an overall score yet."
                      : "{n} more phones don't have enough evidence for an overall score yet.",
                    { n: unscored },
                  )}
                </p>
              ) : null}
              <dl className="best-leaders">
                {leaders.map(({ id, tied, score }) => (
                  <div key={id}>
                    <dt>{t(locale, "Best for {area}", { area: locale === "en" ? groupName(locale, id).toLowerCase() : groupName(locale, id) })}</dt>
                    <dd>
                      {tied.length ? (
                        <>
                          {tied.slice(0, 3).map(({ p }, i) => (
                            <span key={p.identity.slug}>
                              {i ? (i === tied.slice(0, 3).length - 1 ? t(locale, " and ") : sep) : ""}
                              {link(p.identity.slug, fullName(p))}
                            </span>
                          ))}
                          {tied.length > 3 ? ` ${t(locale, "and {n} more", { n: tied.length - 3 })}` : ""}
                          <small>
                            {(score as number).toFixed(1)}/10{tied.length > 1 ? ` · ${t(locale, "too close to call")}` : ""}
                          </small>
                        </>
                      ) : (
                        <span className="best-none">{t(locale, "Not enough evidence yet")}</span>
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>
      ))}

      <section className="section section-shell" id="local-value" aria-labelledby="local-value-title">
        <div className="split">
          <div>
            <p className="eyebrow">{t(locale, "Value at local prices")}</p>
            <h2 id="local-value-title">{t(locale, "Most score for your pound or riyal.")}</h2>
            <p className="best-count">
              {t(
                locale,
                "Each phone's overall score per 10,000 EGP or 1,000 SAR of its current price on the brand's official store, using its cheapest configuration in stock. Only phones with a full overall score and a current official price are ranked.",
              )}
            </p>
          </div>
          <div className="local-value">
            {local.map(({ m, currency, unit, ranked, unscored }) => (
              <div key={m}>
                <h3>{t(locale, MARKETS[m].name)}</h3>
                {ranked.length ? (
                  <ol className="best-overall">
                    {ranked.map((r, i) => (
                      <li key={r.phone.identity.slug}>
                        <span className="best-rank">{i + 1}</span>
                        <span>
                          {link(r.phone.identity.slug, fullName(localizePhone(r.phone, locale)))}
                          <small className="local-value-why">
                            {t(locale, "{score} overall at {price}", { score: r.overall.toFixed(1), price: money(r.offer.price, currency, locale) })} ·{" "}
                            {r.offer.variant} ·{" "}
                            <a href={r.offer.url} target="_blank" rel="noopener noreferrer">
                              {t(locale, r.offer.store)}
                            </a>{" "}
                            · {t(locale, "checked {date}", { date: formatDate(r.offer.checked, locale) })}
                          </small>
                        </span>
                        <span className="best-meta">
                          <b className="local-value-points">{r.points.toFixed(2)}</b>
                          {t(locale, "points per {amount}", { amount: money(unit, currency, locale) })}
                        </span>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <p className="best-none">{t(locale, "No phone has both a full overall score and a current official price here yet.")}</p>
                )}
                {unscored.length ? (
                  <p className="best-none">
                    {t(locale, "Priced but not ranked, because the overall score is still pending: {list}.", {
                      list: unscored.map((u) => `${fullName(localizePhone(u.phone, locale))} (${money(u.offer.price, currency, locale)})`).join(sep),
                    })}
                  </p>
                ) : null}
              </div>
            ))}
            <p className="fine-print">
              {rich(
                locale,
                "Read this next to the score, not instead of it: a cheaper phone with a lower score can top this list, because the ratio is per pound or riyal. It only covers phones whose official brand store Basis reads (so far: {brands}), not shops or carriers; trade-in and bank offers aren't counted; and the two countries aren't comparable with each other. {how}",
                {
                  brands: [...new Set(phones.filter((p) => officialListing(p.identity.slug, "EG") || officialListing(p.identity.slug, "SA")).map((p) => p.identity.brand))].join(sep),
                  how: (
                    <a className="text-link" href={href(locale, "/methodology/#local-value")}>
                      {t(locale, "How this is calculated")}
                    </a>
                  ),
                },
              )}
            </p>
          </div>
        </div>
      </section>

      <section className="section section-shell">
        <p className="fine-print" style={{ maxWidth: 720 }}>
          {rich(
            locale,
            unpriced.length === 1
              ? "Price ranges follow US launch prices; “about” marks an official non-US launch price converted to dollars. In SAR or EGP, a phone shows its official local store price when Basis tracks one, otherwise its launch price converted and marked ≈. {n} phone has no official launch price Basis could verify ({list}), so it isn't placed in a price range here. To weigh phones across price ranges, use {find} or {compare}, which use the full-market scale."
              : "Price ranges follow US launch prices; “about” marks an official non-US launch price converted to dollars. In SAR or EGP, a phone shows its official local store price when Basis tracks one, otherwise its launch price converted and marked ≈. {n} phones have no official launch price Basis could verify ({list}), so they aren't placed in a price range here. To weigh phones across price ranges, use {find} or {compare}, which use the full-market scale.",
            {
              n: String(unpriced.length),
              list: unpriced.map(fullName).join(sep),
              find: (
                <a className="text-link" href={href(locale, "/find-my-phone/")}>
                  {t(locale, "Find my phone")}
                </a>
              ),
              compare: (
                <a className="text-link" href={href(locale, "/compare/")}>
                  {t(locale, "Compare")}
                </a>
              ),
            },
          )}
        </p>
      </section>
    </>
  );
}
