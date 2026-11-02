// Browser side of price-drop notifications: ask permission, subscribe this browser, and tell the `watch`
// function (supabase/functions/watch) which price to watch. Used only after the visitor agrees in the panel
// on a phone page. Nothing here runs on page load.
import { BACKEND, VAPID_PUBLIC_KEY, watchEndpoint } from "./backend.ts";

export const pushAvailable = () =>
  !!VAPID_PUBLIC_KEY && typeof window !== "undefined" && "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;

export interface WatchedPrice {
  slug: string;
  market: string;
  url: string;
  variant: string;
}

export type EnableResult = { ok: true } | { ok: false; reason: "unsupported" | "denied" | "failed" };

const keyBytes = (b64url: string) => {
  const pad = "=".repeat((4 - (b64url.length % 4)) % 4);
  const raw = atob((b64url + pad).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
};

async function post(body: unknown) {
  return fetch(watchEndpoint(), {
    method: "POST",
    headers: { "Content-Type": "application/json", apikey: BACKEND.publishableKey },
    body: JSON.stringify(body),
  });
}

async function registration() {
  const reg = await navigator.serviceWorker.register("/sw.js");
  await navigator.serviceWorker.ready;
  return reg;
}

/** Asks for notification permission, subscribes this browser and registers the watched price. */
export async function enableAlerts(w: WatchedPrice & { currency: string; price: number; name: string; lang: string }): Promise<EnableResult> {
  if (!pushAvailable()) return { ok: false, reason: "unsupported" };
  try {
    if ((await Notification.requestPermission()) !== "granted") return { ok: false, reason: "denied" };
    const reg = await registration();
    const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(VAPID_PUBLIC_KEY) }));
    const res = await post({ action: "subscribe", subscription: sub.toJSON(), watch: w });
    return res.ok ? { ok: true } : { ok: false, reason: "failed" };
  } catch {
    return { ok: false, reason: "failed" };
  }
}

/**
 * Removes one watched price from the server. When it was this browser's last notification watch, the browser
 * is also unsubscribed, so nothing about the device is kept.
 */
export async function dropAlerts(w: WatchedPrice, lastOne: boolean) {
  if (!pushAvailable()) return;
  try {
    const reg = await navigator.serviceWorker.getRegistration("/sw.js");
    const sub = await reg?.pushManager.getSubscription();
    if (!sub) return;
    await post({ action: "unsubscribe", subscription: { endpoint: sub.endpoint }, ...(lastOne ? {} : { watch: w }) });
    if (lastOne) await sub.unsubscribe();
  } catch {
    // Offline or blocked: the server also forgets a device when its browser reports the address expired.
  }
}
