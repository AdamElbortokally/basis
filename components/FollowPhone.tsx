"use client";

import { follow, unfollow, useFollows } from "../lib/follow.ts";
import { t } from "../lib/i18n.ts";
import { useLocale } from "../lib/locale.tsx";

/** "Follow this phone": remembers the phone on this device; FollowAlerts shows later score or evidence changes. */
export function FollowPhone({ slug, latest }: { slug: string; latest: string | null }) {
  const locale = useLocale();
  const on = useFollows().some((f) => f.slug === slug);
  return (
    <button
      type="button"
      className={`watch-btn follow-btn${on ? " on" : ""}`}
      aria-pressed={on}
      title={t(locale, "Saved on this device only. Basis shows a banner on a later visit when its scores or evidence change.")}
      onClick={() => (on ? unfollow(slug) : follow(slug, latest))}
    >
      {on ? t(locale, "✓ Following") : t(locale, "Follow this phone")}
    </button>
  );
}
