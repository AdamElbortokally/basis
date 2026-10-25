"use client";

import { useMemo, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { matchPhones } from "../lib/matcher.ts";
import type { MatchFilters, Selection } from "../lib/matcher.ts";
import { AnswerCard } from "./AnswerCard.tsx";
import { NeedFinder } from "./NeedFinder.tsx";
import { GROUPS } from "../lib/rubrics.ts";
import { scorePhone } from "../lib/scoring.ts";
import type { PhoneData, PriorityId } from "../lib/types.ts";
import { PRIORITY_IDS } from "../lib/types.ts";

const OPTIONS = [
  { value: 0, label: "Off" },
  { value: 1, label: "Nice to have" },
  { value: 2, label: "Important" },
  { value: 3, label: "Most important" },
];

const HINTS: Record<PriorityId, string> = {
  photography: "Stills, zoom, low light",
  video: "Frame rates, log/RAW, video tests",
  gaming: "Graphics, sustained performance",
  battery: "Measured endurance, charging",
  productivity: "Screen, memory, updates, speed",
  travel: "SIM flexibility, satellite, endurance",
  ai: "Independent on-device AI testing",
  value: "US launch price",
};

function Segmented({ id, value, onChange }: { id: PriorityId; value: number; onChange: (v: number) => void }) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKey = (e: KeyboardEvent, i: number) => {
    let next = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (i + 1) % OPTIONS.length;
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (i - 1 + OPTIONS.length) % OPTIONS.length;
    if (next >= 0) {
      e.preventDefault();
      onChange(OPTIONS[next].value);
      refs.current[next]?.focus();
    }
  };
  return (
    <div className="seg" role="radiogroup" aria-label={`Importance of ${GROUPS[id].name}`}>
      {OPTIONS.map((o, i) => (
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
          {o.label}
        </button>
      ))}
    </div>
  );
}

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
  const [sel, setSel] = useState<Selection>(initial);
  const [filters, setFilters] = useState<MatchFilters>({});
  const [triggers, setTriggers] = useState<Partial<Record<PriorityId, string>>>({});
  const [tuneOpen, setTuneOpen] = useState(false);
  const [adjusted, setAdjusted] = useState(false);
  const chosen = PRIORITY_IDS.filter((id) => (sel[id] ?? 0) > 0);
  const focus = focusSlug ? phones.find((p) => p.identity.slug === focusSlug) : undefined;
  const { ranked, unscored, filteredOut } = useMemo(() => matchPhones(phones, sel, focus ? {} : filters), [phones, sel, filters, focus]);
  const focusScores = useMemo(() => (focus ? scorePhone(focus, "class") : null), [focus]);
  const lead = focus ? ranked.find((r) => r.phone.identity.slug === focusSlug) : ranked[0];
  const others = ranked.filter((r) => r !== lead).slice(0, 3);
  const hasScoredSelection = chosen.length > 0 && !!lead && lead.dataCoverage > 0;

  const sliders = (
    <fieldset>
      <legend>{focus ? `How well does the ${focus.identity.model} fit you?` : "Your priorities"}</legend>
      {PRIORITY_IDS.map((id) => {
        const g = focusScores?.groups[id];
        return (
          <div className="prio-row" key={id}>
            <span className="name">
              {GROUPS[id].name}
              <small>
                {HINTS[id]}
                {g ? ` · ${g.score === null ? "not scored" : `${g.score.toFixed(1)}/10`} · ${g.coverage}% evidence` : ""}
              </small>
            </span>
            <Segmented
              id={id}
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
              Adjust priorities yourself <span>{chosen.length ? `${chosen.length} set` : "none set"}</span>
            </summary>
            {sliders}
          </details>
          <AnswerCard phones={phones} selection={sel} filters={filters} triggers={triggers} onFiltersChange={setFilters} />
        </NeedFinder>
      </div>
    );

  return (
    <div className={light ? "light" : ""}>
      {sliders}
      <div className="match-result" aria-live="polite">
        {!chosen.length ? (
          <>
            <p className="result-label">Your fit</p>
            <h3>Choose what matters to you.</h3>
            <p>
              Set at least one priority. Basis weights them 3 / 2 / 1 and averages the computed category scores — no hidden recommendation
              model.
            </p>
          </>
        ) : !lead ? (
          <>
            <p className="result-label">Your fit</p>
            <h3>No phone on Basis matches those filters.</h3>
            <p>
              {filteredOut.map((f) => `${f.phone.identity.model}: ${f.reason}`).join(" · ")}.{" "}
              <button type="button" className="linkish" onClick={() => setFilters({})}>
                Clear filters
              </button>
            </p>
          </>
        ) : !hasScoredSelection ? (
          <>
            <p className="result-label">Your fit</p>
            <h3>Not enough scored evidence yet.</h3>
            <p>
              No phone has scored data for {unscored.map((u) => GROUPS[u].name).join(", ")}, so Basis cannot name a best match or
              calculate a fit.
            </p>
          </>
        ) : (
          <>
            <p className="result-label">{focus ? "Your fit · this phone" : "Best match"}</p>
            <h3>
              {focus ? null : (
                <>
                  <a href={`/phones/${lead.phone.identity.slug}/`}>{lead.phone.identity.model}</a>{" "}
                </>
              )}
              <em>{lead.fit}% fit</em>
            </h3>
            <small>
              Based on {lead.dataCoverage}% of your selected priority weight having enough evidence for this phone.
            </small>
            {!lead.complete && !focus ? (
              <p className="warnline">
                No phone has enough evidence for every priority you chose, so this is the best partial match. Missing areas are listed below.
              </p>
            ) : null}
            <ul className="reasons">
              {lead.lines.map((l) => (
                <li key={l.id}>
                  <b>
                    {l.name} ({OPTIONS.find((o) => o.value === l.weight)?.label.toLowerCase()}):
                  </b>{" "}
                  {l.reason}
                </li>
              ))}
            </ul>
            {lead.compromise && lead.lines.filter((l) => l.score !== null).length > 1 ? (
              <p>
                <b>The compromise:</b> {lead.compromise.name} is its weakest selected area at {lead.compromise.score?.toFixed(1)}/10 (
                {lead.compromise.coverage}% evidence coverage).
              </p>
            ) : null}
            {unscored.length ? (
              <p className="warnline">
                No phone has scored data for {unscored.map((u) => GROUPS[u].name).join(", ")} yet, so {unscored.length === 1 ? "it is" : "they are"}{" "}
                left out of the fit rather than guessed.
              </p>
            ) : null}
            {lead.lines.some((l) => l.score === null) && !unscored.length ? (
              <p className="warnline">Priorities without scored data for this phone are excluded from its fit and listed above.</p>
            ) : null}
            {focus ? (
              ranked[0] !== lead ? (
                <p>
                  For these priorities, the strongest match on Basis is{" "}
                  <a className="text-link" href={`/phones/${ranked[0].phone.identity.slug}/`}>
                    {ranked[0].phone.identity.model} ({ranked[0].fit}%)
                  </a>
                </p>
              ) : (
                <p>This is the strongest match on Basis for these priorities.</p>
              )
            ) : (
              <>
                <p className="result-label" style={{ marginTop: 16 }}>
                  Next matches
                </p>
                <div className="runners">
                  {others.map((r) => (
                    <a key={r.phone.identity.slug} href={`/phones/${r.phone.identity.slug}/`}>
                      <strong>{r.phone.identity.model}</strong>
                      {r.fit}% fit{r.complete ? "" : ` · only ${r.dataCoverage}% of your priorities have enough evidence`}
                    </a>
                  ))}
                </div>
              </>
            )}
            {!focus && filteredOut.length ? (
              <p className="filtered-out">
                <b>Left out by your filters:</b> {filteredOut.map((f) => `${f.phone.identity.model} (${f.reason})`).join(" · ")}
              </p>
            ) : null}
            {!focus && filters.maxPriceUSD ? (
              <p className="filtered-out">Phones with no US launch price (and no tracked local price in your currency) can&rsquo;t be checked against a budget, so they are left out — check their local prices yourself.</p>
            ) : null}
            <p className="result-label" style={{ marginTop: 14 }}>
              Formula
            </p>
            <p className="formula">
              fit = Σ(weight × score) ÷ (10 × Σ weight). Most important = 3, Important = 2, Nice to have = 1.
              <br />
              {lead.formula}
            </p>
          </>
        )}
      </div>
    </div>
  );
}
