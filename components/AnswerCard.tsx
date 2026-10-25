"use client";

import { useMemo } from "react";
import { reasonsFor } from "../lib/explain.ts";
import { matchPhones } from "../lib/matcher.ts";
import { GROUPS } from "../lib/rubrics.ts";
import { Price } from "./Price.tsx";
import type { MatchFilters, Selection } from "../lib/matcher.ts";
import type { PhoneData, PriorityId } from "../lib/types.ts";

const usd = (n: number) => `$${n.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
/** "$549", or "about $399" when the USD figure is converted from a non-US launch price. */
const money = (p: PhoneData) => {
  const n = p.pricing.launchPriceUSD;
  return n === null ? null : `${p.pricing.converted ? "about " : ""}${usd(n)}`;
};
const fullName = (p: PhoneData) => `${p.identity.model.startsWith(p.identity.brand) ? "" : `${p.identity.brand} `}${p.identity.model}`;

/** Active filters as removable chips, so it's always clear why a phone isn't listed. */
function FilterChips({ filters, onChange }: { filters: MatchFilters; onChange: (f: MatchFilters) => void }) {
  const chips: { label: string; drop: () => MatchFilters }[] = [];
  if (filters.maxPriceUSD)
    chips.push({
      label: filters.budgetLocal ? `up to ${filters.budgetLocal.amount.toLocaleString("en-US")} ${filters.budgetLocal.currency}` : `up to ${usd(filters.maxPriceUSD)}`,
      drop: () => ({ ...filters, maxPriceUSD: undefined, budgetLocal: undefined }),
    });
  if (filters.maxDisplayIn) chips.push({ label: `screen ≤ ${filters.maxDisplayIn}″`, drop: () => ({ ...filters, maxDisplayIn: undefined }) });
  if (filters.minDisplayIn) chips.push({ label: `screen ≥ ${filters.minDisplayIn}″`, drop: () => ({ ...filters, minDisplayIn: undefined }) });
  if (filters.maxWeightG) chips.push({ label: `≤ ${filters.maxWeightG} g`, drop: () => ({ ...filters, maxWeightG: undefined }) });
  if (filters.brands?.length) chips.push({ label: `only ${filters.brands.join(", ")}`, drop: () => ({ ...filters, brands: undefined }) });
  if (filters.excludeBrands?.length) chips.push({ label: `not ${filters.excludeBrands.join(", ")}`, drop: () => ({ ...filters, excludeBrands: undefined }) });
  if (!chips.length) return null;
  return (
    <p className="filter-chips">
      <span>Limited to:</span>
      {chips.map((c) => (
        <button key={c.label} type="button" className="chip static" onClick={() => onChange(c.drop())} aria-label={`Remove filter ${c.label}`}>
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
  const chosen = (Object.entries(selection) as [PriorityId, number][]).filter(([, w]) => w > 0);
  const result = useMemo(() => matchPhones(phones, selection, filters), [phones, selection, filters]);
  const hasFilters = !!(filters.maxPriceUSD || filters.maxDisplayIn || filters.minDisplayIn || filters.maxWeightG || filters.brands?.length || filters.excludeBrands?.length);

  if (!chosen.length)
    return (
      <div className="need-answer" aria-live="polite">
        <article className="need-best">
          <p className="result-label">Your fit</p>
          <h3>Tell Basis what matters to you.</h3>
          <p>Describe it above, or open &ldquo;Adjust priorities yourself&rdquo;. The answer updates as you go.</p>
        </article>
      </div>
    );

  const best = result.ranked[0];
  const runners = result.ranked.slice(1, 3);
  const budgetSet = !!filters.maxPriceUSD;
  const lowFit = !!best && best.fit < 65;
  const stretch =
    best && lowFit && filters.maxPriceUSD
      ? matchPhones(phones, selection, { ...filters, maxPriceUSD: Math.round(filters.maxPriceUSD * 1.6), budgetLocal: filters.budgetLocal && { ...filters.budgetLocal, amount: Math.round(filters.budgetLocal.amount * 1.6) } }).ranked.find(
          (r) => r.fit >= best.fit + 15 && (r.phone.pricing.launchPriceUSD ?? 0) > (filters.maxPriceUSD as number),
        )
      : undefined;
  const closest =
    !best && filters.maxPriceUSD
      ? matchPhones(phones, selection, { ...filters, maxPriceUSD: undefined, budgetLocal: undefined }).ranked
          .filter((r) => r.phone.pricing.launchPriceUSD !== null)
          .sort((a, b) => (a.phone.pricing.launchPriceUSD as number) - (b.phone.pricing.launchPriceUSD as number))
          .slice(0, 2)
      : [];
  const gaps = (r: (typeof result.ranked)[number]) =>
    r.lines.filter((l) => l.score === null && !result.unscored.includes(l.id)).map((l) => l.name.toLowerCase());

  return (
    <div className="need-answer" aria-live="polite">
      {best ? (
        <article className="need-best">
          <FilterChips filters={filters} onChange={onFiltersChange} />
          <p className="result-label">{budgetSet ? "Best on Basis within your budget" : lowFit ? "Best available — but a weak fit" : "Your best fit on Basis"}</p>
          <h3>
            <a href={`/phones/${best.phone.identity.slug}/`}>{fullName(best.phone)}</a>
            <span className="fit">{best.fit}% fit</span>
          </h3>
          <p className="need-price">
            <Price phone={best.phone} />
            {result.ranked.length > 1 ? ` · #1 of ${result.ranked.length} phones${hasFilters ? " that match" : ""}` : ""}
          </p>
          {gaps(best).length ? (
            <p className="need-scale">Not measured yet for this phone: {gaps(best).join(", ")} — counted as 0 rather than guessed.</p>
          ) : null}
          {budgetSet && lowFit ? (
            <p className="need-scale">
              Scores are measured against the best phones on the market, so a lower % at this price is normal — it&rsquo;s still the
              strongest option within your budget.
            </p>
          ) : null}
          <ul className="need-reasons">
            {reasonsFor(best.phone, selection, triggers).map((r) => (
              <li key={r.id} className={`tone-${r.tone}`}>
                <b>
                  {r.trigger ? <>You said &ldquo;{r.trigger}&rdquo; → </> : null}
                  {r.name}: {r.scoreText}
                </b>
                <span>{r.detail}</span>
              </li>
            ))}
          </ul>
          {best.compromise && best.lines.filter((l) => l.score !== null).length > 1 ? (
            <p className="need-compromise">
              <b>The trade-off:</b> {best.compromise.name.toLowerCase()} is its weakest area for you ({best.compromise.score?.toFixed(1)}/10).
            </p>
          ) : null}
          {result.unscored.length ? (
            <p className="need-compromise">
              {result.unscored.map((id) => GROUPS[id].name).join(", ")} isn&rsquo;t measured for any phone yet, so it&rsquo;s left out of every
              phone&rsquo;s fit.
            </p>
          ) : null}
          {stretch ? (
            <p className="need-stretch">
              <b>Worth knowing:</b> stretching to <Price phone={stretch.phone} withNote={false} inline /> gets you the{" "}
              <a href={`/phones/${stretch.phone.identity.slug}/`}>{fullName(stretch.phone)}</a> at {stretch.fit}% fit.
            </p>
          ) : null}
          {runners.length ? (
            <div className="need-runners">
              <p className="result-label">Next best</p>
              {runners.map((r) => {
                const top = reasonsFor(r.phone, selection, triggers).find((x) => x.tone === "good" || x.tone === "ok");
                const g = gaps(r);
                return (
                  <a key={r.phone.identity.slug} href={`/phones/${r.phone.identity.slug}/`}>
                    <strong>{fullName(r.phone)}</strong>
                    <span>
                      {r.fit}% fit
                      {money(r.phone) ? (
                        <>
                          {" · "}
                          <Price phone={r.phone} withNote={false} inline />
                        </>
                      ) : null}
                      {top ? ` · ${top.name} ${top.scoreText}` : ""}
                      {g.length ? ` · ${g.join(", ")} not measured` : ""}
                    </span>
                  </a>
                );
              })}
            </div>
          ) : null}
          <details className="need-formula">
            <summary>How this % is calculated</summary>
            <p>fit = Σ(weight × score) ÷ (10 × Σ weight). Most important = 3, Important = 2, Nice to have = 1. An area with no solid evidence for a phone counts as 0.</p>
            <code>{best.formula}</code>
            {result.filteredOut.length ? (
              <p>
                <b>Left out:</b> {result.filteredOut.map((f) => `${fullName(f.phone)} (${f.reason})`).join(" · ")}
              </p>
            ) : null}
          </details>
        </article>
      ) : (
        <article className="need-best">
          <FilterChips filters={filters} onChange={onFiltersChange} />
          <p className="result-label">No exact match</p>
          <h3>Nothing on Basis fits all of that yet.</h3>
          {closest.length ? (
            <p>
              Closest if you can stretch the budget:{" "}
              {closest.map((r, i) => (
                <span key={r.phone.identity.slug}>
                  {i ? " or " : ""}
                  <a href={`/phones/${r.phone.identity.slug}/`}>{fullName(r.phone)}</a> (<Price phone={r.phone} withNote={false} inline />)
                </span>
              ))}
              .
            </p>
          ) : (
            <p>Remove one of the limits above to see more phones.</p>
          )}
        </article>
      )}
    </div>
  );
}
