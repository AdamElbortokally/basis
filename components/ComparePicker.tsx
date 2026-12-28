"use client";

import { href, t, type Locale } from "../lib/i18n.ts";
import { useLocale } from "../lib/locale.tsx";
import { PhoneOptions, type PhoneOption } from "./PhoneOptions.tsx";

/** Two phone selects for the live comparison. */
export function PhoneSelects({
  options,
  a,
  b,
  onChange,
}: {
  options: PhoneOption[];
  a: string;
  b: string;
  onChange: (a: string, b: string) => void;
}) {
  const locale = useLocale();
  return (
    <>
      <label>
        {t(locale, "First phone")}
        <select value={a} onChange={(e) => onChange(e.target.value, b)}>
          <PhoneOptions phones={options} />
        </select>
      </label>
      <button
        type="button"
        className="vs swap"
        onClick={() => onChange(b, a)}
        aria-label={t(locale, "Swap the two phones")}
        title={t(locale, "Swap")}
      >
        {t(locale, "vs")} ⇄
      </button>
      <label>
        {t(locale, "Second phone")}
        <select value={b} onChange={(e) => onChange(a, e.target.value)}>
          <PhoneOptions phones={options} />
        </select>
      </label>
    </>
  );
}

/**
 * Address of the live comparison for two phones (or three, with `c`), worked out from where we are now so it works
 * on any host or sub-path.
 */
export function compareHref(a: string, b: string, locale: Locale = "en", c?: string) {
  const query = `?a=${encodeURIComponent(a)}&b=${encodeURIComponent(b)}${c ? `&c=${encodeURIComponent(c)}` : ""}`;
  // During the static build there is no browser: use the plain site path.
  if (typeof window === "undefined") return `${href(locale, "/compare/")}${query}`;
  const path = window.location.pathname;
  const i = path.lastIndexOf("/compare/");
  const base = i >= 0 ? path.slice(0, i + "/compare/".length) : path.replace(/[^/]*$/, "") + "compare/";
  const portable = /\.html$/.test(path); // the single-folder "portable" build links to index.html files
  return `${base}${portable ? "index.html" : ""}${query}`;
}
