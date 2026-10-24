"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import type { MatchFilters, Selection } from "../lib/matcher.ts";
import type { PriorityId } from "../lib/types.ts";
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

/**
 * The "tell us what you need" input. It turns the text into priorities and limits and hands them to
 * the matcher (`onApply`); the answer itself is rendered by the matcher, so the sliders and the text
 * always drive the same single result. `children` (sliders + answer) render under the input.
 */
export function NeedFinder({
  onApply,
  children,
  adjusted = false,
}: {
  onApply: (sel: Selection, filters: MatchFilters, triggers: Partial<Record<PriorityId, string>>) => void;
  children?: ReactNode;
  /** True once the visitor has changed the sliders since typing — follow-up questions about the text are then stale. */
  adjusted?: boolean;
}) {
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
  useEffect(() => {
    if (!u.empty) onApply(u.selection, u.filters, u.triggers);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [u]);

  const add = (extra: string) => update(text.trim() ? `${text.trim().replace(/[.,]$/, "")}, ${extra}` : extra, true);
  const asked = query.trim().length > 0;
  // Once the sliders have been changed, "what will you use it for?" is answered; the budget question still applies.
  const nextAsk = u.ask.filter((a) => !(adjusted && a === "use"))[0];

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
              onApply({}, {}, {});
            }}
          >
            Clear
          </button>
        ) : null}
      </form>

      {!asked ? (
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
      ) : null}

      {children}

      {asked && !u.empty ? (
        <>
          {nextAsk ? (
            <div className="need-followup">
              <p>{nextAsk === "budget" ? "What's your budget? It changes the answer a lot." : "What will you use it for most?"}</p>
              <div className="chips">
                {(nextAsk === "budget" ? BUDGETS : USES).map((c) => (
                  <button key={c.label} type="button" className="chip" onClick={() => add(c.text)}>
                    {c.label}
                  </button>
                ))}
              </div>
            </div>
          ) : null}
          <details className="need-how">
            <summary>How Basis read what you typed</summary>
            <ul>
              {u.notes.map((n) => (
                <li key={n.text} className={`note-${n.kind}`}>
                  {n.text}
                </li>
              ))}
            </ul>
          </details>
        </>
      ) : null}
    </div>
  );
}
