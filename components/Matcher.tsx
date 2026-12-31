"use client";

import { useMemo, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { href, msg, t } from "../lib/i18n.ts";
import { groupName } from "../lib/labels.ts";
import { useLocale } from "../lib/locale.tsx";
import { matchPhones } from "../lib/matcher.ts";
import type { Market } from "../lib/prices.ts";
import type { MatchFilters, Selection } from "../lib/matcher.ts";
import { AnswerCard } from "./AnswerCard.tsx";
import { NeedFinder } from "./NeedFinder.tsx";
import { scorePhone } from "../lib/scoring.ts";
import type { PhoneData, PriorityId } from "../lib/types.ts";
import { PRIORITY_IDS } from "../lib/types.ts";

const OPTIONS = [
  { value: 0, label: msg("Off") },
  { value: 1, label: msg("Nice to have") },
  { value: 2, label: msg("Important") },
  { value: 3, label: msg("Most important") },
];

// Where the phone must have an official brand-store page Basis tracks. Separate from the header currency,
// which only changes how prices are shown: switching to EGP should never silently hide phones.
const MARKET_OPTIONS: { value: number; label: string; market?: Market }[] = [
  { value: 0, label: msg("Anywhere") },
  { value: 1, label: msg("Egypt"), market: "EG" },
  { value: 2, label: msg("Saudi Arabia"), market: "SA" },
];

const HINTS: Record<PriorityId, string> = {
  photography: msg("Stills, zoom, low light"),
  video: msg("Frame rates, log/RAW, video tests"),
  gaming: msg("Graphics, sustained performance"),
  battery: msg("Measured endurance, charging"),
  productivity: msg("Screen, memory, updates, speed"),
  travel: msg("SIM flexibility, satellite, endurance"),
  value: msg("US launch price"),
};

function Segmented({
  label,
  value,
  onChange,
  options = OPTIONS,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  options?: { value: number; label: string }[];
}) {
  const locale = useLocale();
  const rtl = locale === "ar";
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKey = (e: KeyboardEvent, i: number) => {
    let next = -1;
    // Right-to-left: the next option is to the left.
    if (e.key === (rtl ? "ArrowLeft" : "ArrowRight") || e.key === "ArrowDown") next = (i + 1) % options.length;
    if (e.key === (rtl ? "ArrowRight" : "ArrowLeft") || e.key === "ArrowUp") next = (i - 1 + options.length) % options.length;
    if (next >= 0) {
      e.preventDefault();
      onChange(options[next].value);
      refs.current[next]?.focus();
    }
  };
  return (
    <div className="seg" role="radiogroup" aria-label={label}>
      {options.map((o, i) => (
        <button
          key={o.value}
          ref={(el) => {
            refs.current[i] = el;
          }}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          tabIndex={value === o.value ? 0 : -1}
          onClick={() => onChange(o.value)}
          onKeyDown={(e) => onKey(e, i)}
        >
          {t(locale, o.label)}
        </button>
      ))}
    </div>
  );
}
import { OfficialSaleToggle, useSaleMarket } from "./OfficialSaleToggle.tsx";

export function Matcher({
  phones,
  focusSlug,
  light = false,
  initial = {},
}: {
  phones: PhoneData[];
  /** When set, the matcher explains fit for this one phone (the per-phone "your fit" picker). */
  focusSlug?: string;
  light?: boolean;
  initial?: Selection;
}) {
  const locale = useLocale();
  const [sel, setSel] = useState<Selection>(initial);
  const [filters, setFilters] = useState<MatchFilters>({});
  const [officialIn, setOfficialIn] = useState<Market | undefined>(undefined);
  // The text box and sliders replace `filters` wholesale; the store-listing choice is its own control and survives that.
  const [onlyOfficial, setOnlyOfficial] = useState(false);
  const saleMarket = useSaleMarket();
  const officialSaleIn = onlyOfficial && saleMarket ? saleMarket : undefined;
  const answerFilters = useMemo(() => ({ ...filters, ...(officialIn ? { officialIn } : {}), ...(officialSaleIn ? { officialSaleIn } : {}) }), [filters, officialIn, officialSaleIn]);
  const [triggers, setTriggers] = useState<Partial<Record<PriorityId, string>>>({});
  const [tuneOpen, setTuneOpen] = useState(false);
  const [adjusted, setAdjusted] = useState(false);
  const chosen = PRIORITY_IDS.filter((id) => (sel[id] ?? 0) > 0);
  const focus = focusSlug ? phones.find((p) => p.identity.slug === focusSlug) : undefined;
  const { ranked, top, unscored, filteredOut } = useMemo(() => matchPhones(phones, sel, focus ? {} : { ...filters, ...(officialSaleIn ? { officialSaleIn } : {}) }, locale), [phones, sel, filters, officialSaleIn, focus, locale]);
  const focusScores = useMemo(() => (focus ? scorePhone(focus) : null), [focus]);
  const lead = focus ? ranked.find((r) => r.phone.identity.slug === focusSlug) : (top ?? undefined);
  const others = ranked.filter((r) => r !== lead).slice(0, 3);
  const hasScoredSelection = chosen.length > 0 && !!lead && lead.dataCoverage > 0;

  const sliders = (
    <fieldset>
      <legend>{focus ? t(locale, "How well does the {model} fit you?", { model: focus.identity.model }) : t(locale, "Your priorities")}</legend>
      {PRIORITY_IDS.map((id) => {
        const g = focusScores?.groups[id];
        return (
          <div className="prio-row" key={id}>
            <span className="name">
              {groupName(locale, id)}
              <small>
                {t(locale, HINTS[id])}
                {g
                  ? ` · ${g.score === null ? t(locale, "not scored") : `${g.score.toFixed(1)}/10`} · ${t(locale, "{c}% evidence", { c: g.coverage })}`
                  : ""}
              </small>
            </span>
            <Segmented
              label={t(locale, "Importance of {name}", { name: groupName(locale, id) })}
              value={sel[id] ?? 0}
              onChange={(v) => {
                setSel((s) => ({ ...s, [id]: v }));
                // A priority switched off no longer needs the visitor's quote next to it.
                if (!v) setTriggers((t) => ({ ...t, [id]: undefined }));
              }}
            />
          </div>
        );
      })}
    </fieldset>
  );

  if (!focus)
    return (
      <div className={light ? "light" : ""}>
        <NeedFinder
          adjusted={adjusted}
          onApply={(nextSel, nextFilters, nextTriggers) => {
            setAdjusted(false);
            setSel(nextSel);
            setFilters(nextFilters);
            setTriggers(nextTriggers);
          }}
        >
          <details className="fine-tune" open={tuneOpen} onToggle={(e) => setTuneOpen((e.target as HTMLDetailsElement).open)}>
            <summary>
              {t(locale, "Adjust priorities yourself")}{" "}
              <span>{chosen.length ? t(locale, "{n} set", { n: chosen.length }) : t(locale, "none set")}</span>
            </summary>
            {sliders}
          </details>
          <div className="prio-row official-row">
            <span className="name">
              {t(locale, "Listed on an official brand store in")}
              <small>{t(locale, "From the official store pages Basis checks for prices. Not being listed here doesn't mean a phone isn't sold there.")}</small>
            </span>
            <Segmented
              label={t(locale, "Listed on an official brand store in")}
              options={MARKET_OPTIONS}
              value={MARKET_OPTIONS.find((o) => o.market === officialIn)?.value ?? 0}
              onChange={(v) => setOfficialIn(MARKET_OPTIONS.find((o) => o.value === v)?.market)}
            />
          </div>
          <div className="prio-row official-row">
            <OfficialSaleToggle checked={onlyOfficial} onChange={setOnlyOfficial} />
          </div>
          <AnswerCard
            phones={phones}
            selection={sel}
            filters={answerFilters}
            triggers={triggers}
            onFiltersChange={({ officialIn: market, officialSaleIn: sale, ...rest }) => {
              setFilters(rest);
              setOfficialIn(market);
              if (!sale) setOnlyOfficial(false);
            }}
          />
        </NeedFinder>
      </div>
    );

  return (
    <div className={light ? "light" : ""}>
      {sliders}
      <div className="match-result" aria-live="polite">
        {!chosen.length ? (
          <>
            <p className="result-label">{t(locale, "Your fit")}</p>
            <h3>{t(locale, "Choose what matters to you")}</h3>
            <p>
              {t(locale, "Set at least one priority. Basis weights them 3 / 2 / 1 and averages the computed category scores — no hidden recommendation model.")}
            </p>
          </>
        ) : !lead ? (
          <>
            <p className="result-label">{t(locale, "Your fit")}</p>
            <h3>{t(locale, "No phone on Basis matches those filters")}</h3>
            <p>
              {filteredOut.map((f) => `${f.phone.identity.model}: ${f.reason}`).join(" · ")}.{" "}
              <button type="button" className="linkish" onClick={() => setFilters({})}>
                {t(locale, "Clear filters")}
              </button>
            </p>
          </>
        ) : !hasScoredSelection ? (
          <>
            <p className="result-label">{t(locale, "Your fit")}</p>
            <h3>{t(locale, "Not enough scored evidence yet")}</h3>
            <p>
              {t(locale, "No phone has scored data for {areas}, so Basis cannot name a best match or calculate a fit.", {
                areas: unscored.map((u) => groupName(locale, u)).join(locale === "ar" ? "، " : ", "),
              })}
            </p>
          </>
        ) : (
          <>
            <p className="result-label">{focus ? t(locale, "Your fit · this phone") : t(locale, "Best match")}</p>
            <h3>
              {focus ? null : (
                <>
                  <a href={href(locale, `/phones/${lead.phone.identity.slug}/`)}>{lead.phone.identity.model}</a>{" "}
                </>
              )}
              <em>{t(locale, "{fit}% fit", { fit: lead.fit })}</em>
            </h3>
            <small>
              {t(locale, "Based on {c}% of your selected priority weight having enough evidence for this phone.", { c: lead.dataCoverage })}
            </small>
            {!lead.complete && !focus ? (
              <p className="warnline">
                {t(locale, "No phone has enough evidence for every priority you chose, so this is the best partial match. Missing areas are listed below.")}
              </p>
            ) : null}
            <ul className="reasons">
              {lead.lines.map((l) => (
                <li key={l.id}>
                  <b>
                    {l.name} ({(() => {
                      const w = t(locale, OPTIONS.find((o) => o.value === l.weight)?.label ?? "");
                      return locale === "en" ? w.toLowerCase() : w;
                    })()}):
                  </b>{" "}
                  {l.reason}
                </li>
              ))}
            </ul>
            {lead.compromise && lead.lines.filter((l) => l.score !== null).length > 1 ? (
              <p>
                <b>{t(locale, "The compromise:")}</b>{" "}
                {t(locale, "{name} is its weakest selected area at {score}/10 ({c}% evidence coverage).", {
                  name: lead.compromise.name,
                  score: lead.compromise.score?.toFixed(1) ?? "",
                  c: lead.compromise.coverage,
                })}
              </p>
            ) : null}
            {unscored.length ? (
              <p className="warnline">
                {t(locale, unscored.length === 1 ? "No phone has scored data for {areas} yet, so it is left out of the fit rather than guessed." : "No phone has scored data for {areas} yet, so they are left out of the fit rather than guessed.", {
                  areas: unscored.map((u) => groupName(locale, u)).join(locale === "ar" ? "، " : ", "),
                })}
              </p>
            ) : null}
            {lead.lines.some((l) => l.score === null) && !unscored.length ? (
              <p className="warnline">{t(locale, "Priorities without solid evidence for this phone count as 0 in its fit and are listed above.")}</p>
            ) : null}
            {focus ? (
              top && top !== lead && top.fit !== lead.fit ? (
                <p>
                  {t(locale, "For these priorities, the strongest match on Basis is")}{" "}
                  <a className="text-link" href={href(locale, `/phones/${top.phone.identity.slug}/`)}>
                    {top.phone.identity.model} ({top.fit}%)
                  </a>
                </p>
              ) : (
                <p>
                  {top === lead
                    ? t(locale, "This is the strongest match on Basis for these priorities.")
                    : t(locale, "This phone is tied for the strongest match on Basis for these priorities.")}
                </p>
              )
            ) : (
              <>
                <p className="result-label" style={{ marginTop: 16 }}>
                  {t(locale, "Next matches")}
                </p>
                <div className="runners">
                  {others.map((r) => (
                    <a key={r.phone.identity.slug} href={href(locale, `/phones/${r.phone.identity.slug}/`)}>
                      <strong>{r.phone.identity.model}</strong>
                      {t(locale, "{fit}% fit", { fit: r.fit })}
                      {r.complete ? "" : ` · ${t(locale, "only {c}% of your priorities have enough evidence", { c: r.dataCoverage })}`}
                    </a>
                  ))}
                </div>
              </>
            )}
            {!focus && filteredOut.length ? (
              <p className="filtered-out">
                <b>{t(locale, "Left out by your filters:")}</b> {filteredOut.map((f) => `${f.phone.identity.model} (${f.reason})`).join(" · ")}
              </p>
            ) : null}
            {!focus && filters.maxPriceUSD ? (
              <p className="filtered-out">
                {t(locale, "Phones with no US launch price (and no tracked local price in your currency) can't be checked against a budget, so they are left out — check their local prices yourself.")}
              </p>
            ) : null}
            <p className="result-label" style={{ marginTop: 14 }}>
              {t(locale, "Formula")}
            </p>
            <p className="formula">
              {t(locale, "fit = Σ(weight × score) ÷ (10 × Σ weight). Most important = 3, Important = 2, Nice to have = 1.")}
              <br />
              {lead.formula}
            </p>
          </>
        )}
      </div>
    </div>
  );
}
