// Languages. English is the source of truth: every Arabic string is a translation of an English one,
// keyed by the English text itself, so the English stays readable inline in the code.
//
//   t(locale, "Compare by what changes for you.")
//   t(locale, "{n} phones on Basis", { n: 45 })
//
// Arabic text keeps Western digits, so scripts/validate.ts can check that every number in a translation
// matches the English (a translation must never change a figure). A missing translation falls back to
// English and fails validation; see scripts/check-i18n.ts.
import { AR } from "./i18n-ar.ts";

export const LOCALES = ["en", "ar"] as const;
export type Locale = (typeof LOCALES)[number];

export const LOCALE_META: Record<Locale, { lang: string; dir: "ltr" | "rtl"; name: string; prefix: string }> = {
  en: { lang: "en", dir: "ltr", name: "English", prefix: "" },
  ar: { lang: "ar", dir: "rtl", name: "العربية", prefix: "/ar" },
};

type Vars = Record<string, string | number>;

const fill = (s: string, vars?: Vars) =>
  vars ? s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? (typeof vars[k] === "number" ? (vars[k] as number).toLocaleString("en-US") : String(vars[k])) : m)) : s;

/** A UI string in the page's language. Unknown keys fall back to English. */
export function t(locale: Locale, en: string, vars?: Vars): string {
  return fill(locale === "ar" ? (AR[en] ?? en) : en, vars);
}

/**
 * Marks an English string kept in a list or constant as translatable, so scripts/i18n-keys.ts finds it
 * and the build checks it has Arabic. Returns the string unchanged; translate it with t() where shown.
 */
export const msg = (en: string) => en as Msg;

declare const msgBrand: unique symbol;
/** A string that went through msg(). pageMeta's table asks for this type, so a page title can't skip the Arabic check. */
export type Msg = string & { readonly [msgBrand]: true };

/** Whether an Arabic translation exists for this English string. */
export const hasAr = (en: string) => en in AR;

/** A site path in the given language: "/phones/" → "/ar/phones/". */
export function href(locale: Locale, path: string): string {
  if (!path.startsWith("/") || path.startsWith("//")) return path;
  return locale === "ar" ? (path === "/" ? "/ar/" : `/ar${path}`) : path;
}

/** The same page in the other language, from a path in either language. */
export function otherPath(path: string): { locale: Locale; path: string } {
  if (path === "/ar" || path === "/ar/" || path.startsWith("/ar/")) return { locale: "en", path: path.replace(/^\/ar(?=\/|$)/, "") || "/" };
  return { locale: "ar", path: href("ar", path) };
}

/** "→" reads the other way in Arabic. */
export const arrow = (locale: Locale) => (locale === "ar" ? "←" : "→");
