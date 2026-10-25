"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { NAV } from "../lib/site.ts";
import { CurrencySwitch } from "./CurrencySwitch.tsx";
import { ThemeSwitch } from "./ThemeSwitch.tsx";

export function Header() {
  const [open, setOpen] = useState(false);
  const path = usePathname() || "/";
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    document.body.classList.toggle("nav-open", open);
  }, [open]);
  return (
    <header className="site-header">
      <a className="logo" href="/" aria-label="Basis home">
        Basis<span>.</span>
      </a>
      <nav id="main-nav" className="desktop-nav" aria-label="Primary navigation">
        {NAV.map((n) => (
          <a key={n.href} href={n.href} aria-current={path.includes(n.href) ? "page" : undefined}>
            {n.label}
          </a>
        ))}
      </nav>
      <div className="header-tools">
        <CurrencySwitch />
        <ThemeSwitch />
        <button
          className="menu-button"
          type="button"
          aria-label={open ? "Close navigation" : "Open navigation"}
          aria-expanded={open}
          aria-controls="main-nav"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? "Close" : "Menu"}
        </button>
      </div>
    </header>
  );
}
