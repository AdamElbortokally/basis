import type { ReactNode } from "react";
import { href, t, type Locale } from "../lib/i18n.ts";
import { assessment, groupName, scaleLabel } from "../lib/labels.ts";
import { fullName } from "../lib/names.ts";
import { scorePhone } from "../lib/scoring.ts";
import type { PhoneData } from "../lib/types.ts";
import { Meter } from "./Evidence.tsx";
import { PhoneIllustration } from "./PhoneIllustration.tsx";
import { Price } from "./Price.tsx";

/** The card itself. `phone` must already be in the page's language; PhoneCard does that for server pages. */
export function PhoneCardView({
  phone,
  locale,
  compact = false,
  dense = false,
  officialIn,
  scoreGlyph,
}: {
  phone: PhoneData;
  locale: Locale;
  compact?: boolean;
  /** The library layout: name, price, overall, top three areas as labelled numbers, evidence in mono. */
  dense?: boolean;
  /** Dense only: the country name when the phone is confirmed officially sold there (data/availability.ts). */
  officialIn?: string | null;
  /** Dense only: SLOT for the Fingerprint score glyph (components/Fingerprint.tsx, branch score-visuals). Empty for now. */
  scoreGlyph?: ReactNode;
}) {
  const s = scorePhone(phone, "class");
  if (dense) {
    return (
      <a
        href={href(locale, `/phones/${phone.identity.slug}/`)}
        className="card card-dense lift"
        aria-label={t(locale, "{name} — open analysis", { name: fullName(phone) })}
      >
        <div className="cd-head">
          <PhoneIllustration phone={phone} locale={locale} size="small" />
          <div className="cd-title">
            <p className="brandline">{phone.identity.brand}</p>
            <h3>{phone.identity.model}</h3>
            <p className="price">
              <Price phone={phone} withNote={false} />
            </p>
          </div>
        </div>
        <div className="cd-overall">
          {/* SLOT: <Fingerprint .../> goes in .cd-glyph once components/Fingerprint.tsx lands; until then the plain overall text is the score. */}
          <span className="cd-glyph" data-slot="fingerprint">
            {scoreGlyph ?? null}
          </span>
          <b>{s.overall?.toFixed(1) ?? "—"}</b> <span>{t(locale, "overall")}</span>
        </div>
        <ul className="cd-areas" aria-label={t(locale, "Top use cases")}>
          {s.topUseCases.map((c) => (
            <li key={c}>
              <span>{groupName(locale, c)}</span>
              <b>{s.groups[c].confident?.toFixed(1)}</b>
            </li>
          ))}
        </ul>
        <p className="cd-foot">
          <span className="cd-cov" aria-hidden="true" style={{ ["--cov" as string]: `${s.coverage}%` }} />
          <span className="mono-label">
            {t(locale, "Evidence coverage")} {s.coverage}%
          </span>
          {officialIn ? <span className="cd-official">{t(locale, "Official in {country}", { country: officialIn })}</span> : null}
        </p>
      </a>
    );
  }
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
      <Meter value={s.coverage} locale={locale} />
    </a>
  );
}
