"use client";

import { usePathname } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { LOCALE_META, href, otherPath, t } from "../lib/i18n.ts";
import { useLocale } from "../lib/locale.tsx";
import { FOOTER_NAV, LEGAL_NAV, NAV } from "../lib/site.ts";
import { matchesQuery, normalize, type FeatureGroupId, type FeatureItem } from "../lib/features.ts";
import { CountrySwitch } from "./CountrySwitch.tsx";
import { ThemeSwitch } from "./ThemeSwitch.tsx";
import { InstallApp } from "./InstallApp.tsx";

interface Group {
  id: FeatureGroupId;
  label: string;
  intro: string;
}
interface Link {
  key: string;
  href: string;
  label: string;
  isNew?: boolean;
}

const FOCUSABLE = 'a[href],button:not([disabled]),input,select,[tabindex]:not([tabindex="-1"])';

/**
 * The side menu: every page and feature on Basis in one place, plus the language, country and theme.
 * A modal panel (role="dialog"): focus moves in when it opens and stays inside, Esc, the close button and
 * a click on the dim area close it, and focus goes back to the Menu button. The links are always in the page
 * (the closed panel is inert, not removed), so search engines and screen readers still find them.
 * It stores nothing; closing forgets the search.
 */
export function SideNav({ features, groups, open, focusSearch, onClose, notFound = false }: { features: FeatureItem[]; groups: Group[]; open: boolean; focusSearch: boolean; onClose: () => void; notFound?: boolean }) {
  const locale = useLocale();
  const path = usePathname() || "/";
  // The language link's label comes from the page language, never from the address. Its target follows the path only on
  // real pages, where the server and the browser see the same path. The not-found frame is one static file served
  // for every missing address, so there the path would differ between build and browser (hydration error #418):
  // it gets both languages' homes and the pre-paint .nf-ar class shows the right one (app/pages.css).
  const here = notFound ? "" : path.replace(/([^/])$/, "$1/");
  const otherLocale = locale === "ar" ? "en" : "ar";
  const otherHref = otherPath(path).path;
  const panel = useRef<HTMLElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const id = useId();

  useEffect(() => {
    if (!open) {
      setQuery("");
      return;
    }
    // Move focus into the panel: the search box when opened from the keyboard; the panel itself otherwise, so a
    // tap on a phone does not pop the on-screen keyboard open.
    // Focus now (the panel is committed and no longer inert) and retry on the next frame if it did not land: a
    // frame-only focus was sometimes lost, leaving keyboard users on the Menu button behind an open dialog.
    const moveIn = () => {
      if (panel.current?.contains(document.activeElement)) return;
      (focusSearch ? input.current : panel.current)?.focus({ preventScroll: true });
    };
    moveIn();
    const raf = requestAnimationFrame(moveIn);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== "Tab" || !panel.current) return;
      const els = Array.from(panel.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => el.offsetParent !== null);
      if (!els.length) return;
      const first = els[0];
      const last = els[els.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, focusSearch, onClose]);

  const lists = useMemo(() => {
    const seen = new Set<string>();
    const take = (l: Link) => {
      if (seen.has(l.href)) return false;
      seen.add(l.href);
      return true;
    };
    const main: Link[] = NAV.map((n) => ({ key: n.href, href: href(locale, n.href), label: t(locale, n.label) })).filter(take);
    const byGroup = groups
      .map((g) => ({
        ...g,
        list: features
          .filter((f) => f.group === g.id)
          .map((f) => ({ key: f.id, href: f.href, label: f.name, isNew: f.isNew }))
          .filter(take),
      }))
      .filter((g) => g.list.length);
    const more: Link[] = [...FOOTER_NAV, ...LEGAL_NAV].map((n) => ({ key: n.href, href: href(locale, n.href), label: t(locale, n.label) })).filter(take);
    return { main, byGroup, more };
  }, [locale, features, groups]);

  const q = query.trim();
  // A link matches on its own name, or (for a feature) on its description in either language.
  const hayByHref = useMemo(() => new Map(features.map((f) => [f.href, f.hay])), [features]);
  const keep = (l: Link) => !q || matchesQuery(normalize(l.label), q) || matchesQuery(hayByHref.get(l.href) ?? "", q);
  const main = lists.main.filter(keep);
  const byGroup = lists.byGroup.map((g) => ({ ...g, list: g.list.filter(keep) })).filter((g) => g.list.length);
  const more = lists.more.filter(keep);
  const total = main.length + byGroup.reduce((n, g) => n + g.list.length, 0) + more.length;

  const item = (l: Link, cls?: string) => (
    <li key={l.key}>
      <a className={cls} href={l.href} aria-current={!l.href.includes("#") && l.href === here ? "page" : undefined} onClick={onClose}>
        {l.label}
        {l.isNew ? <span className="new-badge">{t(locale, "New")}</span> : null}
      </a>
    </li>
  );

  return (
    <>
      <div className="sn-scrim" data-open={open ? "1" : "0"} onClick={onClose} aria-hidden="true" />
      <aside ref={panel} id="side-nav" className="sn" role="dialog" aria-modal="true" tabIndex={-1} aria-label={t(locale, "Site menu")} data-open={open ? "1" : "0"} inert={!open}>
        <div className="sn-top">
          <a className="logo" href={href(locale, "/")} aria-label={t(locale, "Basis home")} onClick={onClose}>
            Basis<span>.</span>
          </a>
          <button className="sn-close" type="button" onClick={onClose} aria-label={t(locale, "Close navigation")}>
            <svg viewBox="0 0 14 14" width="14" height="14" aria-hidden="true" focusable="false">
              <path d="M1.5 1.5l11 11M12.5 1.5l-11 11" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </button>
        </div>
        <div className="sn-scroll">
          <div className="sn-search">
            <label className="visually-hidden" htmlFor={`${id}-q`}>
              {t(locale, "Search the menu")}
            </label>
            <input
              ref={input}
              id={`${id}-q`}
              type="search"
              value={query}
              autoComplete="off"
              spellCheck={false}
              placeholder={t(locale, "e.g. compare, price, battery")}
              onChange={(e) => setQuery(e.target.value)}
            />
            <p className="sn-count" role="status" aria-live="polite">
              {q ? (total ? total === 1 ? t(locale, "1 result") : t(locale, "{n} results", { n: total }) : t(locale, "Nothing matches that. Try a shorter word.")) : ""}
            </p>
          </div>

          {main.length ? (
            <nav aria-label={t(locale, "Primary navigation")}>
              <ul className="sn-main">{main.map((l) => item(l))}</ul>
            </nav>
          ) : null}

          {byGroup.map((g) => (
            <nav key={g.id} className="sn-group" aria-labelledby={`${id}-${g.id}`}>
              <h2 id={`${id}-${g.id}`}>{g.label}</h2>
              <ul>{g.list.map((l) => item(l))}</ul>
            </nav>
          ))}

          {more.length ? (
            <nav className="sn-group sn-more" aria-labelledby={`${id}-more`}>
              <h2 id={`${id}-more`}>{t(locale, "More on Basis")}</h2>
              <ul>{more.map((l) => item(l))}</ul>
            </nav>
          ) : null}

          {!q ? (
            <a className="sn-all" href={href(locale, "/features/")} onClick={onClose}>
              {t(locale, "See all features")}
            </a>
          ) : null}
        </div>
        <div className="sn-tools">
          {notFound ? (
            <>
              <a className="lang-switch nf-to-ar" href={href("ar", "/")} hrefLang="ar" lang="ar">
                {LOCALE_META.ar.name}
              </a>
              <a className="lang-switch nf-to-en" href={href("en", "/")} hrefLang="en" lang="en">
                {LOCALE_META.en.name}
              </a>
            </>
          ) : (
            <a className="lang-switch" href={otherHref} hrefLang={LOCALE_META[otherLocale].lang} lang={LOCALE_META[otherLocale].lang}>
              {LOCALE_META[otherLocale].name}
            </a>
          )}
          <CountrySwitch />
          <ThemeSwitch />
          <InstallApp />
        </div>
      </aside>
    </>
  );
}
