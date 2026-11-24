"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { href, t } from "../lib/i18n.ts";
import { useLocale } from "../lib/locale.tsx";
import type { FeatureGroupId, FeatureItem } from "../lib/features.ts";
import { SideNav } from "./SideNav.tsx";

/**
 * The top bar holds the name and one button, nothing else. Every link, the language, the country and the
 * theme live in the side menu (SideNav), which slides in from the start edge. Without JavaScript the button
 * is a plain link to the /features/ page, which lists everything.
 */
export function Header({ features, groups, notFound = false, extra }: { features: FeatureItem[]; groups: { id: FeatureGroupId; label: string; intro: string }[]; notFound?: boolean; extra?: ReactNode }) {
  const locale = useLocale();
  const [open, setOpen] = useState(false);
  const [byKeyboard, setByKeyboard] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const path = usePathname() || "/";
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    document.body.classList.toggle("sn-open", open);
    return () => document.body.classList.remove("sn-open");
  }, [open]);
  return (
    <>
      <header className="site-header">
        <a className="logo" href={href(locale, "/")} aria-label={t(locale, "Basis home")}>
          Basis<span>.</span>
        </a>
        {extra ? <span className="header-tools">{extra}</span> : null}
        <a className="sn-nojs" href={href(locale, "/features/")}>
          {t(locale, "Menu")}
        </a>
        <button
          ref={button}
          className="sn-trigger"
          type="button"
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls="side-nav"
          onClick={(e) => {
            setByKeyboard(e.detail === 0);
            setOpen(true);
          }}
        >
          <svg viewBox="0 0 20 12" width="20" height="12" aria-hidden="true" focusable="false">
            <path d="M1 1.5h18M1 10.5h11" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
          <span>{t(locale, "Menu")}</span>
        </button>
      </header>
      <SideNav
        features={features}
        groups={groups}
        open={open}
        focusSearch={byKeyboard}
        notFound={notFound}
        onClose={() => {
          setOpen(false);
          button.current?.focus();
        }}
      />
    </>
  );
}
