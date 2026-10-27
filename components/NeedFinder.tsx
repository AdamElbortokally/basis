"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import type { MatchFilters, Selection } from "../lib/matcher.ts";
import type { PriorityId } from "../lib/types.ts";
import { msg, t } from "../lib/i18n.ts";
import { useLocale } from "../lib/locale.tsx";
import { EXAMPLES, EXAMPLES_AR, understand } from "../lib/understand.ts";

// `text` is what the chip adds to the box, in words lib/understand.ts recognises in each language.
const BUDGETS = [
  { label: msg("Under $300"), text: "under $300", ar: "تحت 300 دولار" },
  { label: msg("Under $600"), text: "under $600", ar: "تحت 600 دولار" },
  { label: msg("Under $1,000"), text: "under $1000", ar: "تحت 1000 دولار" },
  { label: msg("Under 30,000 EGP"), text: "under 30000 EGP", ar: "تحت 30000 جنيه" },
  { label: msg("No limit"), text: "no limit", ar: "مفيش ميزانية" },
];
const USES = [
  { label: msg("Photos"), text: "mostly photos", ar: "تصوير بالذات" },
  { label: msg("Battery life"), text: "battery has to last", ar: "البطارية لازم تعيش" },
  { label: msg("Gaming"), text: "mostly gaming", ar: "ألعاب بالذات" },
  { label: msg("Work or school"), text: "for work and study", ar: "للشغل والدراسة" },
  { label: msg("Video"), text: "I film a lot of video", ar: "بصور فيديو كتير" },
  { label: msg("Travel"), text: "I travel a lot", ar: "بسافر كتير" },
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
  const locale = useLocale();
  const say = (c: { text: string; ar: string }) => (locale === "ar" ? c.ar : c.text);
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

  const u = useMemo(() => understand(query, locale), [query, locale]);
  useEffect(() => {
    if (!u.empty) onApply(u.selection, u.filters, u.triggers);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [u]);

  const add = (extra: string) => update(text.trim() ? `${text.trim().replace(/[.,،]$/, "")}${locale === "ar" ? "، " : ", "}${extra}` : extra, true);
  const asked = query.trim().length > 0;
  // Once the sliders have been changed, "what will you use it for?" is answered; the budget question still applies.
  const nextAsk = u.ask.filter((a) => !(adjusted && a === "use"))[0];

  return (
    <div className="need-box">
      <label htmlFor="need-input">{t(locale, "Tell us what you need — in your own words")}</label>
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
          placeholder={t(locale, "e.g. My battery dies by 3pm and I take lots of photos of my kids")}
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
            {t(locale, "Clear")}
          </button>
        ) : null}
      </form>

      {!asked ? (
        <div className="need-examples">
          <span>{t(locale, "Try:")}</span>
          {(locale === "ar" ? EXAMPLES_AR : EXAMPLES).map((ex) => (
            <button key={ex} type="button" className="chip" onClick={() => update(ex, true)}>
              {ex}
            </button>
          ))}
        </div>
      ) : u.empty ? (
        <div className="need-followup" role="status">
          <p>{t(locale, "Tell me a bit more. What will you use it for most?")}</p>
          <div className="chips">
            {USES.map((c) => (
              <button key={c.label} type="button" className="chip" onClick={() => add(say(c))}>
                {t(locale, c.label)}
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
              <p>{nextAsk === "budget" ? t(locale, "What's your budget? It changes the answer a lot.") : t(locale, "What will you use it for most?")}</p>
              <div className="chips">
                {(nextAsk === "budget" ? BUDGETS : USES).map((c) => (
                  <button key={c.label} type="button" className="chip" onClick={() => add(say(c))}>
                    {t(locale, c.label)}
                  </button>
                ))}
              </div>
            </div>
          ) : null}
          <details className="need-how">
            <summary>{t(locale, "How Basis read what you typed")}</summary>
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
