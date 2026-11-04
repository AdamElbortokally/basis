import type { Metadata } from "next";
import { BreadcrumbLd } from "../components/JsonLd.tsx";
import { ShortlistList, type ShortlistRow } from "../components/ShortlistList.tsx";
import { Price } from "../components/Price.tsx";
import { arrow, href, t, type Locale } from "../lib/i18n.ts";
import { assessment, groupName, scaleLabel } from "../lib/labels.ts";
import { localizePhone } from "../lib/localize.ts";
import { pageMeta } from "../lib/meta.ts";
import { fullName } from "../lib/names.ts";
import { phones } from "../lib/phones.ts";
import { scorePhone } from "../lib/scoring.ts";
import { CATEGORY_IDS } from "../lib/types.ts";

/** A personal page (it shows what this visitor saved), so it is kept out of search results and the sitemap. */
export const shortlistMeta = (locale: Locale): Metadata => ({ ...pageMeta(locale, "/shortlist/"), robots: { index: false, follow: true } });

/**
 * Every phone's row is rendered here on the server; the browser then shows only the ones this visitor saved
 * (the list lives in their local storage, so the page itself is the same for everyone).
 */
export function ShortlistView({ locale }: { locale: Locale }) {
  const rows: ShortlistRow[] = phones.map((raw) => {
    const p = localizePhone(raw, locale);
    const s = scorePhone(p, "class");
    return {
      slug: p.identity.slug,
      name: p.identity.model,
      node: (
        <>
          <p className="brandline">{p.identity.brand}</p>
          <h3>
            <a href={href(locale, `/phones/${p.identity.slug}/`)} aria-label={t(locale, "{name} — open analysis", { name: fullName(p) })}>
              {p.identity.model}
            </a>
          </h3>
          <p className="price">
            <Price phone={p} withNote={false} />
          </p>
          <p className="assess">
            <b>{s.overall?.toFixed(1) ?? "—"}</b> {t(locale, "overall")} · {assessment(locale, s.overall, s)}
            <small className="scale-note">{scaleLabel(locale, s.inClass)}</small>
          </p>
          <ul className="shortlist-areas" aria-label={t(locale, "Scores by area")}>
            {CATEGORY_IDS.map((c) => (
              <li key={c}>
                {groupName(locale, c)} <b>{s.groups[c].confident?.toFixed(1) ?? "—"}</b>
              </li>
            ))}
          </ul>
        </>
      ),
    };
  });

  return (
    <>
      <BreadcrumbLd locale={locale} trail={["/shortlist/"]} />
      <section className="page-head section-shell">
        <p className="eyebrow">{t(locale, "Shortlist")}</p>
        <h1>{t(locale, "Your shortlist.")}</h1>
        <p className="lede">
          {t(
            locale,
            "The phones you saved, with their price and scores side by side. Saved in this browser only: no account, and nothing is sent anywhere.",
          )}
        </p>
      </section>
      <section className="section-shell shortlist-page" style={{ paddingBottom: 80 }}>
        <ShortlistList rows={rows} />
        <p style={{ marginTop: 32 }}>
          <a className="text-link" href={href(locale, "/cookies/")}>
            {t(locale, "What is stored on your device")} <span>{arrow(locale)}</span>
          </a>
        </p>
      </section>
    </>
  );
}
