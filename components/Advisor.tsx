"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { BACKEND, advisorEndpoint } from "../lib/backend.ts";
import { href, msg, t, tPlain, type Locale } from "../lib/i18n.ts";
import { useLocale } from "../lib/locale.tsx";
import { rich } from "../lib/rich.tsx";
import { AnswerSkeleton } from "./Skeleton.tsx";

type Turn = { role: "user" | "assistant"; content: string };

const STARTERS = [
  msg("Best camera phone under $1,000?"),
  msg("Which phone lasts longest on a charge?"),
  msg("I travel a lot. What should I look at?"),
  msg("Pixel or iPhone for someone who mostly shoots video?"),
];

/** Turns [[slug]] into a link and "- " lines into a list. Everything else stays plain text. */
function renderAnswer(text: string, names: Record<string, string>, locale: Locale) {
  const inline = (line: string, key: string): ReactNode[] =>
    line.split(/(\[\[[a-z0-9-]+\]\])/g).map((part, i) => {
      const m = part.match(/^\[\[([a-z0-9-]+)\]\]$/);
      if (!m) return part;
      const name = names[m[1]];
      return name ? (
        <a key={`${key}-${i}`} href={href(locale, `/phones/${m[1]}/`)}>
          {name}
        </a>
      ) : (
        m[1]
      );
    });
  const blocks: ReactNode[] = [];
  let list: string[] = [];
  const flush = () => {
    if (list.length) blocks.push(<ul key={`ul-${blocks.length}`}>{list.map((l, i) => <li key={i}>{inline(l, `li-${blocks.length}-${i}`)}</li>)}</ul>);
    list = [];
  };
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (/^[-•*] /.test(line)) list.push(line.slice(2));
    else {
      flush();
      if (line) blocks.push(<p key={`p-${blocks.length}`}>{inline(line, `p-${blocks.length}`)}</p>);
    }
  }
  flush();
  return blocks;
}

export function Advisor({ names, compact = false }: { names: Record<string, string>; compact?: boolean }) {
  const locale = useLocale();
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [consent, setConsent] = useState(false);
  const logRef = useRef<HTMLDivElement>(null);
  const consentRef = useRef<HTMLInputElement>(null);
  const consentId = useId();

  useEffect(() => {
    // Only follow a conversation: on first render the log holds the starter questions, and scrolling to
    // them would drag the whole page (the home page embeds this box halfway down) away from the top.
    if (!turns.length && !busy) return;
    logRef.current?.lastElementChild?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [turns, busy]);

  async function ask(question: string) {
    const q = question.trim();
    if (!q || busy) return;
    // Nothing leaves the browser until the visitor has agreed (privacy policy, "Ask Basis").
    if (!consent) {
      setDraft(q);
      setError(t(locale, "Please tick the box below first to agree to how your question is handled."));
      consentRef.current?.focus();
      return;
    }
    setError(null);
    setBusy(true);
    setDraft("");
    const history = turns;
    setTurns([...history, { role: "user", content: q }]);
    try {
      const res = await fetch(advisorEndpoint(), {
        method: "POST",
        headers: { "Content-Type": "application/json", apikey: BACKEND.publishableKey },
        body: JSON.stringify({ question: q, history }),
      });
      const body = (await res.json().catch(() => ({}))) as { answer?: string; error?: string };
      if (!res.ok || !body.answer) throw new Error(t(locale, body.error || "The advisor is unavailable right now."));
      setTurns((prev) => [...prev, { role: "assistant", content: body.answer! }]);
    } catch (e) {
      setTurns(history);
      setDraft(q);
      setError(e instanceof TypeError ? t(locale, "Couldn't reach the advisor. Check your connection and try again.") : (e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    void ask(draft);
  };

  return (
    <div className={`advisor${compact ? " compact" : ""}`}>
      <div className="advisor-log" ref={logRef} aria-live="polite">
        {turns.length === 0 ? (
          <div className="advisor-empty">
            <p>{t(locale, "Ask in plain words. Ask Basis is an AI assistant, instructed to answer only from the phones and scores published on Basis.")}</p>
            <div className="advisor-starters">
              {STARTERS.map((s) => (
                <button key={s} type="button" onClick={() => void ask(tPlain(locale, s))} disabled={busy}>
                  {t(locale, s)}
                </button>
              ))}
            </div>
          </div>
        ) : (
          turns.map((turn, i) =>
            turn.role === "user" ? (
              <p key={i} className="advisor-q">
                {turn.content}
              </p>
            ) : (
              <div key={i} className="advisor-a">
                {renderAnswer(turn.content, names, locale)}
              </div>
            ),
          )
        )}
        {busy ? (
          <>
            <p className="advisor-thinking" role="status">
              {t(locale, "Checking the evidence…")}
            </p>
            <AnswerSkeleton />
          </>
        ) : null}
      </div>
      {error ? (
        <p className="warnline" role="alert">
          {error}
        </p>
      ) : null}
      <form className="advisor-form" onSubmit={onSubmit}>
        <label className="visually-hidden" htmlFor="advisor-input">
          {t(locale, "Ask Basis about phones")}
        </label>
        <textarea
          id="advisor-input"
          rows={2}
          maxLength={600}
          value={draft}
          placeholder={t(locale, "e.g. Best phone under $600 for photos and battery?")}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              void ask(draft);
            }
          }}
        />
        <button type="submit" disabled={busy || !draft.trim()}>
          {t(locale, "Send question")}
        </button>
      </form>
      <div className="advisor-consent">
        <input
          ref={consentRef}
          id={consentId}
          type="checkbox"
          checked={consent}
          onChange={(e) => {
            setConsent(e.target.checked);
            if (e.target.checked) setError(null);
          }}
        />
        <label htmlFor={consentId}>
          {rich(
            locale,
            "I agree that my question is sent to Groq, Inc. in the United States so its AI model can write the answer, as described in the {policy}. I won't include personal details, and I'm 18 or older or have a parent's permission.",
            { policy: <a href={href(locale, "/privacy/")}>{t(locale, "privacy policy")}</a> },
          )}
        </label>
      </div>
      <p className="advisor-note">
        {t(locale, "Answers are written by an AI model from Basis's published data and can still be wrong. Check the phone page before buying.")}
        {turns.length ? (
          <>
            {" "}
            <button type="button" className="advisor-reset" onClick={() => setTurns([])} disabled={busy}>
              {t(locale, "Start over")}
            </button>
          </>
        ) : null}
      </p>
    </div>
  );
}
