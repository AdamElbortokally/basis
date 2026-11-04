import { t, type Locale } from "../lib/i18n.ts";
import { formatDate, formatMonth } from "../lib/phones.ts";
import type { FactorEntry, Source } from "../lib/types.ts";
import { Badge } from "./Evidence.tsx";

/*
 * "Show me the proof" mode on phone pages. One native checkbox (ProofToggle) switches every .proof line on
 * (CSS `:root:has(#proof-toggle:checked) .proof`), so it works without JavaScript, stores nothing and never
 * changes a number: the lines only repeat the evidence type, source, address and date that are already
 * recorded for the value they sit under. Off by default (the lines are display:none, so hidden from
 * assistive technology too).
 */

export function ProofToggle({ locale }: { locale: Locale }) {
  return (
    <div className="proof-bar section-shell">
      <input type="checkbox" id="proof-toggle" className="proof-toggle" />
      <label htmlFor="proof-toggle">
        <span className="proof-switch" aria-hidden="true" />
        {t(locale, "Show me the proof")}
      </label>
      <p className="proof-help">
        {t(locale, "Adds the evidence type, source, address and date under every value in the score tables and specifications. Nothing is saved, and no number changes.")}
      </p>
    </div>
  );
}

function SourceBits({ source, locale }: { source: Source | null | undefined; locale: Locale }) {
  if (!source) return <span>{t(locale, "no source recorded")}</span>;
  const live = source.url && source.status === "verified";
  return (
    <>
      <span>
        <b>{t(locale, "Source")}:</b> {source.name}
        {source.publisher && !source.name.includes(source.publisher) ? ` (${source.publisher})` : ""}
      </span>
      {live ? (
        <a className="proof-url" dir="ltr" href={source.url!} target="_blank" rel="noopener noreferrer">
          {source.url}
        </a>
      ) : (
        <span className="status-unavail">({t(locale, "unavailable")})</span>
      )}
    </>
  );
}

/** Under a factor's value in a score table: evidence type, who reported it, source, address, date. */
export function FactorProof({ entry, source, counted, locale }: { entry: FactorEntry | null | undefined; source: Source | null | undefined; counted: boolean; locale: Locale }) {
  if (!entry) {
    return (
      <span className="proof">
        <Badge type="Data pending" locale={locale} />
        <span>{t(locale, "Not entered")}</span>
      </span>
    );
  }
  const by = entry.reportedBy === "manufacturer" ? t(locale, "Manufacturer-reported") : entry.reportedBy === "independent" ? t(locale, "Independently measured") : "Basis";
  return (
    <span className="proof">
      <Badge type={entry.evidence} locale={locale} />
      {entry.evidence !== "Data pending" ? <span>{by}</span> : null}
      {!counted && entry.evidence !== "Data pending" ? <span>{t(locale, "Shown, not counted in the score")}</span> : null}
      <SourceBits source={source} locale={locale} />
      <span>
        <b>{t(locale, "Date")}:</b> {formatDate(entry.date, locale)}
      </span>
    </span>
  );
}

/** Under a row of the full specifications table: source, address and the month it was checked. */
export function SpecProof({ source, locale }: { source: Source | null | undefined; locale: Locale }) {
  return (
    <span className="proof">
      <SourceBits source={source} locale={locale} />
      {source?.accessed ? (
        <span>
          <b>{t(locale, "Checked")}:</b> {formatMonth(source.accessed, locale)}
        </span>
      ) : null}
    </span>
  );
}
