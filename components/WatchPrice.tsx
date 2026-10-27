"use client";

import { t } from "../lib/i18n.ts";
import { useLocale } from "../lib/locale.tsx";
import type { LocalPrice } from "../lib/prices.ts";
import { unwatch, useWatches, watch, watchKey } from "../lib/watch.ts";

/** "Watch this price": remembered on this device; PriceAlerts shows a banner when it drops. */
export function WatchPrice({ price, name }: { price: LocalPrice; name: string }) {
  const locale = useLocale();
  const watching = useWatches().some((w) => watchKey(w) === watchKey(price));
  return (
    <button
      type="button"
      className={`watch-btn${watching ? " on" : ""}`}
      aria-pressed={watching}
      onClick={() => (watching ? unwatch(watchKey(price)) : watch(price, name))}
    >
      {watching ? t(locale, "✓ Watching this price") : t(locale, "Watch this price")}
    </button>
  );
}
