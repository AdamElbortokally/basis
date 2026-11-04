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

export function Meter({ value, locale, label = "Evidence coverage", dark = false }: { value: number; locale: Locale; label?: string; dark?: boolean }) {
  const name = t(locale, label);
  return (
    <div className={`meter${dark ? " dark" : ""}`}>
      <span>
        {name}: <b>{value}%</b>
      </span>
      <span className="track" role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={value} aria-label={`${name} ${value}%`}>
        <i style={{ width: `${value}%` }} />
      </span>
    </div>
  );
}
