import { explainerForFactor } from "../data/explainers.ts";
import { arrow, href, t, type Locale } from "../lib/i18n.ts";
import { basisNote, classNote, exclusion, explanation, factorMeaning, factorName, groupName, rubricNote } from "../lib/labels.ts";
import { MIN_COVERAGE, type GroupScore } from "../lib/scoring.ts";
import { formatDate } from "../lib/phones.ts";
import type { FactorKey } from "../lib/types.ts";
import { EvidenceBar } from "./EvidenceBar.tsx";
import { Badge, Meter } from "./Evidence.tsx";
import { FactorProof } from "./Proof.tsx";
import { ReportedLine } from "./Reported.tsx";
import { LtrValue } from "./Term.tsx";
import { Tip } from "./Tip.tsx";

export function ScoreNumber({ group, locale, align }: { group: GroupScore; locale: Locale; align?: "left" | "right" }) {
  const name = groupName(locale, group.id);
  return (
    <Tip
      label={group.score === null ? <span className="na">—</span> : <strong className={group.provisional ? "provisional" : undefined}>{group.score.toFixed(1)}</strong>}
      title={t(locale, "{name} score", { name })}
      plain
      align={align}
      ariaLabel={t(locale, "{name}: {value}. Explain this score", {
        name,
        value:
          group.score === null
            ? t(locale, "not scored")
            : t(locale, group.provisional ? "{s} out of 10, provisional" : "{s} out of 10", { s: group.score.toFixed(1) }),
      })}
    >
      {explanation(locale, group, MIN_COVERAGE)}
    </Tip>
  );
}

export function ScoreGrid({ groups, locale }: { groups: GroupScore[]; locale: Locale }) {
  return (
    <div className="score-grid">
      {groups.map((g, i) => (
        <article className="score" key={g.id}>
          <span>{groupName(locale, g.id)}</span>
          <ScoreNumber group={g} locale={locale} align={i >= groups.length - 2 ? "right" : "left"} />
          <small>
            {g.score === null ? t(locale, "not scored yet") : g.provisional ? t(locale, "/10 · provisional") : t(locale, "/10 · computed")}
            {basisNote(locale, g) ? ` · ${basisNote(locale, g)}` : ""}
          </small>
          <EvidenceBar value={g.coverage} locale={locale} compact />
        </article>
      ))}
    </div>
  );
}

export function CalcPanel({ group, locale }: { group: GroupScore; locale: Locale }) {
  const excluded = group.factors.filter((f) => !f.counted);
  return (
    <div className="calc">
      <p className="detail-label">{t(locale, "How this score was calculated")}</p>
      <p>
        {t(
          locale,
          "Score = sum of (weight × factor rating) ÷ sum of the weights of evidenced factors. Each factor rating comes from a fixed rubric shared by every phone; pending factors are left out of the score and lower evidence coverage instead.",
        )}
      </p>
      <code dir="ltr">{locale === "en" || group.score !== null ? group.formula : t(locale, group.formula)}</code>
      <p>
        {t(locale, "Evidence coverage = evidenced weight ÷ total weight =")}{" "}
        <span dir="ltr">
          {group.factors.filter((f) => f.counted).reduce((s, f) => s + f.baseWeight, 0)} ÷ {group.factors.filter((f) => !f.optional || f.counted).reduce((s, f) => s + f.baseWeight, 0)} ={" "}
          <b>{group.coverage}%</b>
        </span>
      </p>
      <ul>
        {group.factors.map((f) => (
          <li key={f.key}>
            <b>{factorName(locale, f.key)}</b> ({f.optional ? "+" : ""}{f.weight}%): {rubricNote(locale, f.key)}
            {f.classNote ? ` ${classNote(locale, f.classNote)}` : ""}
          </li>
        ))}
      </ul>
      {excluded.length ? (
        <p className="warnline">
          {t(locale, "Excluded:")} {excluded.map((f) => `${factorName(locale, f.key)} — ${exclusion(locale, f.exclusion)}`).join(" · ")}
        </p>
      ) : null}
    </div>
  );
}

/**
 * `slug` is the phone the table belongs to: it lets a pending row show an unverified figure from another site, labelled.
 * On phones each row is a stacked block (.evidence-table in app/pages.css). Changing `display` can drop a table's
 * meaning for screen readers, so the roles are written out.
 */
export function EvidenceTable({ group, locale, slug }: { group: GroupScore; locale: Locale; slug: string }) {
  return (
    <div className="table-wrap" tabIndex={0} role="region" aria-label={t(locale, "{name} evidence table", { name: groupName(locale, group.id) })}>
      <table className="evidence-table" role="table">
        <thead role="rowgroup">
          <tr role="row">
            <th scope="col" role="columnheader">{t(locale, "Factor")}</th>
            <th scope="col" role="columnheader">{t(locale, "Weight")}</th>
            <th scope="col" role="columnheader">{t(locale, "Value")}</th>
            <th scope="col" role="columnheader">{t(locale, "Rating")}</th>
            <th scope="col" role="columnheader">{t(locale, "Evidence")}</th>
            <th scope="col" role="columnheader">{t(locale, "Source")}</th>
          </tr>
        </thead>
        <tbody role="rowgroup">
          {group.factors.map((f) => {
            const e = f.entry;
            return (
              <tr key={f.key} role="row" className={f.counted ? "" : "excluded"}>
                <td role="cell" className="ev-factor">
                  {factorName(locale, f.key)}
                  <small>{factorMeaning(locale, f.key)}</small>
                  <LearnMore k={f.key} locale={locale} />
                </td>
                <td role="cell" className="num ev-weight" data-label={t(locale, "Weight")}>{f.optional ? "+" : ""}{f.weight}%</td>
                <td role="cell" className="ev-value">
                  {e ? <LtrValue text={e.value} locale={locale} /> : t(locale, "Not entered")}
                  {e?.variants?.map((v) => (
                    <span className="variant" key={v.label}>
                      {v.label}: {v.value}
                    </span>
                  ))}
                  {e?.note ? <span className="note">{e.note}</span> : null}
                  <ReportedLine slug={slug} factor={f.key} entry={e} locale={locale} />
                  <FactorProof entry={e} source={f.source} counted={f.counted} locale={locale} />
                </td>
                <td role="cell" className="num ev-rating" data-label={t(locale, "Rating")}>{f.rating === null ? "—" : <span className="rating">{f.rating.toFixed(1)}</span>}</td>
                <td role="cell" className="ev-evidence">
                  <Badge type={f.counted ? e!.evidence : "Data pending"} locale={locale} />
                  {e && !f.counted && e.evidence !== "Data pending" ? <small>{exclusion(locale, f.exclusion)}</small> : null}
                  {e && f.counted ? (
                    <small>
                      {e.reportedBy === "manufacturer"
                        ? t(locale, "Manufacturer-reported")
                        : e.reportedBy === "independent"
                          ? t(locale, "Independently measured")
                          : "Basis"}
                    </small>
                  ) : null}
                </td>
                <td role="cell" className="ev-source" data-label={t(locale, "Source")}>
                  {f.source ? (
                    <>
                      {f.source.url && f.source.status === "verified" ? (
                        <a href={f.source.url} target="_blank" rel="noopener noreferrer">
                          {f.source.name}
                        </a>
                      ) : (
                        <span>
                          {f.source.name} <span className="status-unavail">({t(locale, "unavailable")})</span>
                        </span>
                      )}
                      <small>{formatDate(e?.date ?? null, locale)}</small>
                    </>
                  ) : (
                    "—"
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export function GroupMeter({ group, locale, dark }: { group: GroupScore; locale: Locale; dark?: boolean }) {
  return <Meter value={group.coverage} locale={locale} dark={dark} />;
}

/** A small link from a factor to the explainer that covers it (/learn/<topic>/), when there is one. */
export function LearnMore({ k, locale }: { k: FactorKey; locale: Locale }) {
  const e = explainerForFactor(k);
  if (!e) return null;
  return (
    <a className="learn-more" href={href(locale, `/learn/${e.slug}/`)}>
      {t(locale, "Learn more")} <span aria-hidden="true">{arrow(locale)}</span>
    </a>
  );
}
