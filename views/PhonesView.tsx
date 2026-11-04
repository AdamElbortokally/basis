import { BreadcrumbLd, JsonLd } from "../components/JsonLd.tsx";
import { PhoneLibrary } from "../components/PhoneLibrary.tsx";
import { t, type Locale } from "../lib/i18n.ts";
import { itemListLd } from "../lib/jsonld.ts";
import { pageMeta } from "../lib/meta.ts";
import { fullName, matcherPhonesFor } from "../lib/phones.ts";

export const phonesMeta = (locale: Locale) =>
  pageMeta(locale, "/phones/");

export function PhonesView({ locale }: { locale: Locale }) {
  const list = matcherPhonesFor(locale);
  return (
    <>
      <BreadcrumbLd locale={locale} trail={["/phones/"]} />
      <JsonLd data={itemListLd(locale, t(locale, "Phone library"), list.map((p) => ({ name: fullName(p), path: `/phones/${p.identity.slug}/` })))} />
      <section className="page-head page-head-tight section-shell">
        <p className="eyebrow">{t(locale, "Phone library")}</p>
        <h1>{t(locale, "Fewer phones, properly researched.")}</h1>
        <p className="lede">
          {t(locale, "Only verifiably released phones are listed. Each one shows its computed overall read and how much of it rests on verified evidence.")}
        </p>
      </section>
      <section className="section-shell" style={{ paddingBottom: 80 }} aria-labelledby="library-title">
        <h2 id="library-title" className="visually-hidden">
          {t(locale, "All phones")}
        </h2>
        <PhoneLibrary phones={list} />
      </section>
    </>
  );
}
