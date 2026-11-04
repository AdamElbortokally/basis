"use client";

import { useState, type ReactNode } from "react";
import { arrow, href, t } from "../lib/i18n.ts";
import { useLocale } from "../lib/locale.tsx";
import { MAX_SHORTLIST, shortlistPairs } from "../lib/shortlist.ts";
import { clearSaved, removeSaved, useShortlist } from "../lib/use-shortlist.ts";
import { compareHref } from "./ComparePicker.tsx";

export interface ShortlistRow {
  slug: string;
  /** Model name, used for labels. */
  name: string;
  /** The phone's details, rendered on the server in the page's language. */
  node: ReactNode;
}

/** The /shortlist/ page body: the phones saved in this browser (nothing here is sent anywhere). */
export function ShortlistList({ rows }: { rows: ShortlistRow[] }) {
  const locale = useLocale();
  const { list, ready } = useShortlist();
  const saved = list.map((s) => rows.find((r) => r.slug === s)).filter((r): r is ShortlistRow => !!r);

  if (!ready) {
    return (
      <p className="loading-note" role="status">
        {t(locale, "Loading your shortlist…")}
      </p>
    );
  }

  if (!saved.length) {
    return (
      <div className="shortlist-empty">
        <h2>{t(locale, "Nothing saved yet.")}</h2>
        <p>
          {t(
            locale,
            "Press Save on a phone page or a phone card to keep it here, then compare your favourites side by side. The list is kept in this browser only: it needs no account, is sent nowhere, and holds up to {max} phones.",
            { max: MAX_SHORTLIST },
          )}
        </p>
        <p>
          <a className="text-link" href={href(locale, "/phones/")}>
            {t(locale, "Browse phones")} <span>{arrow(locale)}</span>
          </a>
        </p>
      </div>
    );
  }

  const nameOf = (slug: string) => saved.find((r) => r.slug === slug)?.name ?? slug;
  const pairs = shortlistPairs(saved.map((r) => r.slug), 3);

  return (
    <>
      <p className="shortlist-count" role="status">
        {t(locale, "{n} of {max} phones saved", { n: saved.length, max: MAX_SHORTLIST })}
      </p>
      <ul className="shortlist-rows">
        {saved.map((r) => (
          <li key={r.slug} className="shortlist-row">
            <div className="shortlist-row-body">{r.node}</div>
            <button type="button" className="shortlist-btn on" aria-label={t(locale, "Remove {name} from your shortlist", { name: r.name })} onClick={() => removeSaved(r.slug)}>
              {t(locale, "Remove")}
            </button>
          </li>
        ))}
      </ul>

      <section className="shortlist-compare" aria-labelledby="shortlist-compare-title">
        <h2 id="shortlist-compare-title">{t(locale, "Compare your shortlist")}</h2>
        {saved.length < 2 ? (
          <p>{t(locale, "Save one more phone to compare.")}</p>
        ) : (
          <>
            <ul className="shortlist-pairs">
              {pairs.map(([a, b]) => (
                <li key={`${a}|${b}`}>
                  <a className="text-link" href={compareHref(a, b, locale)}>
                    {t(locale, "{a} vs {b}", { a: nameOf(a), b: nameOf(b) })} <span>{arrow(locale)}</span>
                  </a>
                </li>
              ))}
            </ul>
            {saved.length > 3 ? <PairPicker rows={saved} /> : null}
          </>
        )}
      </section>

      <p className="shortlist-clear">
        <button type="button" className="shortlist-btn" onClick={clearSaved}>
          {t(locale, "Clear shortlist")}
        </button>
      </p>
    </>
  );
}

/** With more than three saved, choose any two of them. */
function PairPicker({ rows }: { rows: ShortlistRow[] }) {
  const locale = useLocale();
  const [a, setA] = useState(rows[0].slug);
  const [b, setB] = useState(rows[1].slug);
  const A = rows.some((r) => r.slug === a) ? a : rows[0].slug;
  const B = rows.some((r) => r.slug === b) && b !== A ? b : (rows.find((r) => r.slug !== A) ?? rows[1]).slug;
  return (
    <div className="shortlist-pick">
      <label>
        {t(locale, "First phone")}
        <select value={A} onChange={(e) => setA(e.target.value)}>
          {rows.map((r) => (
            <option key={r.slug} value={r.slug}>
              {r.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        {t(locale, "Second phone")}
        <select value={B} onChange={(e) => setB(e.target.value)}>
          {rows
            .filter((r) => r.slug !== A)
            .map((r) => (
              <option key={r.slug} value={r.slug}>
                {r.name}
              </option>
            ))}
        </select>
      </label>
      <a className="text-link" href={compareHref(A, B, locale)}>
        {t(locale, "Compare these two")} <span>{arrow(locale)}</span>
      </a>
    </div>
  );
}
