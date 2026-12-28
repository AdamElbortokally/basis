"use client";

import { useMemo } from "react";
import { answerText, fullName, gapAreas, partialAreas, reasonsFor } from "../lib/explain.ts";
import { href, t, type Locale } from "../lib/i18n.ts";
import { groupName } from "../lib/labels.ts";
import { useLocale } from "../lib/locale.tsx";
import { matchPhones } from "../lib/matcher.ts";
import { MARKETS } from "../lib/prices.ts";
import { Price } from "./Price.tsx";
import type { MatchFilters, Selection } from "../lib/matcher.ts";
import type { PhoneData, PriorityId } from "../lib/types.ts";

const usd = (n: number) => `$${n.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
const list = (locale: Locale, xs: string[]) => xs.join(locale === "ar" ? "، " : ", ");

/** Active filters as removable chips, so it's always clear why a phone isn't listed. */
function FilterChips({ filters, onChange }: { filters: MatchFilters; onChange: (f: MatchFilters) => void }) {
  const locale = useLocale();
  const chips: { label: string; drop: () => MatchFilters }[] = [];
  if (filters.maxPriceUSD)
    chips.push({
      label: filters.budgetLocal
        ? t(locale, "up to {amount} {currency}", { amount: filters.budgetLocal.amount, currency: filters.budgetLocal.currency })
        : t(locale, "up to {amount}", { amount: usd(filters.maxPriceUSD) }),
      drop: () => ({ ...filters, maxPriceUSD: undefined, budgetLocal: undefined }),
    });
  if (filters.cheapest) chips.push({ label: t(locale, "cheapest decent"), drop: () => ({ ...filters, cheapest: undefined }) });
  if (filters.cheap) chips.push({ label: t(locale, "cheapest third"), drop: () => ({ ...filters, cheap: undefined }) });
  if (filters.maxDisplayIn) chips.push({ label: t(locale, "screen ≤ {n}″", { n: String(filters.maxDisplayIn) }), drop: () => ({ ...filters, maxDisplayIn: undefined }) });
  if (filters.minDisplayIn) chips.push({ label: t(locale, "screen ≥ {n}″", { n: String(filters.minDisplayIn) }), drop: () => ({ ...filters, minDisplayIn: undefined }) });
  if (filters.waterproof) chips.push({ label: t(locale, "IP67 or better"), drop: () => ({ ...filters, waterproof: undefined }) });
  if (filters.maxWeightG) chips.push({ label: t(locale, "≤ {n} g", { n: filters.maxWeightG }), drop: () => ({ ...filters, maxWeightG: undefined }) });
  if (filters.officialIn)
    chips.push({
      label: t(locale, "official listing in {country}", { country: t(locale, MARKETS[filters.officialIn].name) }),
      drop: () => ({ ...filters, officialIn: undefined }),
    });
  if (filters.officialSaleIn)
    chips.push({
      label: t(locale, "officially sold in {country} (confirmed)", { country: t(locale, MARKETS[filters.officialSaleIn].name) }),
      drop: () => ({ ...filters, officialSaleIn: undefined }),
    });
  if (filters.brands?.length) chips.push({ label: t(locale, "only {brands}", { brands: list(locale, filters.brands) }), drop: () => ({ ...filters, brands: undefined }) });
  if (filters.excludeBrands?.length)
    chips.push({ label: t(locale, "not {brands}", { brands: list(locale, filters.excludeBrands) }), drop: () => ({ ...filters, excludeBrands: undefined }) });
  if (!chips.length) return null;
  return (
    <p className="filter-chips">
      <span>{t(locale, "Limited to:")}</span>
      {chips.map((c) => (
        <button
          key={c.label}
          type="button"
          className="chip static"
          onClick={() => onChange(c.drop())}
          aria-label={t(locale, "Remove filter {label}", { label: c.label })}
        >
          {c.label} <span aria-hidden="true">×</span>
        </button>
      ))}
    </p>
  );
}

/**
 * The one answer on Find my phone. It is computed from the current priorities and filters,
 * whether they came from the text box or the sliders, so it always reflects both.
 */
export function AnswerCard({
  phones,
  selection,
  filters,
  triggers,
  onFiltersChange,
}: {
  phones: PhoneData[];
  selection: Selection;
  filters: MatchFilters;
  triggers: Partial<Record<PriorityId, string>>;
  onFiltersChange: (f: MatchFilters) => void;
}) {
  const locale = useLocale();
  const chosen = (Object.entries(selection) as [PriorityId, number][]).filter(([, w]) => w > 0);
  const result = useMemo(() => matchPhones(phones, selection, filters, locale), [phones, selection, filters, locale]);
  const hasFilters = !!(filters.maxPriceUSD || filters.cheap || filters.cheapest || filters.maxDisplayIn || filters.minDisplayIn || filters.maxWeightG || filters.waterproof || filters.brands?.length || filters.excludeBrands?.length || filters.officialIn || filters.officialSaleIn);
  const phoneHref = (p: PhoneData) => href(locale, `/phones/${p.identity.slug}/`);
  const q = (s: string) => (locale === "ar" ? `«${s}»` : `“${s}”`);

  if (!chosen.length)
    return (
      <div className="need-answer" aria-live="polite">
        <article className="need-best">
          <p className="result-label">{t(locale, "Your fit")}</p>
          <h3>{t(locale, "Tell Basis what matters to you")}</h3>
          <p>{t(locale, "Describe it above, or open “Adjust priorities yourself”. The answer updates as you go.")}</p>
        </article>
      </div>
    );

  if (result.noEvidence)
    return (
      <div className="need-answer" aria-live="polite">
        <article className="need-best">
          <FilterChips filters={filters} onChange={onFiltersChange} />
          <p className="result-label">{t(locale, "Not measured yet")}</p>
          <h3>{t(locale, "Basis can't rank phones for {areas} yet", { areas: list(locale, result.unscored.map((id) => groupName(locale, id))) })}</h3>
          <p>
            {t(
              locale,
              "No phone has scored evidence for it, so any list would be arbitrary. Basis shows nothing rather than every phone at 0%. Pick another priority, such as photography, video, gaming, battery, work or travel, and the ranking will appear.",
            )}
          </p>
        </article>
      </div>
    );

  // The best match is never decided by a provisional score (lib/matcher.ts top); phones held back are the next ones shown.
  const best = result.top ?? undefined;
  const runners = result.ranked.filter((r) => r !== best).slice(0, 2);
  const lowFit = !!best && best.fit < 65;
  const text = answerText(result, selection, filters, triggers, locale, phones);
  // Only a phone the budget left out is a stretch: judged by membership, not by comparing dollar prices, because a
  // budget in pounds or riyals may have been checked against a store price rather than the US launch price.
  const inBudget = new Set(result.ranked.map((r) => r.phone.identity.slug));
  const stretch =
    best && lowFit && filters.maxPriceUSD
      ? matchPhones(
          phones,
          selection,
          {
            ...filters,
            maxPriceUSD: Math.round(filters.maxPriceUSD * 1.6),
            budgetLocal: filters.budgetLocal && { ...filters.budgetLocal, amount: Math.round(filters.budgetLocal.amount * 1.6) },
          },
          locale,
        ).ranked.find((r) => r.fit >= best.fit + 15 && !inBudget.has(r.phone.identity.slug))
      : undefined;
  const closest =
    !best && filters.maxPriceUSD
      ? matchPhones(phones, selection, { ...filters, maxPriceUSD: undefined, budgetLocal: undefined }, locale)
          .ranked.filter((r) => r.price !== null)
          .sort((a, b) => (a.price as { usd: number }).usd - (b.price as { usd: number }).usd)
          .slice(0, 2)
      : [];
  return (
    <div className="need-answer" aria-live="polite">
      {best && text ? (
        <article className="need-best">
          <FilterChips filters={filters} onChange={onFiltersChange} />
          <p className="result-label">{text.label}</p>
          <h3>
            <a href={phoneHref(best.phone)}>{fullName(best.phone)}</a>
            <span className="fit">{t(locale, "{fit}% fit", { fit: best.fit })}</span>
          </h3>
          <p className="need-price">
            <Price phone={best.phone} />
            {result.ranked.length > 1
              ? ` · ${t(locale, hasFilters ? "#1 of {n} phones that match" : "#1 of {n} phones", { n: result.ranked.length })}`
              : ""}
          </p>
          {/* The phone page's labelled second line: how it ranks among phones at its price. The fit above stays whole-market. */}
          {text.atItsPrice ? <p className="need-scale need-class">{text.atItsPrice}</p> : null}
          {text.notes.map((n) => (
            <div key={n.kind} className="need-scale" data-note={n.kind}>
              {n.text}
              {n.more ? (
                <details className="need-formula">
                  <summary>{n.more.label}</summary>
                  <p>{n.more.text}</p>
                </details>
              ) : null}
            </div>
          ))}
          <ul className="need-reasons">
            {text.reasons.map((r) => (
              <li key={r.id} className={`tone-${r.tone}`}>
                <b>
                  {r.trigger ? <>{t(locale, "You said {words} →", { words: q(r.trigger) })} </> : null}
                  {r.name}: {r.scoreText}
                </b>
                <span>{r.detail}</span>
              </li>
            ))}
          </ul>
          {text.tradeOff ? (
            <p className="need-compromise">
              <b>{t(locale, "The trade-off:")}</b> {text.tradeOff}
            </p>
          ) : null}
          {text.unscored ? <p className="need-compromise">{text.unscored}</p> : null}
          {stretch ? (
            <p className="need-stretch">
              <b>{t(locale, "Worth knowing:")}</b> {t(locale, "stretching to")} <Price phone={stretch.phone} withNote={false} inline />{" "}
              {t(locale, "gets you the")} <a href={phoneHref(stretch.phone)}>{fullName(stretch.phone)}</a>{" "}
              {t(locale, "at {fit}% fit.", { fit: stretch.fit })}
            </p>
          ) : null}
          {runners.length ? (
            <div className="need-runners">
              <p className="result-label">{t(locale, "Next best")}</p>
              {runners.map((r) => {
                // The strength named beside a runner is a well-evidenced one, never a thin score.
                const top = reasonsFor(r.phone, selection, triggers, locale).find((x) => !x.thin && (x.tone === "good" || x.tone === "ok"));
                const g = gapAreas(r, result.unscored, locale);
                const part = r.leansOnProvisional ? partialAreas(r, result.unscored, locale) : [];
                return (
                  <a key={r.phone.identity.slug} href={phoneHref(r.phone)}>
                    <strong>{fullName(r.phone)}</strong>
                    <span>
                      {t(locale, "{fit}% fit", { fit: r.fit })}
                      {r.phone.pricing.launchPriceUSD !== null ? (
                        <>
                          {" · "}
                          <Price phone={r.phone} withNote={false} inline />
                        </>
                      ) : null}
                      {top ? ` · ${top.name} ${top.scoreText}` : ""}
                      {g.length ? ` · ${t(locale, "{areas} not measured", { areas: list(locale, g) })}` : ""}
                      {part.length ? ` · ${t(locale, "provisional: {areas} (under 60% of the evidence)", { areas: list(locale, part) })}` : ""}
                    </span>
                  </a>
                );
              })}
            </div>
          ) : null}
          <details className="need-formula">
            <summary>{t(locale, "How this % is calculated")}</summary>
            <p>
              {t(
                locale,
                "fit = Σ(weight × counted score) ÷ (10 × Σ weight). Most important = 3, Important = 2, Nice to have = 1. A well-evidenced area counts as its score; a thinly evidenced one is pulled towards the typical phone by how little evidence stands behind it; an area with no score at all counts as 0.",
              )}
            </p>
            <code>{best.formula}</code>
            {result.filteredOut.length ? (
              <p>
                <b>{t(locale, "Left out:")}</b> {result.filteredOut.map((f) => `${fullName(f.phone)} (${f.reason})`).join(" · ")}
              </p>
            ) : null}
          </details>
        </article>
      ) : (
        <article className="need-best">
          <FilterChips filters={filters} onChange={onFiltersChange} />
          <p className="result-label">{t(locale, "No exact match")}</p>
          <h3>{t(locale, "Nothing on Basis fits all of that yet")}</h3>
          {closest.length ? (
            <p>
              {t(locale, "Closest if you can stretch the budget:")}{" "}
              {closest.map((r, i) => (
                <span key={r.phone.identity.slug}>
                  {i ? t(locale, " or ") : ""}
                  <a href={phoneHref(r.phone)}>{fullName(r.phone)}</a> (<Price phone={r.phone} withNote={false} inline />)
                </span>
              ))}
              .
            </p>
          ) : (
            <p>{t(locale, "Remove one of the limits above to see more phones.")}</p>
          )}
        </article>
      )}
    </div>
  );
}
