import { Fragment } from "react";
import type { ReactNode } from "react";
import { glossaryById } from "../data/glossary.ts";
import { href, t, type Locale } from "../lib/i18n.ts";
import { Tip } from "./Tip.tsx";

export function Term({ id, locale, children }: { id: string; locale: Locale; children?: ReactNode }) {
  const g = glossaryById[id];
  if (!g) return <>{children}</>;
  return (
    <Tip label={children ?? g.term} title={g.full ? `${g.term} — ${t(locale, g.full)}` : g.term}>
      {t(locale, g.definition)} <em>{t(locale, "Why you care:")}</em> {t(locale, g.whyYouCare)}
      <br />
      <a href={href(locale, `/glossary/#${g.id}`)}>{t(locale, "Open in glossary")}</a>
    </Tip>
  );
}

// Patterns that auto-link glossary terms inside analysis text.
const PATTERNS: [RegExp, string][] = [
  [/\bLTPO\b/, "ltpo"],
  [/\bOIS\b/, "ois"],
  [/\bperiscope\b/i, "periscope"],
  [/\bvapou?r[- ]chamber\b/i, "vapor-chamber"],
  [/غرفة تبخير|غرفة بخار/, "vapor-chamber"],
  [/تيليفوتو بيريسكوبي|عدسة بيريسكوب|بيريسكوب/, "periscope"],
  [/\bUFS(?: ?\d(?:\.\d)?)?\b/, "ufs"],
  [/\bLPDDR\w*\b/, "lpddr"],
  [/\bSoC\b/, "soc"],
  [/\bISP\b/, "isp"],
  [/\bProRes(?: RAW)?\b/, "prores"],
  [/\bHDR\b/, "hdr"],
  [/\bOLED\b/, "oled"],
  [/\beSIM\b/, "esim"],
  [/\blog (?:video|profile|recording|footage)\b/i, "log"],
];

/** Renders text with the first occurrence of each glossary term as a tooltip. */
export function TermText({ text, locale }: { text: string; locale: Locale }) {
  type Hit = { start: number; end: number; id: string };
  const hits: Hit[] = [];
  for (const [re, id] of PATTERNS) {
    const m = re.exec(text);
    if (m && !hits.some((h) => m.index < h.end && m.index + m[0].length > h.start))
      hits.push({ start: m.index, end: m.index + m[0].length, id });
  }
  if (!hits.length) return <>{text}</>;
  hits.sort((a, b) => a.start - b.start);
  const out: ReactNode[] = [];
  let pos = 0;
  hits.forEach((h, i) => {
    out.push(<Fragment key={`t${i}`}>{text.slice(pos, h.start)}</Fragment>);
    out.push(
      <Term key={`g${i}`} id={h.id} locale={locale}>
        {text.slice(h.start, h.end)}
      </Term>,
    );
    pos = h.end;
  });
  out.push(<Fragment key="end">{text.slice(pos)}</Fragment>);
  return <>{out}</>;
}
