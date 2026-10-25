import type { EvidenceType } from "../lib/types.ts";
import { EVIDENCE_TYPES } from "../lib/types.ts";

const CLASS: Record<EvidenceType, string> = {
  "Official specification": "official",
  "Manufacturer claim": "claim",
  "Independent measurement": "measured",
  "Independent report": "reported",
  "Basis analysis": "analysis",
  "Data pending": "pending",
};

export function Badge({ type }: { type: EvidenceType }) {
  return <span className={`badge ${CLASS[type]}`}>{type}</span>;
}

export function EvidenceLegend() {
  return (
    <div className="legend" aria-label="Evidence types">
      {EVIDENCE_TYPES.map((t) => (
        <Badge key={t} type={t} />
      ))}
    </div>
  );
}

export function Meter({ value, label = "Evidence coverage", dark = false }: { value: number; label?: string; dark?: boolean }) {
  return (
    <div className={`meter${dark ? " dark" : ""}`}>
      <span>
        {label}: <b>{value}%</b>
      </span>
      <span className="track" role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={value} aria-label={`${label} ${value}%`}>
        <i style={{ width: `${value}%` }} />
      </span>
    </div>
  );
}
