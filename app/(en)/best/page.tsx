import type { Metadata } from "next";
import { fullName, phones, PRICE_TIERS } from "../../lib/phones.ts";
import { MARGIN, withinMargin } from "../../lib/compare.ts";
import { GROUPS } from "../../lib/rubrics.ts";
import { scorePhone } from "../../lib/scoring.ts";
import { OG_IMAGES } from "../../lib/site.ts";
import { Price } from "../../components/Price.tsx";
import { CurrencyNote, TierLabel } from "../../components/Usd.tsx";
import { CATEGORY_IDS } from "../../lib/types.ts";

export const metadata: Metadata = {
  title: "Best phones by budget — computed, not curated",
  description:
    "The best-scoring phones on Basis in each price range, overall and for photos, video, gaming, work and battery. Every pick is computed from sourced evidence.",
  alternates: { canonical: "/best/" },
  openGraph: { title: "Best by budget | Basis", description: "The best-scoring phones on Basis in each price range.", url: "/best/", images: OG_IMAGES },
};

export default function BestPage() {
  // Every priced phone in a range shares a price class, so ranking them on the class scale is like for like.
  const ranges = PRICE_TIERS.filter((t) => t.id !== "varies").map((t) => {
    const rows = phones.filter((p) => t.test(p.pricing.launchPriceUSD)).map((p) => ({ p, s: scorePhone(p, "class") }));
    const overall = rows.filter((r) => r.s.overall !== null).sort((a, b) => (b.s.overall as number) - (a.s.overall as number));
    const leaders = CATEGORY_IDS.map((id) => {
      const ranked = rows
        .filter((r) => r.s.groups[id].confident !== null)
        .sort((a, b) => (b.s.groups[id].confident as number) - (a.s.groups[id].confident as number));
      const top = ranked[0];
      const tied = top ? ranked.filter((r) => withinMargin(top.s.groups[id].confident as number, r.s.groups[id].confident as number)) : [];
      return { id, tied, score: top?.s.groups[id].confident ?? null, unranked: rows.length - ranked.length };
    });
    return { tier: t, rows, overall, leaders, unscored: rows.length - overall.length };
  });
  const unpriced = phones.filter((p) => p.pricing.launchPriceUSD === null);

  return (
    <>
      <section className="page-head section-shell">
        <p className="eyebrow">Best by budget</p>
        <h1>The best phone at each price.</h1>
        <p className="lede">
          Computed, not curated. Within each price range, phones are ranked by their Basis scores, which rate each phone against others at a
          similar price. A pick only counts when it has at least 60% of the evidence in, and anything within {MARGIN} points is called a tie.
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
              <p className="best-count">
                {rows.length} phone{rows.length === 1 ? "" : "s"} on Basis
              </p>
            </div>
            <div>
              {overall.length ? (
                <ol className="best-overall">
                  {overall.slice(0, 3).map(({ p, s }, i) => (
                    <li key={p.identity.slug}>
                      <span className="best-rank">{i + 1}</span>
                      <a href={`/phones/${p.identity.slug}/`}>{fullName(p)}</a>
                      <span className="best-meta">
                        {(s.overall as number).toFixed(1)} overall · <Price phone={p} withNote={false} inline />
                      </span>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="best-none">No phone in this range has enough evidence for an overall score yet.</p>
              )}
              {unscored ? (
                <p className="best-none">
                  {unscored} more {unscored === 1 ? "phone doesn't" : "phones don't"} have enough evidence for an overall score yet.
                </p>
              ) : null}
              <dl className="best-leaders">
                {leaders.map(({ id, tied, score }) => (
                  <div key={id}>
                    <dt>Best for {GROUPS[id].name.toLowerCase()}</dt>
                    <dd>
                      {tied.length ? (
                        <>
                          {tied.slice(0, 3).map(({ p }, i) => (
                            <span key={p.identity.slug}>
                              {i ? (i === tied.slice(0, 3).length - 1 ? " and " : ", ") : ""}
                              <a href={`/phones/${p.identity.slug}/`}>{fullName(p)}</a>
                            </span>
                          ))}
                          {tied.length > 3 ? ` and ${tied.length - 3} more` : ""}
                          <small>
                            {(score as number).toFixed(1)}/10{tied.length > 1 ? " · too close to call" : ""}
                          </small>
                        </>
                      ) : (
                        <span className="best-none">Not enough evidence yet</span>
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
          Price ranges follow US launch prices; &ldquo;about&rdquo; marks an official non-US launch price converted to dollars. In SAR or
          EGP, a phone shows its official local store price when Basis tracks one, otherwise its launch price converted and marked &asymp;. {unpriced.length} phone{unpriced.length === 1 ? " has" : "s have"} no official launch price Basis could verify (
          {unpriced.map(fullName).join(", ")}), so {unpriced.length === 1 ? "it isn't" : "they aren't"} placed in a price range here. To weigh
          phones across price ranges, use <a className="text-link" href="/find-my-phone/">Find my phone</a> or{" "}
          <a className="text-link" href="/compare/">Compare</a>, which use the full-market scale.
        </p>
      </section>
    </>
  );
}
