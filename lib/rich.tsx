import { Fragment, type ReactNode } from "react";
import { t, type Locale } from "./i18n.ts";

/**
 * A translated sentence with elements (links, bold text) placed into it:
 *   rich(locale, "Read the {link} for details.", { link: <a href="/methodology/">{t(locale, "methodology")}</a> })
 * The translation decides where each element goes, so word order can change between languages.
 */
export function rich(locale: Locale, en: string, parts: Record<string, ReactNode>): ReactNode {
  const s = t(locale, en);
  const out: ReactNode[] = [];
  let last = 0;
  for (const m of s.matchAll(/\{(\w+)\}/g)) {
    out.push(s.slice(last, m.index));
    out.push(<Fragment key={`${m[1]}-${m.index}`}>{m[1] in parts ? parts[m[1]] : m[0]}</Fragment>);
    last = (m.index ?? 0) + m[0].length;
  }
  out.push(s.slice(last));
  return out;
}
