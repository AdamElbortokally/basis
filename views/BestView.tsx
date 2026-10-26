import { Price } from "../components/Price.tsx";
import { CurrencyNote, TierLabel } from "../components/Usd.tsx";
import { MARGIN, withinMargin } from "../lib/compare.ts";
import { href, t, type Locale } from "../lib/i18n.ts";
import { groupName } from "../lib/labels.ts";
import { localizePhone } from "../lib/localize.ts";
import { pageMeta } from "../lib/meta.ts";
import { fullName, phones, PRICE_TIERS } from "../lib/phones.ts";
import { rich } from "../lib/rich.tsx";
import { scorePhone } from "../lib/scoring.ts";
import { CATEGORY_IDS } from "../lib/types.ts";

export const bestMeta = (locale: Locale) =>
  pageMeta(locale, "/best/", {
    title: "Best phones by budget — computed, not curated",
    description:
      "The best-scoring phones on Basis in each price range, overall and for photos, video, gaming, work and battery. Every pick is computed from sourced evidence.",
    ogTitle: "Best by budget | Basis",
    ogDescription: "The best-scoring phones on Basis in each price range.",
  });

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

  return (
    <>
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
