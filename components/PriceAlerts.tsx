"use client";

import { href, t } from "../lib/i18n.ts";
import { useLocale } from "../lib/locale.tsx";
import { rich } from "../lib/rich.tsx";
import { MARKETS, PRICES_FRESH, money } from "../lib/prices.ts";
import { rebase, unwatch, useWatches, watchKey } from "../lib/watch.ts";

/**
 * Site-wide banner for watched prices that have fallen since the visitor started watching.
 * Everything happens in the browser against the prices built into the page; nothing is sent anywhere.
 */
export function PriceAlerts() {
  const locale = useLocale();
  const watches = useWatches();
  const drops = watches.flatMap((w) => {
    const now = PRICES_FRESH.find((x) => watchKey(x) === watchKey(w));
    return now && now.price < w.price ? [{ w, now }] : [];
  });
  if (!drops.length) return null;
  return (
    <aside className="price-alerts" aria-label={t(locale, "Price drops on phones you watch")} role="status">
      {drops.map(({ w, now }) => {
        const cur = MARKETS[w.market].currency;
        const key = watchKey(w);
        return (
          <p key={key}>
            <b>{t(locale, "↓ Price drop:")}</b>{" "}
            {rich(
              locale,
              "{phone} is now {price} at {store}, down {saving} from {was} when you started watching (checked {date}).",
              {
                phone: (
                  <a href={href(locale, `/phones/${w.slug}/#prices`)}>
                    {w.name} {w.variant.split(" | ")[0]}
                  </a>
                ),
                price: money(now.price, cur, locale),
                store: t(locale, now.store),
                saving: money(w.price - now.price, cur, locale),
                was: money(w.price, cur, locale),
                date: now.checked,
              },
            )}{" "}
            <button type="button" onClick={() => rebase(key, now.price, now.checked)}>
              {t(locale, "Got it")}
            </button>
            <button type="button" onClick={() => unwatch(key)}>
              {t(locale, "Stop watching")}
            </button>
          </p>
        );
      })}
    </aside>
  );
}
