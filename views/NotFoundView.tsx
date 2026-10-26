import { arrow, href, t, type Locale } from "../lib/i18n.ts";

export function NotFoundView({ locale }: { locale: Locale }) {
  return (
    <section className="page-head section-shell">
      <p className="eyebrow">404</p>
      <h1>{t(locale, "Not on Basis.")}</h1>
      <p className="lede">{t(locale, "That page doesn't exist. Basis only lists phones it has researched.")}</p>
      <p style={{ marginTop: 24 }}>
        <a className="text-link" href={href(locale, "/phones/")}>
          {t(locale, "Browse the phones")} <span>{arrow(locale)}</span>
        </a>
      </p>
    </section>
  );
}
