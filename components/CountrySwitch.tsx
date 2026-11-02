"use client";

import { saveCountry, useCountry } from "../lib/currency.ts";
import { t } from "../lib/i18n.ts";
import { useLocale } from "../lib/locale.tsx";
import { COUNTRIES, COUNTRY_CODES, type Country } from "../lib/prices.ts";

/** Header country picker. The currency follows the country; prices switch to local store prices where Basis tracks them. */
export function CountrySwitch() {
  const country = useCountry();
  const locale = useLocale();
  return (
    <label className="country-switch" title={t(locale, "Show prices for")}>
      <span className="visually-hidden">{t(locale, "Show prices for")}</span>
      <select value={country ?? ""} onChange={(e) => saveCountry((e.target.value || null) as Country | null)} aria-label={t(locale, "Country")}>
        <option value="">{t(locale, "Global · USD")}</option>
        {COUNTRY_CODES.map((c) => (
          <option key={c} value={c}>
            {t(locale, COUNTRIES[c].name)} · {COUNTRIES[c].currency}
          </option>
        ))}
      </select>
    </label>
  );
}
