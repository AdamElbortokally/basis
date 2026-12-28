import { areaReasons } from "../lib/area-answers.ts";
import { areaLine } from "../lib/area-line.ts";
import { t, type Locale } from "../lib/i18n.ts";
import { basisNote, factorName, groupName } from "../lib/labels.ts";
import type { GroupScore, ScoredFactor } from "../lib/scoring.ts";
import { LtrValue } from "./Term.tsx";

/**
 * Phones only (app/pages.css): the five area scores right under the verdict, each with one plain line about the counted
 * facts that move it most. A row links to that area's full section, which sits in a closed fold further down and opens by
 * itself; the same facts with test names and ratings are at the top of it (AreaFacts).
 * A score that rests on few facts is greyed and says how many it has, so it can't look as sure as a tested one.
 */
export function AreaAnswers({ groups, locale }: { groups: GroupScore[]; locale: Locale }) {
  return (
    <ul className="area-answers" aria-label={t(locale, "Five computed scores")}>
      {groups.map((g) => {
        const few = basisNote(locale, g);
        return (
          <li key={g.id} className={few ? "few" : undefined}>
            <a href={`#${g.id}`}>
              <b>{groupName(locale, g.id)}</b>
              <strong>{g.score === null ? "—" : g.score.toFixed(1)}</strong>
              {g.score === null ? <small className="aa-few">{t(locale, "not scored yet")}</small> : null}
              {few ? <small className="aa-few">{g.provisional ? `${t(locale, "provisional")} · ${few}` : few}</small> : null}
              <span className="aa-bar" aria-hidden="true">
                <i style={{ width: `${(g.score ?? 0) * 10}%` }} />
              </span>
              <small className="aa-line">{areaLine(g, locale)}</small>
            </a>
          </li>
        );
      })}
    </ul>
  );
}

/** Phones only: the facts behind an area's short line, in full, at the top of the section the line opens. */
export function AreaFacts({ group, locale }: { group: GroupScore; locale: Locale }) {
  const { helps, hurts } = areaReasons(group);
  if (!helps && !hurts) return null;
  const fact = (f: ScoredFactor) => {
    const claim = f.entry!.evidence === "Manufacturer claim" && !/claim|ادعاء/.test(f.entry!.value);
    return (
      <>
        {factorName(locale, f.key)}: <LtrValue text={f.entry!.value} locale={locale} />
        {claim ? ` (${t(locale, "Manufacturer claim")})` : ""}
      </>
    );
  };
  // The fact's own rating, so "lowers" reads as what it is: a low mark on the scale, not a fault of the phone.
  const mark = (f: ScoredFactor) => <bdi className="aa-mark">{(f.rating as number).toFixed(1)}/10</bdi>;
  return (
    <div className="area-facts">
      {helps ? (
        <p>
          <b>{t(locale, "Raises the score:")}</b> {fact(helps)} · {mark(helps)}
        </p>
      ) : null}
      {hurts ? (
        <p className="aa-hurts">
          <b>{t(locale, "Lowers the score:")}</b> {fact(hurts)} · {mark(hurts)}
        </p>
      ) : null}
    </div>
  );
}
