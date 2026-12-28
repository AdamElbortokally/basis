import { areaReasons } from "../lib/area-answers.ts";
import { t, type Locale } from "../lib/i18n.ts";
import { basisNote, factorName, groupName } from "../lib/labels.ts";
import type { GroupScore, ScoredFactor } from "../lib/scoring.ts";
import { LtrValue } from "./Term.tsx";

/**
 * Phones only (app/pages.css): the five area scores right under the verdict, each with the counted facts that help and
 * hurt it most. A row links to that area's full section, which sits in a closed fold further down and opens by itself.
 * A score that rests on few facts is greyed and says how many it has, so it can't look as sure as a tested one.
 */
export function AreaAnswers({ groups, locale }: { groups: GroupScore[]; locale: Locale }) {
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
    <ul className="area-answers" aria-label={t(locale, "Five computed scores")}>
      {groups.map((g) => {
        const { helps, hurts } = areaReasons(g);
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
              {helps ? (
                <small>
                  <em>{t(locale, "Raises the score:")}</em> {fact(helps)} · {mark(helps)}
                </small>
              ) : null}
              {hurts ? (
                <small className="aa-hurts">
                  <em>{t(locale, "Lowers the score:")}</em> {fact(hurts)} · {mark(hurts)}
                </small>
              ) : null}
            </a>
          </li>
        );
      })}
    </ul>
  );
}
