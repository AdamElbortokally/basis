"use client";

import { useCountry } from "../lib/currency.ts";
import { t } from "../lib/i18n.ts";
import { useLocale } from "../lib/locale.tsx";
import { COUNTRIES, type Market } from "../lib/prices.ts";

/** The market (Egypt or Saudi Arabia) of the saved country, or null where Basis has no availability data. */
export function useSaleMarket(): Market | null {
  const country = useCountry();
  return country ? COUNTRIES[country].market : null;
}

/**
 * "Only phones officially sold in my country". Shown only when the saved country (header picker) is Egypt or
 * Saudi Arabia, the two countries Basis has availability data for. It leaves out phones whose official sale is
 * not confirmed, and says so.
 */
export function OfficialSaleToggle({ checked, onChange }: { checked: boolean; onChange: (on: boolean) => void }) {
  const locale = useLocale();
  const country = useCountry();
  if (!country || !COUNTRIES[country].market) return null;
  return (
    <label className="official-sale-toggle">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} /> {t(locale, "Only phones officially sold in my country")}
      <small>
        {" "}
        {t(locale, "Phones whose official sale in {country} is not confirmed are left out. That does not mean they are not sold there.", {
          country: t(locale, COUNTRIES[country].name),
        })}
      </small>
    </label>
  );
}
