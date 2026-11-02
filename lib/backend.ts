// Basis backend (Supabase). The URL and publishable key are public by design:
// they only allow reading published phones and calling the advisor function.
// Override with NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.
export const BACKEND = {
  url: (process.env.NEXT_PUBLIC_SUPABASE_URL || "https://kyerqqlwkusedouyhkex.supabase.co").replace(/\/$/, ""),
  publishableKey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || "sb_publishable_wnb0YxO73_N78eYWsSomdw_a4On0HdH",
};

export const advisorEndpoint = () => `${BACKEND.url}/functions/v1/advisor`;

export const watchEndpoint = () => `${BACKEND.url}/functions/v1/watch`;

/**
 * The public half of the push key pair (safe to publish). Price-drop notifications are offered only when
 * it is set (NEXT_PUBLIC_VAPID_PUBLIC_KEY in Vercel); until then "Watch this price" stays on this device.
 */
export const VAPID_PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || "";
