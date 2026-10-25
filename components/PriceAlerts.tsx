"use client";

import { MARKETS, PRICES_FRESH, money } from "../lib/prices.ts";
import { rebase, unwatch, useWatches, watchKey } from "../lib/watch.ts";

/**
 * Site-wide banner for watched prices that have fallen since the visitor started watching.
 * Everything happens in the browser against the prices built into the page; nothing is sent anywhere.
 */
export function PriceAlerts() {
  const watches = useWatches();
  const drops = watches.flatMap((w) => {
    const now = PRICES_FRESH.find((x) => watchKey(x) === watchKey(w));
    return now && now.price < w.price ? [{ w, now }] : [];
  });
  if (!drops.length) return null;
  return (
    <aside className="price-alerts" aria-label="Price drops on phones you watch" role="status">
      {drops.map(({ w, now }) => {
        const cur = MARKETS[w.market].currency;
        const key = watchKey(w);
        return (
          <p key={key}>
            <b>↓ Price drop:</b>{" "}
            <a href={`/phones/${w.slug}/#prices`}>
              {w.name} {w.variant.split(" | ")[0]}
            </a>{" "}
            is now {money(now.price, cur)} at {now.store}, down {money(w.price - now.price, cur)} from {money(w.price, cur)} when you started
            watching (checked {now.checked}).{" "}
            <button type="button" onClick={() => rebase(key, now.price, now.checked)}>
              Got it
            </button>
            <button type="button" onClick={() => unwatch(key)}>
              Stop watching
            </button>
          </p>
        );
      })}
    </aside>
  );
}
