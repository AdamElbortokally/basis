// Evidence-texture bar: solid fill = share of the score's weight that has evidence, hatched = the pending share.
// The numbers come from GroupScore.coverage / PhoneScore.coverage (lib/scoring.ts); nothing is recomputed here.
import { t, type Locale } from "../lib/i18n.ts";

export function EvidenceBar({ value, locale, label = "Evidence coverage", compact = false }: { value: number; locale: Locale; label?: string; compact?: boolean }) {
  const name = t(locale, label);
  const pending = 100 - value;
  return (
    <div className={`evbar${compact ? " compact" : ""}`}>
      <span className="evbar-label">
        {name}: <b>{value}%</b>
      </span>
      <span
        className="evbar-track"
        role="meter"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={value}
        aria-label={`${name} ${value}%. ${t(locale, "Evidenced {c}%, pending {p}%", { c: value, p: pending })}`}
      >
        <i className="evbar-solid" style={{ width: `${value}%` }} />
        <i className="evbar-hatch" style={{ width: `${pending}%` }} />
      </span>
    </div>
  );
}
