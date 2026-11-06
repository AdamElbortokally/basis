"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { href, t } from "../lib/i18n.ts";
import { useLocale } from "../lib/locale.tsx";
import { calmMotion, filterFeatures, type FeatureGroupId, type FeatureItem } from "../lib/features.ts";

interface Group {
  id: FeatureGroupId;
  label: string;
  intro: string;
}

/**
 * "Explore": an entry in the header nav that opens a panel listing every feature on Basis (Find / Understand /
 * Track / Ask). On wide screens the panel hangs under the header; in the phone menu the same list expands
 * inline (an accordion). It is a disclosure (button + aria-expanded), not a dialog: Tab moves through it,
 * Esc returns focus to the button, and it closes on an outside click, on choosing a link, and when focus
 * leaves. It stores nothing; closing forgets the filter. Without JavaScript the button is replaced by a plain
 * link to the /features/ page (the CSS toggles on html.js).
 */
export function ExploreMenu({ items, groups, onNavigate }: { items: FeatureItem[]; groups: Group[]; onNavigate?: () => void }) {
  const locale = useLocale();
  const wrap = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const here = (usePathname() || "/").replace(/([^/])$/, "$1/");
  const panelId = useId();
  const inputId = useId();

  const close = useCallback((returnFocus: boolean) => {
    setOpen(false);
    setQuery("");
    if (returnFocus) button.current?.focus();
  }, []);

  // A new page: the menu is closed (the header itself stays mounted across navigations).
  useEffect(() => close(false), [here, close]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: Event) => {
      if (wrap.current && !wrap.current.contains(e.target as Node)) close(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      close(true);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, close]);

  const shown = useMemo(() => filterFeatures(items, query), [items, query]);
  const byGroup = groups.map((g) => ({ ...g, list: shown.filter((i) => i.group === g.id) })).filter((g) => g.list.length);

  return (
    <div
      ref={wrap}
      className="xm"
      data-open={open ? "1" : "0"}
      onBlur={(e) => {
        // Focus moved to something outside the menu (not just between its own parts).
        const to = e.relatedTarget as Node | null;
        if (open && to && wrap.current && !wrap.current.contains(to)) close(false);
      }}
    >
      <a className="xm-nojs" href={href(locale, "/features/")}>
        {t(locale, "Explore")}
      </a>
      <button
        ref={button}
        type="button"
        className="xm-btn"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={(e) => {
          const next = !open;
          // Lite, reduced motion or a low-end device: no open animation (same rule as the tour and transitions).
          if (next && wrap.current) wrap.current.dataset.calm = calmMotion() ? "1" : "0";
          setOpen(next);
          if (!next) setQuery("");
          // Keyboard activation (detail 0): put the cursor in the filter so typing and Tab start there.
          if (next && e.detail === 0) requestAnimationFrame(() => input.current?.focus());
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            if (!open && wrap.current) wrap.current.dataset.calm = calmMotion() ? "1" : "0";
            setOpen(true);
            requestAnimationFrame(() => input.current?.focus());
          }
        }}
      >
        {t(locale, "Explore")}
        <svg className="xm-chev" viewBox="0 0 10 6" width="10" height="6" aria-hidden="true" focusable="false">
          <path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <div id={panelId} className="xm-panel" role="group" aria-label={t(locale, "Everything on Basis")} hidden={!open}>
        <div className="xm-in">
          <div className="xm-filter">
            <label htmlFor={inputId}>{t(locale, "Filter features")}</label>
            <input
              ref={input}
              id={inputId}
              type="search"
              value={query}
              autoComplete="off"
              spellCheck={false}
              placeholder={t(locale, "e.g. compare, price, battery")}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  wrap.current?.querySelector<HTMLAnchorElement>(".xm-group a")?.focus();
                }
              }}
            />
            <p className="xm-count" aria-live="polite" role="status">
              {shown.length ? t(locale, "{n} features", { n: shown.length }) : t(locale, "No feature matches that. Try a shorter word.")}
            </p>
          </div>
          <div className="xm-cols">
            {byGroup.map((g) => (
              <section key={g.id} className="xm-group" aria-labelledby={`${panelId}-${g.id}`}>
                <h3 id={`${panelId}-${g.id}`}>{g.label}</h3>
                <ul>
                  {g.list.map((f) => (
                    <li key={f.id}>
                      <a
                        href={f.href}
                        aria-current={!f.href.includes("#") && f.href === here ? "page" : undefined}
                        onClick={() => {
                          // Close before the page transition starts; the header stays mounted.
                          close(false);
                          onNavigate?.();
                        }}
                      >
                        {f.name}
                        {f.isNew ? <span className="new-badge">{t(locale, "New")}</span> : null}
                      </a>
                      <p>{f.blurb}</p>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
          <a
            className="xm-all"
            href={href(locale, "/features/")}
            onClick={() => {
              close(false);
              onNavigate?.();
            }}
          >
            {t(locale, "See all features")}
          </a>
        </div>
      </div>
    </div>
  );
}
