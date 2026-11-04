import { DIFF_NAMES, compareToPredecessor, predecessorOf, priceContext } from "../lib/downgrade.ts";
import { href, t, type Locale } from "../lib/i18n.ts";
import { arrow } from "../lib/i18n.ts";
import { phones } from "../lib/phones.ts";
import type { PhoneData } from "../lib/types.ts";

/**
 * "What changed from last year": this phone against the model it replaces, from structured data only.
 * Regressions are marked in plain words with what they mean day to day; a figure missing on either side
 * is listed as not comparable, never guessed. Renders nothing when no predecessor is set.
 */
export function WhatChanged({ phone, locale, compareHref }: { phone: PhoneData; locale: Locale; compareHref: string }) {
  const prev = predecessorOf(phone, phones);
  if (!prev) return null;
  const T = (en: string, vars?: Record<string, string | number>) => t(locale, en, vars);
  const lines = compareToPredecessor(prev, phone, locale);
  const worse = lines.filter((l) => l.tone === "worse");
  const better = lines.filter((l) => l.tone === "better");
  const same = lines.filter((l) => l.tone === "same");
  const pending = lines.filter((l) => l.tone === "pending");
  const names = (ls: typeof lines) => ls.map((l) => T(DIFF_NAMES[l.key])).join(locale === "ar" ? "، " : ", ");
  const a = arrow(locale);
  const ctx = priceContext(lines);
  return (
    <section className="section section-shell what-changed" aria-labelledby="changed-title">
      <p className="eyebrow">{T("Compared with last year's model")}</p>
      <h2 id="changed-title">{T("What changed from the {prev}", { prev: prev.identity.model })}</h2>
      <div className="sw-grid">
        <div className="lim">
          <p className="section-kicker" style={{ color: "var(--warn)" }}>
            {T("Gave you less")}
          </p>
          {worse.length ? (
            <ul>
              {worse.map((l) => (
                <li key={l.key}>
                  {l.text}
                  {l.key === "launch-price-usd" && ctx ? ` ${T("It also starts with more storage, which is part of what the extra money buys.")}` : ""}
                </li>
              ))}
            </ul>
          ) : (
            <p>{T("Nothing Basis can compare got worse.")}</p>
          )}
        </div>
        <div>
          <p className="section-kicker">{T("Improved")}</p>
          {better.length ? (
            <ul>
              {better.map((l) => (
                <li key={l.key}>{l.text}</li>
              ))}
            </ul>
          ) : (
            <p>{T("Nothing Basis can compare improved.")}</p>
          )}
        </div>
      </div>
      {same.length ? <p className="fine-print">{T("About the same: {list}.", { list: names(same) })}</p> : null}
      {pending.length ? (
        <p className="fine-print">{T("Can't be compared (Data pending for one or both phones): {list}.", { list: names(pending) })}</p>
      ) : null}
      <p className="fine-print">
        {T("Only figures with a verified source on both phones are compared. Prices are compared only when both are US launch prices.")}{" "}
        <a className="text-link" href={compareHref}>
          {T("Full comparison")} <span>{a}</span>
        </a>
      </p>
    </section>
  );
}
