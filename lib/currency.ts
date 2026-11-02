"use client";

import { useEffect, useState } from "react";
import { COUNTRIES, COUNTRY_CODES, type Country, type Currency } from "./prices.ts";

/**
 * The country the visitor picked, saved on their device only (local storage, never sent anywhere). The display
 * currency follows from it. Basis never guesses a country from the network, language or time zone.
 */
export const COUNTRY_KEY = "basis-country";
/** Where the currency choice used to be saved (SAR or EGP); read once and moved to COUNTRY_KEY. */
const LEGACY_KEY = "basis-currency";
const LEGACY: Record<string, Country> = { SAR: "SA", EGP: "EG" };
const EVENT = "basis-country";

/** The saved country, or null for "Global" (US dollars). */
export function readCountry(): Country | null {
  try {
    const saved = localStorage.getItem(COUNTRY_KEY);
    if (COUNTRY_CODES.includes(saved as Country)) return saved as Country;
    const old = localStorage.getItem(LEGACY_KEY);
    if (old !== null) {
      localStorage.removeItem(LEGACY_KEY);
      const migrated = LEGACY[old];
      if (migrated) {
        localStorage.setItem(COUNTRY_KEY, migrated);
        return migrated;
      }
    }
  } catch {
    // Storage blocked: dollars.
  }
  return null;
}

export function saveCountry(c: Country | null) {
  try {
    if (c === null) localStorage.removeItem(COUNTRY_KEY);
    else localStorage.setItem(COUNTRY_KEY, c);
  } catch {
    // Storage blocked: the choice still applies until the page is left.
  }
  window.dispatchEvent(new CustomEvent(EVENT, { detail: c }));
}

/**
 * The current country. Starts as null (Global) so the static HTML and the first browser render agree, then
 * switches to the saved choice and follows later changes made anywhere on the page.
 */
export function useCountry(): Country | null {
  const [c, setC] = useState<Country | null>(null);
  useEffect(() => {
    setC(readCountry());
    const on = (e: Event) => setC((e as CustomEvent<Country | null>).detail);
    window.addEventListener(EVENT, on);
    return () => window.removeEventListener(EVENT, on);
  }, []);
  return c;
}

/** The display currency: the picked country's, or US dollars. */
export function useCurrency(): Currency {
  const country = useCountry();
  return country ? COUNTRIES[country].currency : "USD";
}
