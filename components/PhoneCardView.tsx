import type { ReactNode } from "react";
import { href, t, type Locale } from "../lib/i18n.ts";
import { assessment, groupName, scaleLabel } from "../lib/labels.ts";
import { bestForAreas } from "../lib/area-answers.ts";
import { scorePhone } from "../lib/scoring.ts";
import type { PhoneData } from "../lib/types.ts";
import { EvidenceBar } from "./EvidenceBar.tsx";
import { Fingerprint } from "./Fingerprint.tsx";
import { PhoneIllustration } from "./PhoneIllustration.tsx";
import { Price } from "./Price.tsx";
import { ShortlistButton } from "./ShortlistButton.tsx";

/** The card itself. `phone` must already be in the page's language; PhoneCard does that for server pages. */
export function PhoneCardView({
  phone,
  locale,
  compact = false,
  best = false,
  dense = false,
  officialIn,
  scoreGlyph,
}: {
  phone: PhoneData;
  locale: Locale;
  compact?: boolean;
  /** Best overall score in the phone's price class (lib/bestpick.ts): the number is drawn in the answer accent. */
  best?: boolean;
  /** The library layout: name, price, overall, top three areas as labelled numbers, evidence in mono. */
  dense?: boolean;
  /** Dense only: the country name when the phone is confirmed officially sold there (data/availability.ts). */
  officialIn?: string | null;
  /** Dense only: overrides the default Fingerprint glyph. */
  scoreGlyph?: ReactNode;
}) {
  const s = scorePhone(phone);
  // Same rule as the phone page: only areas good enough to be sold as a strength. When there are none, the strongest
  // one is shown, greyed and named as what it is.
  const good = bestForAreas(s);
  const areas = good.length ? good : s.topUseCases.slice(0, 1);
  const weak = !good.length;
  const areasLabel = t(locale, weak && areas.length ? "Strongest area, but still weak:" : "Top use cases");
  const areaText = (c: (typeof areas)[number]) => (weak ? `${t(locale, "Strongest area")}: ${groupName(locale, c)}` : groupName(locale, c));
  if (dense) {
    return (
      <div className="shortlist-slot">
        <ShortlistButton slug={phone.identity.slug} name={phone.identity.model} />
      <a
        href={href(locale, `/phones/${phone.identity.slug}/`)}
        className="card card-dense lift"
      >
        <div className="cd-head">
          <PhoneIllustration phone={phone} locale={locale} size="thumb" />
          <div className="cd-title">
            <p className="brandline">{phone.identity.brand}</p>
            <h3>{phone.identity.model}</h3>
            <p className="price">
              <Price phone={phone} withNote={false} />
            </p>
          </div>
        </div>
        <div className="cd-overall">
          <span className="cd-glyph" data-slot="fingerprint">
            {scoreGlyph ?? <Fingerprint series={[{ name: phone.identity.model, score: s }]} locale={locale} size="sm" />}
          </span>
          <b className={best ? "best-pick" : undefined}>{s.overall?.toFixed(1) ?? "—"}</b> <span>{t(locale, "overall")}</span>
        </div>
        <ul className="cd-areas" aria-label={areasLabel}>
          {areas.map((c) => (
            <li key={c} className={weak ? "weak-area" : undefined}>
              <span>{areaText(c)}</span>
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
      </div>
    );
  }
  return (
    <div className="shortlist-slot">
    {/* SHORTLIST SLOT: browser-only "Save" toggle, a sibling of the link (a button can't live inside a link) */}
    <ShortlistButton slug={phone.identity.slug} name={phone.identity.model} />
    <a
      href={href(locale, `/phones/${phone.identity.slug}/`)}
      className="card lift"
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
          <small className="scale-note">{scaleLabel(locale)}</small>
        </p>
      ) : null}
      <ul aria-label={areasLabel}>
        {areas.map((c) => (
          <li key={c} className={weak ? "weak-area" : undefined}>
            {areaText(c)} {s.groups[c].confident?.toFixed(1)}
          </li>
        ))}
      </ul>
      <Fingerprint series={[{ name: phone.identity.model, score: s }]} locale={locale} size="sm" />
      <EvidenceBar value={s.coverage} locale={locale} compact />
    </a>
    </div>
  );
}
