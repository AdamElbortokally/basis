import { BreadcrumbLd } from "../components/JsonLd.tsx";
import { UpgradeLoader } from "../components/PhoneData.tsx";
import { t, type Locale } from "../lib/i18n.ts";
import { pageMeta } from "../lib/meta.ts";

export const upgradeMeta = (locale: Locale) =>
  pageMeta(locale, "/upgrade/");

export function UpgradeView({ locale }: { locale: Locale }) {
  return (
    <>
      <BreadcrumbLd locale={locale} trail={["/upgrade/"]} />
      <section className="page-head section-shell">
        <p className="eyebrow">{t(locale, "Upgrade check")}</p>
        <h1>{t(locale, "Is it actually an upgrade?")}</h1>
        <p className="lede">
          {t(
            locale,
            "Start from the phone in your pocket. Basis lists what you would gain and what you would give up — in plain words, from sourced evidence only — so a newer phone doesn't get the benefit of the doubt.",
          )}
        </p>
      </section>
      <section className="section-shell" style={{ paddingBottom: 80 }}>
        <UpgradeLoader />
      </section>
    </>
  );
}
