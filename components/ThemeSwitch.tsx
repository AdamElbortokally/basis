"use client";

import { useEffect, useState } from "react";
import { msg, t } from "../lib/i18n.ts";
import { useLocale } from "../lib/locale.tsx";
import { DARK_QUERY, THEMES, applyTheme, readChoice, resolveTheme, saveChoice, type ThemeChoice } from "../lib/theme.ts";

const OPTIONS: { id: ThemeChoice; label: string; title: string }[] = [
  { id: "auto", label: msg("Auto"), title: msg("Auto theme: follows your device's light or dark setting") },
  ...THEMES.map((t) => ({ id: t.id, label: t.label, title: `${t.label} theme` })),
];

/** Header swatches: Auto, Paper, Navy, Dark. The choice is remembered on this device. */
export function ThemeSwitch() {
  const locale = useLocale();
  // Unknown until mounted: the inline script in <head> already set the theme before paint.
  const [choice, setChoice] = useState<ThemeChoice | null>(null);

  useEffect(() => {
    setChoice(readChoice());
  }, []);

  // Apply the choice, and while on Auto keep following the device if its setting changes.
  useEffect(() => {
    if (choice === null) return;
    applyTheme(resolveTheme(choice));
    if (choice !== "auto" || !window.matchMedia) return;
    const mq = window.matchMedia(DARK_QUERY);
    const follow = () => applyTheme(resolveTheme("auto"));
    mq.addEventListener("change", follow);
    return () => mq.removeEventListener("change", follow);
  }, [choice]);

  function choose(c: ThemeChoice) {
    saveChoice(c);
    setChoice(c);
  }

  return (
    <div className="theme-switch" role="group" aria-label={t(locale, "Colour theme")}>
      {OPTIONS.map((o) => (
        <button
          key={o.id}
          type="button"
          className={`swatch swatch-${o.id}`}
          aria-pressed={choice === o.id}
          aria-label={o.label === "Auto" ? t(locale, "Auto theme (follow device)") : t(locale, "{name} theme", { name: t(locale, o.label) })}
          title={o.id === "auto" ? t(locale, o.title) : t(locale, "{name} theme", { name: t(locale, o.label) })}
          onClick={() => choose(o.id)}
        />
      ))}
    </div>
  );
}
