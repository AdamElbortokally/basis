"use client";

import { useId, useState } from "react";
import { href, t } from "../lib/i18n.ts";
import { useLocale } from "../lib/locale.tsx";
import { MAX_SHORTLIST } from "../lib/shortlist.ts";
import { toggleSaved, useShortlist } from "../lib/use-shortlist.ts";

/**
 * "Save" toggle for the browser-only shortlist (see /shortlist/ and the cookie policy: local storage key
 * basis-shortlist). `variant="card"` is the small corner button for library cards (position it inside a
 * `.shortlist-slot`); `variant="page"` is the phone page button, which also links to the list once saved.
 */
export function ShortlistButton({ slug, name, variant = "card" }: { slug: string; name: string; variant?: "card" | "page" }) {
  const locale = useLocale();
  const { list, full } = useShortlist();
  const [refused, setRefused] = useState(false);
  const noteId = useId();
  const saved = list.includes(slug);
  const blocked = full && !saved;

  function onClick() {
    setRefused(!toggleSaved(slug));
  }

  const label = saved ? t(locale, "✓ Saved") : blocked ? t(locale, "Shortlist full") : t(locale, "Save");
  const aria = saved
    ? t(locale, "Remove {name} from your shortlist", { name })
    : blocked
      ? t(locale, "Your shortlist is full ({max} phones). Remove one before saving {name}.", { max: MAX_SHORTLIST, name })
      : t(locale, "Save {name} to your shortlist", { name });

  return (
    <span className={`shortlist-btn-wrap is-${variant}`}>
      <button type="button" className={`shortlist-btn${saved ? " on" : ""}`} aria-pressed={saved} aria-disabled={blocked || undefined} aria-label={aria} aria-describedby={refused ? noteId : undefined} title={aria} onClick={onClick}>
        {label}
      </button>
      {variant === "page" && saved ? (
        <a className="text-link shortlist-view-link" href={href(locale, "/shortlist/")}>
          {t(locale, "View shortlist")}
        </a>
      ) : null}
      {refused ? (
        <span id={noteId} className="shortlist-note" role="status">
          {t(locale, "Your shortlist holds up to {max} phones. Remove one first.", { max: MAX_SHORTLIST })}
        </span>
      ) : null}
    </span>
  );
}
