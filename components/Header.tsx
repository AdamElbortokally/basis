"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { LOCALE_META, href, otherPath, t } from "../lib/i18n.ts";
import { useLocale } from "../lib/locale.tsx";
import { NAV } from "../lib/site.ts";
import type { FeatureGroupId, FeatureItem } from "../lib/features.ts";
import { ExploreMenu } from "./ExploreMenu.tsx";
import { CountrySwitch } from "./CountrySwitch.tsx";
import { ThemeSwitch } from "./ThemeSwitch.tsx";

export function Header({ features, groups }: { features: FeatureItem[]; groups: { id: FeatureGroupId; label: string; intro: string }[] }) {
  const locale = useLocale();
  const [open, setOpen] = useState(false);
  const path = usePathname() || "/";
  const other = otherPath(path);
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    document.body.classList.toggle("nav-open", open);
  }, [open]);
  return (
    <header className="site-header">
      <a className="logo" href={href(locale, "/")} aria-label={t(locale, "Basis home")}>
        Basis<span>.</span>
      </a>
      <nav id="main-nav" className="desktop-nav" aria-label={t(locale, "Primary navigation")}>
        {NAV.map((n) => (
          <a key={n.href} href={href(locale, n.href)} aria-current={path.includes(n.href) ? "page" : undefined}>
            {t(locale, n.label)}
          </a>
        ))}
        <ExploreMenu items={features} groups={groups} onNavigate={() => setOpen(false)} />
      </nav>
      <div className="header-tools">
        <a className="lang-switch" href={other.path} hrefLang={LOCALE_META[other.locale].lang} lang={LOCALE_META[other.locale].lang}>
          {LOCALE_META[other.locale].name}
        </a>
        <CountrySwitch />
        <ThemeSwitch />
        <button
          className="menu-button"
          type="button"
          aria-label={open ? t(locale, "Close navigation") : t(locale, "Open navigation")}
          aria-expanded={open}
          aria-controls="main-nav"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? t(locale, "Close") : t(locale, "Menu")}
        </button>
      </div>
    </header>
  );
}
