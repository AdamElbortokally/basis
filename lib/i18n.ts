// Languages. English is the source of truth: every Arabic string is a translation of an English one,
// keyed by the English text itself, so the English stays readable inline in the code.
//
//   t(locale, "Compare by what changes for you")
//   t(locale, "{n} phones on Basis", { n: 45 })
//
// Arabic text keeps Western digits, so scripts/validate.ts can check that every number in a translation
// matches the English (a translation must never change a figure). A missing translation falls back to
// English and fails validation; see scripts/check-i18n.ts.
import { ltrFigures } from "./bidi.ts";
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

const marked = new Map<string, string>();

/**
 * A UI string in the page's language. Unknown keys fall back to English. Figures in Arabic carry invisible marks that
 * keep them left to right (lib/bidi.ts), so use tPlain for anything that is not visible page text: titles, feeds, pictures, questions sent on.
 */
export function t(locale: Locale, en: string, vars?: Vars): string {
  if (locale !== "ar") return tPlain(locale, en, vars);
  if (vars) return ltrFigures(tPlain(locale, en, vars));
  let s = marked.get(en);
  if (s === undefined) marked.set(en, (s = ltrFigures(tPlain(locale, en))));
  return s;
}

export function tPlain(locale: Locale, en: string, vars?: Vars): string {
  if (locale !== "ar") return fill(en, vars);
  const ar = AR[en] ?? en;
  if (!vars) return ar;
  // Numbers first, so only counts Basis fills in are reworded, never text inside another value (such as a quoted listing).
  const counts = Object.fromEntries(Object.entries(vars).filter(([, v]) => typeof v === "number" || /^\d[\d,]*$/.test(v)));
  return fill(countAr(fill(ar, counts)), vars);
}

/** The counted nouns Arabic strings use after a number: [one, two (subject), two (after a preposition or noun), 11 to 99, whole hundreds]. */
const COUNTED: Record<string, [string, string, string, string, string]> = {
  "هواتف": ["هاتف واحد", "هاتفان", "هاتفين", "هاتفًا", "هاتف"],
  "عوامل": ["عامل واحد", "عاملان", "عاملين", "عاملًا", "عامل"],
  "مجالات": ["مجال واحد", "مجالان", "مجالين", "مجالًا", "مجال"],
  "سنوات": ["سنة واحدة", "سنتان", "سنتين", "سنة", "سنة"],
  "ساعات": ["ساعة واحدة", "ساعتان", "ساعتين", "ساعة", "ساعة"],
  "نقاط": ["نقطة واحدة", "نقطتان", "نقطتين", "نقطة", "نقطة"],
  "أشهر": ["شهر واحد", "شهران", "شهرين", "شهرًا", "شهر"],
  "دقائق": ["دقيقة واحدة", "دقيقتان", "دقيقتين", "دقيقة", "دقيقة"],
};
const COUNT_RE = new RegExp(`(^|[^\\d.,/:–-])(لـ |(?:من|في|على|درجات|يمتد|تشمل) )?(\\d[\\d,]*) (${Object.keys(COUNTED).join("|")})(?![\\u0600-\\u06FF])`, "g");
/** Some strings are written with the 11-to-99 form instead, a few with an adjective that has to agree. */
const FEW: Record<string, string> = { "هاتفًا": "هواتف", "عاملًا": "عوامل", "مجالًا": "مجالات" };
const FEW_ADJ: Record<string, string> = { "مطابقًا": "مطابقة", "مصنّفًا": "مصنّفة" };
/** The same adjectives after a whole hundred (and 101, 102), where the noun is singular: "102 هاتف مصنّف". */
const HUNDRED_ADJ: Record<string, string> = { "مطابقًا": "مطابق", "مصنّفًا": "مصنّف" };
const FEW_RE = new RegExp(`(^|[^\\d.,/:–-])(\\d[\\d,]*) (${Object.keys(FEW).join("|")})(?: (${Object.keys(FEW_ADJ).join("|")}))?(?![\\u0600-\\u06FF])`, "g");

/**
 * Arabic nouns change with the number before them: "3 هواتف" but "45 هاتفًا", "عاملين" for two. Translations are written
 * with the 3-to-10 plural; this puts the right form in once the number is known. The number itself never changes.
 */
export function countAr(s: string): string {
  return s.replace(COUNT_RE, (_m, before: string, prep: string | undefined, num: string, noun: string) => {
    const n = Number(num.replace(/,/g, ""));
    const [one, two, twoAfter, many, hundreds] = COUNTED[noun];
    const lead = (word: string) => before + (prep === "لـ " ? "ل" : (prep ?? "")) + word;
    if (n === 1) return lead(one);
    if (n === 2) return lead(prep ? twoAfter : two);
    const r = n % 100;
    return before + (prep ?? "") + `${num} ${r >= 3 && r <= 10 ? noun : r >= 11 ? many : hundreds}`;
  }).replace(FEW_RE, (whole, before: string, num: string, noun: string, adj: string | undefined) => {
    const n = Number(num.replace(/,/g, ""));
    const r = n % 100;
    if (n >= 100 && r <= 2) return `${before}${num} ${COUNTED[FEW[noun]][4]}${adj ? ` ${HUNDRED_ADJ[adj]}` : ""}`;
    return r >= 3 && r <= 10 ? `${before}${num} ${FEW[noun]}${adj ? ` ${FEW_ADJ[adj]}` : ""}` : whole;
  });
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
