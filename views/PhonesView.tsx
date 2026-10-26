import { PhoneLibrary } from "../components/PhoneLibrary.tsx";
import { t, type Locale } from "../lib/i18n.ts";
import { pageMeta } from "../lib/meta.ts";
import { matcherPhonesFor } from "../lib/phones.ts";

export const phonesMeta = (locale: Locale) =>
  pageMeta(locale, "/phones/", {
    title: "Phone library — every phone Basis has analysed",
    description: "Browse researched smartphones by brand, price tier and best use case, with computed scores and evidence coverage for each.",
    ogTitle: "Phone library | Basis",
    ogDescription: "Researched smartphones with computed scores and visible evidence coverage.",
  });

export function PhonesView({ locale }: { locale: Locale }) {
  return (
    <>
      <section className="page-head section-shell">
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
        <PhoneLibrary phones={matcherPhonesFor(locale)} />
      </section>
    </>
  );
}
