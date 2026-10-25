"use client";

import { saveCurrency, useCurrency } from "../lib/currency.ts";
import { CURRENCIES, type Currency } from "../lib/prices.ts";

const LABELS: Record<Currency, string> = { USD: "US dollars", SAR: "Saudi riyals", EGP: "Egyptian pounds" };

/** Header currency picker. Prices switch to local store prices where Basis tracks them. */
export function CurrencySwitch() {
  const c = useCurrency();
  return (
    <label className="currency-switch" title="Show prices in">
      <span className="visually-hidden">Show prices in</span>
      <select value={c} onChange={(e) => saveCurrency(e.target.value as Currency)} aria-label="Currency">
        {CURRENCIES.map((x) => (
          <option key={x} value={x} title={LABELS[x]}>
            {x}
          </option>
        ))}
      </select>
    </label>
  );
}
