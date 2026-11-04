import { t, type Locale } from "../lib/i18n.ts";
import type { EvidenceType } from "../lib/types.ts";
import { EVIDENCE_TYPES } from "../lib/types.ts";

const CLASS: Record<EvidenceType, string> = {
  "Official specification": "official",
  "Manufacturer claim": "claim",
  "Independent measurement": "measured",
  "Independent report": "reported",
  "Basis analysis": "analysis",
  "Confirmed absent": "absent",
  "Data pending": "pending",
};

export function Badge({ type, locale }: { type: EvidenceType; locale: Locale }) {
  return <span className={`badge ${CLASS[type]}`}>{t(locale, type)}</span>;
}

export function EvidenceLegend({ locale }: { locale: Locale }) {
  return (
    <div className="legend" aria-label={t(locale, "Evidence types")}>
      {EVIDENCE_TYPES.map((x) => (
        <Badge key={x} type={x} locale={locale} />
      ))}
    </div>
  );
}

/**
 * The evidence-fill convention for bars: solid = the verified share, hatched = the pending / unverified
 * share. Use this (or the `.ev-bar > .ev-solid + .ev-hatch` classes in globals.css) for any bar that shows
 * evidence coverage, so every visual reads the same. `coverage` is 0 to 100.
 */
export function EvidenceBar({ coverage, locale, label = "Evidence coverage", className = "" }: { coverage: number; locale: Locale; label?: string; className?: string }) {
  const name = t(locale, label);
  const v = Math.max(0, Math.min(100, Math.round(coverage)));
  return (
    <span className={`ev-bar ${className}`.trim()} role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={v} aria-label={`${name} ${v}%`}>
      <i className="ev-solid" style={{ width: `${v}%` }} />
      <i className="ev-hatch" style={{ width: `${100 - v}%` }} />
    </span>
  );
}

export function Meter({ value, locale, label = "Evidence coverage", dark = false }: { value: number; locale: Locale; label?: string; dark?: boolean }) {
  const name = t(locale, label);
  return (
    <div className={`meter${dark ? " dark" : ""}`}>
      <span>
        {name}: <b>{value}%</b>
      </span>
      <EvidenceBar coverage={value} locale={locale} label={label} className="track" />
    </div>
  );
}
