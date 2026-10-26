import { href, t, type Locale } from "../lib/i18n.ts";
import { assessment, groupName } from "../lib/labels.ts";
import { localizePhone } from "../lib/localize.ts";
import { fullName } from "../lib/names.ts";
import { scorePhone } from "../lib/scoring.ts";
import type { PhoneData } from "../lib/types.ts";
import { Meter } from "./Evidence.tsx";
import { PhoneIllustration } from "./PhoneIllustration.tsx";
import { Price } from "./Price.tsx";

export function PhoneCard({ phone: source, locale, compact = false }: { phone: PhoneData; locale: Locale; compact?: boolean }) {
  const phone = localizePhone(source, locale);
  const s = scorePhone(phone, "class");
  return (
    <a
      href={href(locale, `/phones/${phone.identity.slug}/`)}
      className="card lift"
      aria-label={t(locale, "{name} — open analysis", { name: fullName(phone) })}
    >
      <PhoneIllustration phone={phone} locale={locale} size="small" />
      <p className="brandline">{phone.identity.brand}</p>
      <h3>{phone.identity.model}</h3>
      <p className="price">
        <Price phone={phone} withNote={false} />
      </p>
      {!compact ? (
        <p className="assess">
          <b>{s.overall?.toFixed(1) ?? "—"}</b> {t(locale, "overall")} · {assessment(locale, s.overall, s)}
        </p>
      ) : null}
      <ul aria-label={t(locale, "Top use cases")}>
        {s.topUseCases.map((c) => (
          <li key={c}>
            {groupName(locale, c)} {s.groups[c].confident?.toFixed(1)}
          </li>
        ))}
      </ul>
      <Meter value={s.coverage} locale={locale} />
    </a>
  );
}
