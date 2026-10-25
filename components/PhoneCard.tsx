import type { PhoneData } from "../lib/types.ts";
import { fullName } from "../lib/names.ts";
import { GROUPS } from "../lib/rubrics.ts";
import { assessmentLabel, scorePhone } from "../lib/scoring.ts";
import { Meter } from "./Evidence.tsx";
import { PhoneIllustration } from "./PhoneIllustration.tsx";
import { Price } from "./Price.tsx";

export function PhoneCard({ phone, compact = false }: { phone: PhoneData; compact?: boolean }) {
  const s = scorePhone(phone, "class");
  return (
    <a href={`/phones/${phone.identity.slug}/`} className="card lift" aria-label={`${fullName(phone)} — open analysis`}>
      <PhoneIllustration phone={phone} size="small" />
      <p className="brandline">{phone.identity.brand}</p>
      <h3>{phone.identity.model}</h3>
      <p className="price">
        <Price phone={phone} withNote={false} />
      </p>
      {!compact ? (
        <p className="assess">
          <b>{s.overall?.toFixed(1) ?? "—"}</b> overall · {assessmentLabel(s.overall, s)}
        </p>
      ) : null}
      <ul aria-label="Top use cases">
        {s.topUseCases.map((c) => (
          <li key={c}>
            {GROUPS[c].name} {s.groups[c].confident?.toFixed(1)}
          </li>
        ))}
      </ul>
      <Meter value={s.coverage} />
    </a>
  );
}
