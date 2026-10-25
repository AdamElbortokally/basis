"use client";

import { useEffect, useState } from "react";
import { CURRENCIES, type Currency } from "./prices.ts";

/** The display currency the visitor picked, saved on their device only (local storage, never sent anywhere). */
export const CURRENCY_KEY = "basis-currency";
const EVENT = "basis-currency";

export function readCurrency(): Currency {
  try {
    const saved = localStorage.getItem(CURRENCY_KEY);
    if (CURRENCIES.includes(saved as Currency)) return saved as Currency;
  } catch {
    // Storage blocked: dollars.
  }
  return "USD";
}

export function saveCurrency(c: Currency) {
  try {
    if (c === "USD") localStorage.removeItem(CURRENCY_KEY);
    else localStorage.setItem(CURRENCY_KEY, c);
  } catch {
    // Storage blocked: the choice still applies until the page is left.
  }
  window.dispatchEvent(new CustomEvent(EVENT, { detail: c }));
}

/**
 * The current display currency. Starts as USD so the static HTML and the first browser render agree,
 * then switches to the saved choice and follows later changes made anywhere on the page.
 */
export function useCurrency(): Currency {
  const [c, setC] = useState<Currency>("USD");
  useEffect(() => {
    setC(readCurrency());
    const on = (e: Event) => setC((e as CustomEvent<Currency>).detail);
    window.addEventListener(EVENT, on);
    return () => window.removeEventListener(EVENT, on);
  }, []);
  return c;
}
