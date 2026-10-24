/** Colour themes. Tokens live in app/themes.css; this file only names them and picks one on load. */
export const THEMES = [
  { id: "light", label: "Paper", color: "#f5f3ed" },
  { id: "dark", label: "Dark", color: "#121411" },
  { id: "navy", label: "Navy", color: "#0d1828" },
] as const;

export type Theme = (typeof THEMES)[number]["id"];

export const THEME_KEY = "basis-theme";

const COLORS = Object.fromEntries(THEMES.map((t) => [t.id, t.color]));

/**
 * Inline script that runs before first paint, so the page never flashes the wrong theme.
 * A saved choice wins; otherwise follow the system's dark-mode setting.
 */
export const THEME_INIT = `(function(){var d=document.documentElement,c=${JSON.stringify(COLORS)},t;try{t=localStorage.getItem(${JSON.stringify(THEME_KEY)})}catch(e){}if(!c[t])t=window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";d.dataset.theme=t})()`;

export function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", COLORS[theme]);
}
