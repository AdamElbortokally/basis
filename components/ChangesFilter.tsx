"use client";

import { useEffect, useRef, useState } from "react";
import { filterQuery, isActive, matches, parseFilter, type Filter, type Kind } from "../lib/changes-filter.ts";

export interface ChangesFilterText {
  chips: { kind: Kind; label: string }[];
  searchLabel: string;
  placeholder: string;
  clear: string;
  /** Contains {n} and {total}. */
  showing: string;
  none: string;
}

/**
 * Filter chips and a phone search for the "What changed" log. The page is complete without this: every
 * entry is in the server-rendered HTML, and this only hides the ones that don't match. The filter lives
 * in the address bar (?type=…&q=…) and nowhere else: no cookies, no local storage.
 */
export function ChangesFilter({ text }: { text: ChangesFilterText }) {
  const [filter, setFilter] = useState<Filter>({ kinds: [], q: "" });
  const [ready, setReady] = useState(false);
  const [shown, setShown] = useState<{ n: number; total: number } | null>(null);
  const first = useRef(true);

  useEffect(() => {
    setFilter(parseFilter(window.location.search));
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    const entries = [...document.querySelectorAll<HTMLElement>("[data-change]")];
    let n = 0;
    for (const el of entries) {
      const show = matches(filter, el.dataset.kind ?? "", el.dataset.text ?? "");
      el.hidden = !show;
      if (show) n++;
    }
    for (const day of document.querySelectorAll<HTMLElement>("[data-day]")) day.hidden = !day.querySelector("[data-change]:not([hidden])");
    setShown(isActive(filter) ? { n, total: entries.length } : null);
    if (first.current) {
      first.current = false;
      if (!isActive(filter)) return;
    }
    try {
      const url = new URL(window.location.href);
      url.search = filterQuery(filter);
      window.history.replaceState(null, "", url);
    } catch {
      /* the address bar is a convenience only */
    }
  }, [filter, ready]);

  if (!ready) return null;
  const toggle = (k: Kind) => setFilter((f) => ({ ...f, kinds: f.kinds.includes(k) ? f.kinds.filter((x) => x !== k) : [...f.kinds, k] }));
  return (
    <div className="changes-filter" role="search">
      <div className="chips">
        {text.chips.map((c) => (
          <button key={c.kind} type="button" className={`chip${filter.kinds.includes(c.kind) ? " on" : ""}`} aria-pressed={filter.kinds.includes(c.kind)} onClick={() => toggle(c.kind)}>
            {c.label}
          </button>
        ))}
      </div>
      <input type="search" value={filter.q} placeholder={text.placeholder} aria-label={text.searchLabel} onChange={(e) => setFilter((f) => ({ ...f, q: e.target.value }))} />
      {isActive(filter) ? (
        <button type="button" className="text-link" onClick={() => setFilter({ kinds: [], q: "" })}>
          {text.clear}
        </button>
      ) : null}
      <p className="updated" role="status">
        {shown ? (shown.n ? text.showing.replace("{n}", String(shown.n)).replace("{total}", String(shown.total)) : text.none) : ""}
      </p>
    </div>
  );
}
