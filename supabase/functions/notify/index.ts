// Basis price alerts, sending side: pushes a notification for every watched price that has fallen.
//
// POST with header x-notify-secret → { checked, sent, expired }
// Called once a day by .github/workflows/daily-prices.yml, right after the `prices` function has recorded
// the day's store prices. Prices come from `price_history` (read from the official stores by that function),
// never from the caller. Secrets (set in Supabase → Edge Functions → Secrets by Adam, never in the repo):
//   NOTIFY_SECRET         shared with the GitHub workflow so only it can trigger a send
//   VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT   the push key pair ("mailto:you@example.com")
import { createClient } from "npm:@supabase/supabase-js@2";
import webpush from "npm:web-push@3.6.7";
import { alertPath, pushText } from "./_lib/alerts.ts";

const FRESH_DAYS = 3;
const MAX_WATCHES = 5000;

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });

function same(a: string, b: string) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

const key = (r: { slug: string; market: string; url: string; variant: string }) => `${r.slug}|${r.market}|${r.url}|${r.variant}`;

Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ error: "Use POST." }, 405);
  const secret = Deno.env.get("NOTIFY_SECRET");
  const pub = Deno.env.get("VAPID_PUBLIC_KEY");
  const priv = Deno.env.get("VAPID_PRIVATE_KEY");
  const subject = Deno.env.get("VAPID_SUBJECT");
  if (!secret || !pub || !priv || !subject) return json({ error: "Notifications aren't configured yet." }, 503);
  if (!same(req.headers.get("x-notify-secret") ?? "", secret)) return json({ error: "Not allowed." }, 401);
  webpush.setVapidDetails(subject, pub, priv);

  try {
    const { data: watches, error } = await db.from("price_watches").select("*").limit(MAX_WATCHES);
    if (error) throw error;
    if (!watches?.length) return json({ checked: 0, sent: 0, expired: 0 });

    // The newest reading of every watched configuration, from the last few days only.
    const from = new Date(Date.now() - FRESH_DAYS * 86_400_000).toISOString().slice(0, 10);
    const latest = new Map<string, { price: number; store: string; in_stock: boolean; checked: string }>();
    for (let page = 0; ; page++) {
      const { data, error: e } = await db.from("price_history").select("slug,market,url,variant,store,price,in_stock,checked").gte("checked", from).order("checked").range(page * 1000, page * 1000 + 999);
      if (e) throw e;
      for (const r of data) latest.set(key(r), { price: Number(r.price), store: r.store, in_stock: r.in_stock, checked: r.checked });
      if (data.length < 1000) break;
    }

    let sent = 0;
    let expired = 0;
    for (const w of watches) {
      const now = latest.get(key(w));
      if (!now || !now.in_stock || !(now.price < Number(w.price))) continue;
      const text = pushText(w.lang, { name: w.name, store: now.store, currency: w.currency, was: Number(w.price), now: now.price });
      try {
        await webpush.sendNotification({ endpoint: w.endpoint, keys: { p256dh: w.p256dh, auth: w.auth } }, JSON.stringify({ ...text, url: alertPath(w.lang, w.slug), tag: `${w.slug}-${w.variant}` }), { TTL: 86_400 });
        await db.from("price_watches").update({ price: now.price, last_notified_at: new Date().toISOString() }).eq("id", w.id);
        sent++;
      } catch (e) {
        const status = (e as { statusCode?: number }).statusCode;
        if (status === 404 || status === 410) {
          // The browser says this address no longer exists: forget the device.
          await db.from("price_watches").delete().eq("endpoint", w.endpoint);
          expired++;
        } else console.error(`push to watch ${w.id} failed:`, status ?? (e as Error).message);
      }
    }
    return json({ checked: watches.length, sent, expired });
  } catch (e) {
    console.error(e);
    return json({ error: "Could not send notifications." }, 503);
  }
});
