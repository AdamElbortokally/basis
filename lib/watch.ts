"use client";

import { useEffect, useState } from "react";
import { dropAlerts } from "./push.ts";
import type { LocalPrice, Market } from "./prices.ts";

/**
 * Prices the visitor asked Basis to watch, saved on their device only (local storage, never sent anywhere).
 * When a watched configuration's tracked price falls below the price it was watched at, PriceAlerts shows
 * a banner on the next visit.
 */
export const WATCH_KEY = "basis-watch";
const EVENT = "basis-watch";
const MAX_WATCHES = 20;

export interface Watch {
  slug: string;
  name: string;
  market: Market;
  url: string;
  variant: string;
  /** Price when the visitor started watching, or when they last dismissed an alert. */
  price: number;
  /** YYYY-MM-DD */
  since: string;
  /** True when the visitor also asked for browser notifications for this price (the server holds a push address for it). */
  push?: boolean;
}

export const watchKey = (w: Pick<Watch, "slug" | "market" | "url" | "variant">) => `${w.slug}|${w.market}|${w.url}|${w.variant}`;

export function readWatches(): Watch[] {
  try {
    const list = JSON.parse(localStorage.getItem(WATCH_KEY) ?? "[]");
    return Array.isArray(list) ? list.filter((w) => w && typeof w.slug === "string" && typeof w.price === "number") : [];
  } catch {
    return [];
  }
}

function save(list: Watch[]) {
  try {
    if (list.length) localStorage.setItem(WATCH_KEY, JSON.stringify(list.slice(-MAX_WATCHES)));
    else localStorage.removeItem(WATCH_KEY);
  } catch {
    // Storage blocked: watching can't be remembered on this device.
  }
  window.dispatchEvent(new CustomEvent(EVENT));
}

export function watch(x: LocalPrice, name: string, push = false) {
  const list = readWatches().filter((w) => watchKey(w) !== watchKey(x));
  save([...list, { slug: x.slug, name, market: x.market, url: x.url, variant: x.variant, price: x.price, since: x.checked, ...(push ? { push: true } : {}) }]);
}

export function unwatch(key: string) {
  const gone = readWatches().find((w) => watchKey(w) === key);
  save(readWatches().filter((w) => watchKey(w) !== key));
  // A price that had notifications on is also removed from the server (and the browser unsubscribed if it was the last).
  if (gone?.push) void dropAlerts(gone, !readWatches().some((w) => w.push));
}

/** Keep watching, but measure the next drop from this price. */
export function rebase(key: string, price: number, since: string) {
  save(readWatches().map((w) => (watchKey(w) === key ? { ...w, price, since } : w)));
}

/** The visitor's watches; empty during the static render, then read from storage and kept current. */
export function useWatches(): Watch[] {
  const [list, setList] = useState<Watch[]>([]);
  useEffect(() => {
    setList(readWatches());
    const on = () => setList(readWatches());
    window.addEventListener(EVENT, on);
    window.addEventListener("storage", on);
    return () => {
      window.removeEventListener(EVENT, on);
      window.removeEventListener("storage", on);
    };
  }, []);
  return list;
}
