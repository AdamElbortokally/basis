import { msg } from "./i18n.ts";
/** Colour themes. Tokens live in app/themes.css; this file only names them and picks one on load. */
export const THEMES = [
  { id: "light", label: msg("Paper"), color: "#f5f3ed" },
  { id: "navy", label: msg("Navy"), color: "#0d1828" },
  { id: "dark", label: msg("Dark"), color: "#121411" },
] as const;

export type Theme = (typeof THEMES)[number]["id"];
/** What the visitor picked: a fixed theme, or "auto" to follow the device's light/dark setting. */
export type ThemeChoice = Theme | "auto";

export const THEME_KEY = "basis-theme";
export const DARK_QUERY = "(prefers-color-scheme: dark)";

const COLORS = Object.fromEntries(THEMES.map((t) => [t.id, t.color]));

/**
 * Inline script that runs before first paint, so the page never flashes the wrong theme.
 * A saved fixed theme wins; anything else (nothing saved, or "auto") follows the device.
 */
export const THEME_INIT = `(function(){var d=document.documentElement,c=${JSON.stringify(COLORS)},t;try{t=localStorage.getItem(${JSON.stringify(THEME_KEY)})}catch(e){}if(!c[t])t=window.matchMedia&&matchMedia(${JSON.stringify(DARK_QUERY)}).matches?"dark":"light";d.dataset.theme=t;d.classList.add("js")})()`;

export function readChoice(): ThemeChoice {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (THEMES.some((t) => t.id === saved)) return saved as Theme;
  } catch {
    // Storage blocked: fall through to auto.
  }
  return "auto";
}

export function saveChoice(choice: ThemeChoice) {
  try {
    localStorage.setItem(THEME_KEY, choice);
  } catch {
    // Storage blocked (private mode): the theme still applies for this page view.
  }
}

/** Auto means Paper on a light device and Dark on a dark one. */
export function resolveTheme(choice: ThemeChoice): Theme {
  if (choice !== "auto") return choice;
  return window.matchMedia?.(DARK_QUERY).matches ? "dark" : "light";
}

export function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", COLORS[theme]);
}
