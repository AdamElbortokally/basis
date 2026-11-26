"use client";

import { useId, useState } from "react";
import { href, t } from "../lib/i18n.ts";
import { useLocale } from "../lib/locale.tsx";
import { MARKETS, money, type LocalPrice } from "../lib/prices.ts";
import { VAPID_PUBLIC_KEY } from "../lib/backend.ts";
import { isInstalled, isIOS } from "../lib/install.ts";
import { enableAlerts, pushAvailable } from "../lib/push.ts";
import { unwatch, useWatches, watch, watchKey } from "../lib/watch.ts";

/**
 * "Watch this price". Always remembered on this device (PriceAlerts shows a banner on the next visit). Where
 * browser notifications are set up, a short panel first offers to be told when the price drops, with consent
 * for the little Basis stores to do it (see the privacy policy); declining still watches on this device.
 */
export function WatchPrice({ price, name }: { price: LocalPrice; name: string }) {
  const locale = useLocale();
  const mine = useWatches().find((w) => watchKey(w) === watchKey(price));
  const [open, setOpen] = useState(false);
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const panelId = useId();

  function onClick() {
    setNote(null);
    if (mine) return unwatch(watchKey(price));
    if (!pushAvailable()) {
      watch(price, name);
      // iPhone and iPad Safari offer web notifications only to a site opened from the Home Screen.
      if (VAPID_PUBLIC_KEY && isIOS() && !isInstalled())
        setNote(t(locale, "Watched on this device. To get a notification when it drops, add Basis to your Home Screen (Share, then Add to Home Screen), open it from there and watch this price again."));
      return;
    }
    setOpen((o) => !o);
  }

  async function notify() {
    setBusy(true);
    const res = await enableAlerts({ slug: price.slug, market: price.market, url: price.url, variant: price.variant, currency: MARKETS[price.market].currency, price: price.price, name, lang: locale });
    setBusy(false);
    setOpen(false);
    watch(price, name, res.ok);
    if (!res.ok)
      setNote(
        res.reason === "denied"
          ? t(locale, "Notifications are blocked in your browser, so this price is watched on this device only: you will see a banner when you come back.")
          : t(locale, "Notifications couldn't be turned on right now, so this price is watched on this device only."),
      );
  }

  return (
    <>
      <button type="button" className={`watch-btn${mine ? " on" : ""}`} aria-pressed={!!mine} aria-expanded={open} aria-controls={open ? panelId : undefined} onClick={onClick}>
        {mine ? t(locale, "✓ Watching this price") : t(locale, "Watch this price")}
      </button>
      {mine?.push ? <span className="watch-note">{t(locale, "Notifications on")}</span> : null}
      {open ? (
        <div className="watch-panel" id={panelId} role="group" aria-label={t(locale, "Get notified when this price drops")}>
          <b>{t(locale, "Get notified when this price drops")}</b>
          <p>
            {t(
              locale,
              "Basis can send a notification to this device when the store's price for this configuration falls below {price}. To do that it stores your browser's notification address, the phone and price, and your language on its server. It needs no name, email or phone number, and you can stop at any time.",
              { price: money(price.price, MARKETS[price.market].currency, locale) },
            )}
          </p>
          <label>
            <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} /> {t(locale, "I agree to Basis storing this to send me the notification.")}{" "}
            <a href={href(locale, "/privacy/")}>{t(locale, "Privacy policy")}</a>
          </label>
          <span className="watch-actions">
            <button type="button" className="watch-btn on" disabled={!agree || busy} onClick={notify}>
              {busy ? t(locale, "Turning on notifications…") : t(locale, "Allow notifications")}
            </button>
            <button
              type="button"
              className="watch-btn"
              disabled={busy}
              onClick={() => {
                setOpen(false);
                watch(price, name);
              }}
            >
              {t(locale, "Only on this device")}
            </button>
            <button type="button" className="watch-btn" disabled={busy} onClick={() => setOpen(false)}>
              {t(locale, "Cancel")}
            </button>
          </span>
        </div>
      ) : null}
      {note ? (
        <p className="watch-note" role="status">
          {note}
        </p>
      ) : null}
    </>
  );
}
