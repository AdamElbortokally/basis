"use client";

import { useEffect, useState } from "react";
import { THEMES, THEME_KEY, applyTheme, type Theme } from "../lib/theme.ts";

/** Three swatches in the header: Paper, Dark, Navy. The choice is remembered on this device. */
export function ThemeSwitch() {
  // Unknown until mounted: the inline script in <head> already set the theme before paint.
  const [theme, setTheme] = useState<Theme | null>(null);
  useEffect(() => {
    const current = document.documentElement.dataset.theme as Theme | undefined;
    const t = THEMES.some((x) => x.id === current) ? (current as Theme) : "light";
    applyTheme(t);
    setTheme(t);
  }, []);

  function choose(t: Theme) {
    applyTheme(t);
    setTheme(t);
    try {
      localStorage.setItem(THEME_KEY, t);
    } catch {
      // Storage blocked (private mode): the theme still applies for this page view.
    }
  }

  return (
    <div className="theme-switch" role="group" aria-label="Colour theme">
      {THEMES.map((t) => (
        <button
          key={t.id}
          type="button"
          className={`swatch swatch-${t.id}`}
          aria-pressed={theme === t.id}
          aria-label={`${t.label} theme`}
          title={`${t.label} theme`}
          onClick={() => choose(t.id)}
        />
      ))}
    </div>
  );
}
