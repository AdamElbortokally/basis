"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { reasonsFor } from "../lib/explain.ts";
import { matchPhones } from "../lib/matcher.ts";
import type { MatchFilters, Selection } from "../lib/matcher.ts";
import type { PhoneData } from "../lib/types.ts";
import { EXAMPLES, understand } from "../lib/understand.ts";

const BUDGETS = [
  { label: "Under $300", text: "under $300" },
  { label: "Under $600", text: "under $600" },
  { label: "Under $1,000", text: "under $1000" },
  { label: "Under 30,000 EGP", text: "under 30000 EGP" },
  { label: "No limit", text: "no limit" },
];
const USES = [
  { label: "Photos", text: "mostly photos" },
  { label: "Battery life", text: "battery has to last" },
  { label: "Gaming", text: "mostly gaming" },
  { label: "Work or school", text: "for work and study" },
  { label: "Video", text: "I film a lot of video" },
  { label: "Travel", text: "I travel a lot" },
];

const money = (n: number | null) => (n === null ? null : `$${n.toLocaleString("en-US", { maximumFractionDigits: 0 })}`);

/**
 * Describe-what-you-need box that answers right away: the best fit, why (in the visitor's own words),
 * the compromise, two alternatives, and a follow-up question when something important is missing.
 * Everything comes from computed scores; `onApply` pushes the same settings into the sliders below.
 */
export function NeedFinder({ phones, onApply }: { phones: PhoneData[]; onApply: (sel: Selection, filters: MatchFilters) => void }) {
  const [text, setText] = useState("");
  const [query, setQuery] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Understand as the visitor types (short pause), or immediately on Enter / chip.
  const update = (value: string, now = false) => {
    setText(value);
    if (timer.current) clearTimeout(timer.current);
    if (now) setQuery(value);
    else timer.current = setTimeout(() => setQuery(value), 450);
  };
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const u = useMemo(() => understand(query), [query]);
  const result = useMemo(() => (u.empty ? null : matchPhones(phones, u.selection, u.filters)), [phones, u]);

  useEffect(() => {
    if (!u.empty) onApply(u.selection, u.filters);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [u]);

  const add = (extra: string) => update(text.trim() ? `${text.trim().replace(/[.,]$/, "")}, ${extra}` : extra, true);

  const best = result?.ranked[0];
  const runners = result ? result.ranked.slice(1, 3) : [];
  const budgetSet = !!u.filters.maxPriceUSD;
  const weak = !!best && best.complete && best.fit < 65;
  // If the best phone within budget is a weak fit, show what a moderate stretch would buy.
  const stretch =
    best && best.fit < 65 && u.filters.maxPriceUSD
      ? matchPhones(phones, u.selection, { ...u.filters, maxPriceUSD: Math.round(u.filters.maxPriceUSD * 1.6) }).ranked.find(
          (r) => r.complete && r.fit >= best.fit + 15 && (r.phone.pricing.launchPriceUSD ?? 0) > (u.filters.maxPriceUSD as number),
        )
      : undefined;
  // Nothing passes the filters: show what comes closest if the budget were stretched.
  const closest =
    result && !best && u.filters.maxPriceUSD
      ? matchPhones(phones, u.selection, { ...u.filters, maxPriceUSD: null }).ranked
          .filter((r) => r.phone.pricing.launchPriceUSD !== null)
          .sort((a, b) => (a.phone.pricing.launchPriceUSD as number) - (b.phone.pricing.launchPriceUSD as number))
          .slice(0, 2)
      : [];

  return (
    <div className="need-box">
      <label htmlFor="need-input">Tell us what you need — in your own words</label>
      <form
        className="need-row"
        onSubmit={(e) => {
          e.preventDefault();
          update(text, true);
        }}
      >
        <input
          id="need-input"
          type="text"
          value={text}
          maxLength={300}
          placeholder="e.g. My battery dies by 3pm and I take lots of photos of my kids"
          onChange={(e) => update(e.target.value)}
          autoComplete="off"
          enterKeyHint="search"
        />
        {text ? (
          <button
            type="button"
            className="btn ghost"
            onClick={() => {
              update("", true);
              onApply({}, {});
            }}
            aria-label="Clear"
          >
            Clear
          </button>
        ) : null}
      </form>

      {!query.trim() ? (
        <div className="need-examples">
          <span>Try:</span>
          {EXAMPLES.map((ex) => (
            <button key={ex} type="button" className="chip" onClick={() => update(ex, true)}>
              {ex}
            </button>
          ))}
        </div>
      ) : u.empty ? (
        <div className="need-followup" role="status">
          <p>Tell me a bit more. What will you use it for most?</p>
          <div className="chips">
            {USES.map((c) => (
              <button key={c.label} type="button" className="chip" onClick={() => add(c.text)}>
                {c.label}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="need-answer" aria-live="polite">
          {best ? (
            <article className="need-best">
              <p className="result-label">
                {budgetSet ? "Best on Basis within your budget" : weak ? "Best within what you asked — but a weak fit" : "Your best fit on Basis"}
              </p>
              <h3>
                <a href={`/phones/${best.phone.identity.slug}/`}>
                  {best.phone.identity.model.startsWith(best.phone.identity.brand) ? "" : `${best.phone.identity.brand} `}
                  {best.phone.identity.model}
                </a>
                <span className="fit">{best.complete ? `${best.fit}% fit` : `${best.fit}% fit on the ${best.dataCoverage}% that's measured`}</span>
              </h3>
              <p className="need-price">
                {best.phone.pricing.display}
                {result && result.ranked.length > 1
                  ? ` · #1 of ${result.ranked.length} phones that match${budgetSet ? " your budget" : ""}`
                  : ""}
              </p>
              {budgetSet && best.fit < 65 ? (
                <p className="need-scale">
                  Scores are measured against the best phones on the market, so a lower % at this price is normal — it&rsquo;s
                  still the strongest option within your budget.
                </p>
              ) : null}
              <ul className="need-reasons">
                {reasonsFor(best.phone, u.selection, u.triggers).map((r) => (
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
              {!best.complete ? (
                <p className="need-compromise">Some of what you asked for isn&rsquo;t measured yet for any phone, so it was left out rather than guessed.</p>
              ) : null}
              {stretch ? (
                <p className="need-stretch">
                  <b>Worth knowing:</b> stretching to {money(stretch.phone.pricing.launchPriceUSD)} gets you the{" "}
                  <a href={`/phones/${stretch.phone.identity.slug}/`}>{stretch.phone.identity.model}</a> at {stretch.fit}% fit.
                </p>
              ) : null}
              {runners.length ? (
                <div className="need-runners">
                  <p className="result-label">Also worth a look</p>
                  {runners.map((r) => {
                    const reasons = reasonsFor(r.phone, u.selection, u.triggers);
                    const top = reasons.find((x) => x.tone === "good" || x.tone === "ok");
                    const missing = reasons.filter((x) => x.tone === "unknown" && u.selection[x.id] && x.id !== "ai").map((x) => x.name.toLowerCase());
                    return (
                      <a key={r.phone.identity.slug} href={`/phones/${r.phone.identity.slug}/`}>
                        <strong>
                          {r.phone.identity.model.startsWith(r.phone.identity.brand) ? "" : `${r.phone.identity.brand} `}
                          {r.phone.identity.model}
                        </strong>
                        <span>
                          {r.complete ? `${r.fit}% fit` : `not enough ${missing.join(" or ") || "evidence"} evidence to rate`}
                          {money(r.phone.pricing.launchPriceUSD) ? ` · ${money(r.phone.pricing.launchPriceUSD)}` : ""}
                          {top ? ` · ${top.name} ${top.scoreText}` : ""}
                        </span>
                      </a>
                    );
                  })}
                </div>
              ) : null}
            </article>
          ) : (
            <article className="need-best">
              <p className="result-label">No exact match</p>
              <h3>Nothing on Basis fits all of that yet.</h3>
              {closest.length ? (
                <p>
                  Closest if you can stretch the budget:{" "}
                  {closest.map((r, i) => (
                    <span key={r.phone.identity.slug}>
                      {i ? " or " : ""}
                      <a href={`/phones/${r.phone.identity.slug}/`}>{r.phone.identity.model}</a> ({money(r.phone.pricing.launchPriceUSD)})
                    </span>
                  ))}
                  .
                </p>
              ) : (
                <p>Try loosening the size, weight or brand you asked for.</p>
              )}
            </article>
          )}

          {u.ask.length ? (
            <div className="need-followup">
              <p>{u.ask[0] === "budget" ? "What's your budget? It changes the answer a lot." : "What will you use it for most?"}</p>
              <div className="chips">
                {(u.ask[0] === "budget" ? BUDGETS : USES).map((c) => (
                  <button key={c.label} type="button" className="chip" onClick={() => add(c.text)}>
                    {c.label}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          <details className="need-how">
            <summary>How Basis read that</summary>
            <ul>
              {u.notes.map((n) => (
                <li key={n.text} className={`note-${n.kind}`}>
                  {n.text}
                </li>
              ))}
            </ul>
            {result?.filteredOut.length ? (
              <p>
                <b>Left out:</b> {result.filteredOut.map((f) => `${f.phone.identity.model} (${f.reason})`).join(" · ")}
              </p>
            ) : null}
            <p>The sliders below now match this, and you can fine-tune them. Ranking uses the same published formula either way.</p>
          </details>
        </div>
      )}
    </div>
  );
}
