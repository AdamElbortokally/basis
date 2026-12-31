import { BreadcrumbLd, JsonLd } from "../components/JsonLd.tsx";
import { Price } from "../components/Price.tsx";
import { BestForIndex } from "./BestForView.tsx";
import { CurrencyNote, TierLabel } from "../components/Usd.tsx";
import { bestInClassSlugs } from "../lib/bestpick.ts";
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
  // Every number here is on the whole-market scale, the same one every other page shows.
  const ranges = PRICE_TIERS.filter((x) => x.id !== "varies").map((tier) => {
    const rows = phones.filter((p) => tier.test(p.pricing.launchPriceUSD)).map((p) => ({ p: localizePhone(p, locale), s: scorePhone(p) }));
    const overall = rows.filter((r) => r.s.overall !== null).sort((a, b) => (b.s.overall as number) - (a.s.overall as number));
    const leaders = CATEGORY_IDS.map((id) => {
      const ranked = rows
        .filter((r) => r.s.groups[id].solid !== null)
        .sort((a, b) => (b.s.groups[id].solid as number) - (a.s.groups[id].solid as number));
      const top = ranked[0];
      const tied = top ? ranked.filter((r) => withinMargin(top.s.groups[id].solid as number, r.s.groups[id].solid as number)) : [];
      return { id, tied, score: top?.s.groups[id].solid ?? null, unranked: rows.length - ranked.length };
    });
    return { tier, rows, overall, leaders, unscored: rows.length - overall.length };
  });
  const picks = bestInClassSlugs(phones);
  const unpriced = phones.filter((p) => p.pricing.launchPriceUSD === null);
  // Value at local prices: computed in lib/scoring.ts (localValueRanking) from fresh official-store prices.
  const local = (["EG", "SA"] as const).map((m) => ({ m, ...localValue(phones, m) }));

  return (
    <>
      <BreadcrumbLd locale={locale} trail={["/best/"]} />
      <JsonLd
        data={itemListLd(
          locale,
          t(locale, "The best phone at each price"),
          ranges.flatMap((r) => r.overall.slice(0, 3).map(({ p }) => ({ name: fullName(p), path: `/phones/${p.identity.slug}/` }))),
        )}
      />
      <section className="page-head page-head-tight section-shell">
        <p className="eyebrow">{t(locale, "Best by budget")}</p>
        <h1>{t(locale, "The best phone at each price")}</h1>
        <p className="lede">
          {t(
            locale,
            "Computed, not curated. Within each price range, phones are ranked by their whole-market Basis scores, the same numbers as on every phone page. A pick only counts when it has at least 60% of the evidence in, and anything within {m} points is called a tie.",
            { m: String(MARGIN) },
          )}
        </p>
        <CurrencyNote />
      </section>

      {/* BLOCK best-ladder: four price steps, each with its top three (overall) and the leader in every area */}
      <section className="section-shell ladder-wrap" aria-label={t(locale, "Price ladder")}>
        <ol className="ladder">
          {ranges.map(({ tier, rows, overall, leaders, unscored }, step) => {
            // Amber marks the one best pick of a step only when it clearly leads: a full overall score and a gap
            // beyond the tie margin (same rule as the area leaders below), and when it also ranks first among phones at
            // its price, as the badge on its own page needs (lib/bestpick.ts). Otherwise no phone is marked.
            const top = overall[0];
            const second = overall[1];
            const clear = top && (!second || !withinMargin(top.s.overall as number, second.s.overall as number));
            const pick = clear && picks.has(top.p.identity.slug);
            return (
              <li className="ladder-step" key={tier.id} style={{ ["--step" as string]: step }} aria-labelledby={`range-${tier.id}`}>
                <header>
                  <h2 id={`range-${tier.id}`}>
                    <TierLabel tier={{ label: tier.label, min: tier.min, max: tier.max }} />
                  </h2>
                  <p className="mono-label">{overall.length > 3
                      ? t(locale, "Top 3 of {n} phones on Basis", { n: rows.length })
                      : t(locale, rows.length === 1 ? "{n} phone on Basis" : "{n} phones on Basis", { n: rows.length })}</p>
                </header>
                {overall.length ? (
                  <ol className="ladder-top">
                    {overall.slice(0, 3).map(({ p, s }, i) => (
                      <li key={p.identity.slug} className={i === 0 && pick ? "pick" : ""}>
                        <span className="best-rank">{i + 1}</span>
                        <span className="ladder-name">
                          {link(p.identity.slug, fullName(p))}
                          <small>
                            <Price phone={p} withNote={false} inline />
                          </small>
                          {i === 0 && pick ? <em className="pick-badge">{t(locale, "Best pick")}</em> : null}
                          {i < 2 && second && !clear ? <em className="tie-badge">{t(locale, "too close to call")}</em> : null}
                        </span>
                        <span className="ladder-score">
                          <b>{(s.overall as number).toFixed(1)}</b>
                          <i className="ladder-bar" aria-hidden="true">
                            <u style={{ width: `${Math.max(0, Math.min(100, (s.overall as number) * 10))}%` }} />
                          </i>
                        </span>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <p className="best-none">{t(locale, "No phone in this range has enough evidence for an overall score yet.")}</p>
                )}
                <p className="mono-label ladder-sub">{t(locale, "Area leaders")}</p>
                <ul className="ladder-leaders">
                  {leaders.map(({ id, tied, score }) => (
                    <li key={id}>
                      <span className="mono-label">{groupName(locale, id)}</span>
                      {tied.length ? (
                        <span>
                          {link(tied[0].p.identity.slug, fullName(tied[0].p))}
                          {tied.length > 1 ? <small> {t(locale, "and {n} more", { n: tied.length - 1 })} · {t(locale, "too close to call")}</small> : null}{" "}
                          <b>{(score as number).toFixed(1)}</b>
                        </span>
                      ) : (
                        <span className="best-none">{t(locale, "Not enough evidence yet")}</span>
                      )}
                    </li>
                  ))}
                </ul>
                {unscored ? (
                  <p className="best-none ladder-muted">
                    {t(
                      locale,
                      unscored === 1
                        ? "{n} more phone doesn't have enough evidence for an overall score yet."
                        : "{n} more phones don't have enough evidence for an overall score yet.",
                      { n: unscored },
                    )}
                  </p>
                ) : null}
              </li>
            );
          })}
        </ol>
      </section>

      <BestForIndex locale={locale} />

      <section className="section section-shell" id="local-value" aria-labelledby="local-value-title">
        <div className="split">
          <div>
            <p className="eyebrow">{t(locale, "Value at local prices")}</p>
            <h2 id="local-value-title">{t(locale, "More phone than the price usually buys")}</h2>
            <p className="best-count">
              {t(
                locale,
                "Value at what you would actually pay: each phone's overall score against the overall score its price typically buys, at its current price on the brand's official store (cheapest configuration in stock, converted to dollars at the dated rate). 5 is fair. Only phones with a full overall score and a current official price are ranked.",
              )}
            </p>
          </div>
          <div className="local-value">
            {local.map(({ m, currency, ranked, unscored }) => (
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
                            {t(locale, "{score} overall at {price}, where that price usually buys {expected}", { score: r.overall.toFixed(1), price: money(r.offer.price, currency, locale), expected: r.expected.toFixed(1) })} ·{" "}
                            <bdi dir="ltr">{r.offer.variant}</bdi> ·{" "}
                            <a href={r.offer.url} target="_blank" rel="noopener noreferrer">
                              {t(locale, r.offer.store)}
                            </a>{" "}
                            · {t(locale, "checked {date}", { date: formatDate(r.offer.checked, locale) })}
                          </small>
                        </span>
                        <span className="best-meta">
                          <b className="local-value-points">{r.value.toFixed(1)}</b>
                          {t(locale, "value, out of 10")}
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
                "Read this next to the score, not instead of it: the price curve is fitted on US launch prices, and local shop prices are usually higher, so most phones read lower here than in their Value score. It only covers phones whose official brand store Basis reads (so far: {brands}), not shops or carriers; trade-in and bank offers aren't counted; and the two countries aren't comparable with each other. {how}",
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
              ? "Price ranges follow US launch prices; “about” marks an official non-US launch price converted to dollars (UK prices without their 20% tax, UAE prices without their 5%). In SAR or EGP, a phone shows its official local store price when Basis tracks one, otherwise its launch price converted and marked ≈. {n} phone has no official launch price Basis could verify ({list}), so it isn't placed in a price range here. To weigh phones across price ranges, use {find} or {compare}, which use the full-market scale."
              : "Price ranges follow US launch prices; “about” marks an official non-US launch price converted to dollars (UK prices without their 20% tax, UAE prices without their 5%). In SAR or EGP, a phone shows its official local store price when Basis tracks one, otherwise its launch price converted and marked ≈. {n} phones have no official launch price Basis could verify ({list}), so they aren't placed in a price range here. To weigh phones across price ranges, use {find} or {compare}, which use the full-market scale.",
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
