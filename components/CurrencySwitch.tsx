"use client";

import { saveCurrency, useCurrency } from "../lib/currency.ts";
import { msg, t } from "../lib/i18n.ts";
import { useLocale } from "../lib/locale.tsx";
import { CURRENCIES, type Currency } from "../lib/prices.ts";

const LABELS: Record<Currency, string> = { USD: msg("US dollars"), SAR: msg("Saudi riyals"), EGP: msg("Egyptian pounds") };

/** Header currency picker. Prices switch to local store prices where Basis tracks them. */
export function CurrencySwitch() {
  const c = useCurrency();
  const locale = useLocale();
  return (
    <label className="currency-switch" title={t(locale, "Show prices in")}>
      <span className="visually-hidden">{t(locale, "Show prices in")}</span>
      <select value={c} onChange={(e) => saveCurrency(e.target.value as Currency)} aria-label={t(locale, "Currency")}>
        {CURRENCIES.map((x) => (
          <option key={x} value={x} title={t(locale, LABELS[x])}>
            {x}
          </option>
        ))}
      </select>
    </label>
  );
}
