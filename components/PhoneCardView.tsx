import { href, t, type Locale } from "../lib/i18n.ts";
import { assessment, groupName, scaleLabel } from "../lib/labels.ts";
import { fullName } from "../lib/names.ts";
import { scorePhone } from "../lib/scoring.ts";
import type { PhoneData } from "../lib/types.ts";
import { EvidenceBar } from "./EvidenceBar.tsx";
import { Fingerprint } from "./Fingerprint.tsx";
import { PhoneIllustration } from "./PhoneIllustration.tsx";
import { Price } from "./Price.tsx";

/** The card itself. `phone` must already be in the page's language; PhoneCard does that for server pages. */
export function PhoneCardView({ phone, locale, compact = false, best = false }: { phone: PhoneData; locale: Locale; compact?: boolean; best?: boolean }) {
  const s = scorePhone(phone, "class");
  return (
    <a
      href={href(locale, `/phones/${phone.identity.slug}/`)}
      className="card lift"
      aria-label={t(locale, "{name} — open analysis", { name: fullName(phone) })}
    >
      <PhoneIllustration phone={phone} locale={locale} size="small" />
      {phone.identity.model.toLowerCase().startsWith(phone.identity.brand.toLowerCase()) ? null : <p className="brandline">{phone.identity.brand}</p>}
      <h3>{phone.identity.model}</h3>
      <p className="price">
        <Price phone={phone} withNote={false} />
      </p>
      {!compact ? (
        <p className="assess">
          <b className={best ? "best-pick" : undefined}>{s.overall?.toFixed(1) ?? "—"}</b>{best ? <span className="visually-hidden"> ({t(locale, "Best overall in its price range")})</span> : null} {t(locale, "overall")} · {assessment(locale, s.overall, s)}
          <small className="scale-note">{scaleLabel(locale, s.inClass)}</small>
        </p>
      ) : null}
      <ul aria-label={t(locale, "Top use cases")}>
        {s.topUseCases.map((c) => (
          <li key={c}>
            {groupName(locale, c)} {s.groups[c].confident?.toFixed(1)}
          </li>
        ))}
      </ul>
      <Fingerprint series={[{ name: phone.identity.model, score: s }]} locale={locale} size="sm" />
      <EvidenceBar value={s.coverage} locale={locale} compact />
    </a>
  );
}
