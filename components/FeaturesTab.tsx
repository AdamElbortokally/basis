"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { href, t } from "../lib/i18n.ts";
import { useLocale } from "../lib/locale.tsx";
import { calmMotion, filterFeatures, type FeatureGroupId, type FeatureItem } from "../lib/features.ts";

/** Anything on the page can open the panel by sending this event (the header's "Explore" link does). */
export const EXPLORE_EVENT = "basis:explore";

interface Group {
  id: FeatureGroupId;
  label: string;
  intro: string;
}

/**
 * "Explore": a slim tab on the screen edge that opens a panel listing every feature on Basis.
 * A native <dialog> opened with showModal() gives the focus trap, Esc, and an inert page behind it; the
 * rest is the filter box and keeping the panel calm. It stores nothing: closing it forgets the filter.
 * Without JavaScript the tab is hidden and the footer's "Features" link opens the same list as a page.
 */
export function FeaturesTab({ items, groups }: { items: FeatureItem[]; groups: Group[] }) {
  const locale = useLocale();
  const dialog = useRef<HTMLDialogElement>(null);
  const tab = useRef<HTMLButtonElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const here = (usePathname() || "/").replace(/([^/])$/, "$1/");
  const titleId = useId();
  const inputId = useId();
  const panelId = useId();

  const show = useCallback((from?: HTMLElement | null) => {
    const d = dialog.current;
    if (!d || d.open) return;
    opener.current = from ?? (document.activeElement instanceof HTMLElement && document.activeElement !== document.body ? document.activeElement : tab.current);
    d.dataset.calm = calmMotion() ? "1" : "0";
    d.showModal();
    setOpen(true);
  }, []);

  const hide = useCallback(() => dialog.current?.close(), []);

  useEffect(() => {
    const onExplore = (e: Event) => show((e as CustomEvent<{ opener?: HTMLElement }>).detail?.opener);
    window.addEventListener(EXPLORE_EVENT, onExplore);
    return () => window.removeEventListener(EXPLORE_EVENT, onExplore);
  }, [show]);

  const onClosed = () => {
    setOpen(false);
    setQuery("");
    const back = opener.current && opener.current.isConnected && opener.current.getClientRects().length ? opener.current : tab.current;
    back?.focus();
  };

  const shown = useMemo(() => filterFeatures(items, query), [items, query]);
  const byGroup = groups.map((g) => ({ ...g, list: shown.filter((i) => i.group === g.id) })).filter((g) => g.list.length);

  return (
    <>
      <button
        ref={tab}
        type="button"
        className="explore-tab"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => show(tab.current)}
      >
        <span>{t(locale, "Explore")}</span>
      </button>
      <dialog
        ref={dialog}
        id={panelId}
        className="explore-panel"
        aria-labelledby={titleId}
        onClose={onClosed}
        onClick={(e) => {
          // A click on the dim area outside the panel lands on the dialog element itself.
          if (e.target === e.currentTarget) hide();
        }}
      >
        <div className="explore-in">
          <header className="explore-head">
            <button type="button" className="explore-close" onClick={hide}>
              {t(locale, "Close")}
            </button>
            <p className="explore-kicker">{t(locale, "Everything on Basis")}</p>
            <h2 id={titleId}>{t(locale, "Explore")}</h2>
            <div className="explore-filter">
              <label htmlFor={inputId}>{t(locale, "Filter features")}</label>
              <input
                id={inputId}
                type="search"
                value={query}
                autoComplete="off"
                spellCheck={false}
                placeholder={t(locale, "e.g. compare, price, battery")}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  // Esc inside a search box would clear it first in some browsers; one press should close.
                  if (e.key === "Escape") {
                    e.preventDefault();
                    hide();
                  }
                }}
              />
              <p className="explore-count" aria-live="polite" role="status">
                {shown.length ? t(locale, "{n} features", { n: shown.length }) : t(locale, "No feature matches that. Try a shorter word.")}
              </p>
            </div>
          </header>
          <div className="explore-body">
            {byGroup.map((g) => (
              <section key={g.id} className="explore-group" aria-labelledby={`${panelId}-${g.id}`}>
                <h3 id={`${panelId}-${g.id}`}>{g.label}</h3>
                <ul>
                  {g.list.map((f) => (
                    <li key={f.id}>
                      <a
                        href={f.href}
                        aria-current={!f.href.includes("#") && f.href === here ? "page" : undefined}
                        onClick={(e) => {
                          // A link to somewhere on the page already open would leave the panel covering it.
                          const url = new URL(e.currentTarget.href);
                          if (url.pathname === location.pathname) hide();
                        }}
                      >
                        {f.name}
                      </a>
                      {f.isNew ? <span className="new-badge">{t(locale, "New")}</span> : null}
                      <p>{f.blurb}</p>
                      <small dir={f.whereIsPath ? "ltr" : undefined}>{f.where}</small>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
            <a className="explore-all" href={href(locale, "/features/")}>
              {t(locale, "Open the full list as a page")}
            </a>
          </div>
        </div>
      </dialog>
    </>
  );
}
