"use client";

import { useEffect, useState } from "react";
import { dataUrl } from "../lib/data-url.ts";
import { markSeen, unfollow, useFollows } from "../lib/follow.ts";
import { newSince, type FollowFile } from "../lib/follow-file.ts";
import { href, t } from "../lib/i18n.ts";
import { useLocale } from "../lib/locale.tsx";
import { rich } from "../lib/rich.tsx";
import { formatDate } from "../lib/dates.ts";

let shared: Promise<FollowFile> | null = null;
function load() {
  shared ??= fetch(dataUrl("follow.json"), { cache: "no-cache" })
    .then((r) => {
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return r.json() as Promise<FollowFile>;
    })
    .catch((e) => {
      shared = null;
      throw e;
    });
  return shared;
}

/**
 * Site-wide banner for followed phones whose scores or evidence changed since the visitor last looked. Only when
 * the visitor follows something does the browser download the public /data/follow.json (the same file for
 * everyone, carrying nothing about the follow list); the comparison happens in the browser.
 */
export function FollowAlerts() {
  const locale = useLocale();
  const follows = useFollows();
  const [file, setFile] = useState<FollowFile | null>(null);
  const any = follows.length > 0;
  useEffect(() => {
    if (!any) return;
    let live = true;
    load()
      .then((f) => live && setFile(f))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [any]);
  const rows = file ? newSince(follows, file) : [];
  if (!rows.length) return null;
  return (
    <aside className="price-alerts follow-alerts" aria-label={t(locale, "Changes to phones you follow")} role="status">
      {rows.map(({ slug, name, items }) => (
        <p key={slug}>
          <b>{t(locale, "Updated:")}</b>{" "}
          {rich(locale, "{phone}: {what} ({date}).", {
            phone: <a href={href(locale, `/phones/${slug}/`)}>{name}</a>,
            what: <bdi>{items.map((x) => (locale === "ar" ? x.ar : x.en)).join(locale === "ar" ? "؛ " : "; ")}</bdi>,
            date: <bdi>{formatDate(items[0].date, locale)}</bdi>,
          })}{" "}
          <a href={href(locale, `/changes/#${items[0].id}`)}>{t(locale, "See the change")}</a>{" "}
          <button type="button" onClick={() => markSeen(slug, items[0].id)}>
            {t(locale, "Got it")}
          </button>
          <button type="button" onClick={() => unfollow(slug)}>
            {t(locale, "Unfollow")}
          </button>
        </p>
      ))}
    </aside>
  );
}
