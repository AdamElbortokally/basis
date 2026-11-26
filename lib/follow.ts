"use client";

import { useEffect, useState } from "react";
import type { Follow } from "./follow-file.ts";

/**
 * Phones the visitor follows ("Follow this phone"), saved on their device only (local storage, never sent
 * anywhere). FollowAlerts compares them with the public /data/follow.json and shows a banner on a later visit
 * when a followed phone's scores or evidence changed.
 */
export const FOLLOW_KEY = "basis-follow";
const EVENT = "basis-follow";
const MAX_PHONES = 20;
const ok = (s: unknown) => typeof s === "string" && s.length <= 120;

export function readFollows(): Follow[] {
  try {
    const list = JSON.parse(localStorage.getItem(FOLLOW_KEY) ?? "[]");
    if (!Array.isArray(list)) return [];
    return list.flatMap((f) =>
      f && ok(f.slug) && ok(f.since) && (f.seen === null || ok(f.seen)) ? [{ slug: f.slug, seen: f.seen, since: f.since }] : [],
    );
  } catch {
    return [];
  }
}

function save(list: Follow[]) {
  try {
    if (list.length) localStorage.setItem(FOLLOW_KEY, JSON.stringify(list.slice(-MAX_PHONES)));
    else localStorage.removeItem(FOLLOW_KEY);
  } catch {
    // Storage blocked: following can't be remembered on this device.
  }
  window.dispatchEvent(new CustomEvent(EVENT));
}

/** Follow a phone; `latest` is the newest changelog entry about it on the page, so only later changes show. */
export function follow(slug: string, latest: string | null) {
  save([...readFollows().filter((f) => f.slug !== slug), { slug, seen: latest, since: new Date().toISOString().slice(0, 10) }]);
}

export function unfollow(slug: string) {
  save(readFollows().filter((f) => f.slug !== slug));
}

/** "Got it": the banner's changes for this phone count as seen. */
export function markSeen(slug: string, newest: string) {
  save(readFollows().map((f) => (f.slug === slug ? { ...f, seen: newest } : f)));
}

export function useFollows(): Follow[] {
  const [list, setList] = useState<Follow[]>([]);
  useEffect(() => {
    setList(readFollows());
    const on = () => setList(readFollows());
    window.addEventListener(EVENT, on);
    window.addEventListener("storage", on);
    return () => {
      window.removeEventListener(EVENT, on);
      window.removeEventListener("storage", on);
    };
  }, []);
  return list;
}
