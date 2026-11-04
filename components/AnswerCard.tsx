"use client";

import { useMemo } from "react";
import { reasonsFor } from "../lib/explain.ts";
import { href, t, type Locale } from "../lib/i18n.ts";
import { groupName } from "../lib/labels.ts";
import { useLocale } from "../lib/locale.tsx";
import { matchPhones } from "../lib/matcher.ts";
import { MARKETS } from "../lib/prices.ts";
import { Price } from "./Price.tsx";
import type { MatchFilters, Selection } from "../lib/matcher.ts";
import type { PhoneData, PriorityId } from "../lib/types.ts";

const usd = (n: number) => `$${n.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
const fullName = (p: PhoneData) => `${p.identity.model.startsWith(p.identity.brand) ? "" : `${p.identity.brand} `}${p.identity.model}`;
const list = (locale: Locale, xs: string[]) => xs.join(locale === "ar" ? "، " : ", ");
const lower = (locale: Locale, s: string) => (locale === "en" ? s.toLowerCase() : s);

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
  if (filters.maxDisplayIn) chips.push({ label: t(locale, "screen ≤ {n}″", { n: String(filters.maxDisplayIn) }), drop: () => ({ ...filters, maxDisplayIn: undefined }) });
  if (filters.minDisplayIn) chips.push({ label: t(locale, "screen ≥ {n}″", { n: String(filters.minDisplayIn) }), drop: () => ({ ...filters, minDisplayIn: undefined }) });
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
  const hasFilters = !!(filters.maxPriceUSD || filters.maxDisplayIn || filters.minDisplayIn || filters.maxWeightG || filters.brands?.length || filters.excludeBrands?.length || filters.officialIn || filters.officialSaleIn);
  const phoneHref = (p: PhoneData) => href(locale, `/phones/${p.identity.slug}/`);
  const q = (s: string) => (locale === "ar" ? `«${s}»` : `“${s}”`);

  if (!chosen.length)
    return (
      <div className="need-answer" aria-live="polite">
        <article className="need-best">
          <p className="result-label">{t(locale, "Your fit")}</p>
          <h3>{t(locale, "Tell Basis what matters to you.")}</h3>
          <p>{t(locale, "Describe it above, or open “Adjust priorities yourself”. The answer updates as you go.")}</p>
        </article>
      </div>
    );

  const best = result.ranked[0];
  const runners = result.ranked.slice(1, 3);
  const budgetSet = !!filters.maxPriceUSD;
  const lowFit = !!best && best.fit < 65;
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
        ).ranked.find((r) => r.fit >= best.fit + 15 && (r.phone.pricing.launchPriceUSD ?? 0) > (filters.maxPriceUSD as number))
      : undefined;
  const closest =
    !best && filters.maxPriceUSD
      ? matchPhones(phones, selection, { ...filters, maxPriceUSD: undefined, budgetLocal: undefined }, locale)
          .ranked.filter((r) => r.phone.pricing.launchPriceUSD !== null)
          .sort((a, b) => (a.phone.pricing.launchPriceUSD as number) - (b.phone.pricing.launchPriceUSD as number))
          .slice(0, 2)
      : [];
  const gaps = (r: (typeof result.ranked)[number]) =>
    r.lines.filter((l) => l.score === null && !result.unscored.includes(l.id)).map((l) => lower(locale, l.name));

  return (
    <div className="need-answer" aria-live="polite">
      {best ? (
        <article className="need-best">
          <FilterChips filters={filters} onChange={onFiltersChange} />
          <p className="result-label">
            {budgetSet
              ? t(locale, "Best on Basis within your budget")
              : lowFit
                ? t(locale, "Best available — but a weak fit")
                : t(locale, "Your best fit on Basis")}
          </p>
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
          {gaps(best).length ? (
            <p className="need-scale">
              {t(locale, "Not measured yet for this phone: {areas} — counted as 0 rather than guessed.", { areas: list(locale, gaps(best)) })}
            </p>
          ) : null}
          {budgetSet && lowFit ? (
            <p className="need-scale">
              {t(
                locale,
                "Scores are measured against the best phones on the market, so a lower % at this price is normal — it's still the strongest option within your budget.",
              )}
            </p>
          ) : null}
          <ul className="need-reasons">
            {reasonsFor(best.phone, selection, triggers, locale).map((r) => (
              <li key={r.id} className={`tone-${r.tone}`}>
                <b>
                  {r.trigger ? <>{t(locale, "You said {words} →", { words: q(r.trigger) })} </> : null}
                  {r.name}: {r.scoreText}
                </b>
                <span>{r.detail}</span>
              </li>
            ))}
          </ul>
          {best.compromise && best.lines.filter((l) => l.score !== null).length > 1 ? (
            <p className="need-compromise">
              <b>{t(locale, "The trade-off:")}</b>{" "}
              {t(locale, "{area} is its weakest area for you ({score}/10).", {
                area: lower(locale, best.compromise.name),
                score: best.compromise.score?.toFixed(1) ?? "",
              })}
            </p>
          ) : null}
          {result.unscored.length ? (
            <p className="need-compromise">
              {t(locale, "{areas} isn't measured for any phone yet, so it's left out of every phone's fit.", {
                areas: list(
                  locale,
                  result.unscored.map((id) => groupName(locale, id)),
                ),
              })}
            </p>
          ) : null}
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
                const top = reasonsFor(r.phone, selection, triggers, locale).find((x) => x.tone === "good" || x.tone === "ok");
                const g = gaps(r);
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
                "fit = Σ(weight × score) ÷ (10 × Σ weight). Most important = 3, Important = 2, Nice to have = 1. An area with no solid evidence for a phone counts as 0.",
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
          <h3>{t(locale, "Nothing on Basis fits all of that yet.")}</h3>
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
