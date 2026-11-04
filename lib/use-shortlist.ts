"use client";

import { useEffect, useState } from "react";
import { MAX_SHORTLIST, SHORTLIST_KEY, parseShortlist, removeFromShortlist, toggleShortlist } from "./shortlist.ts";

const EVENT = "basis-shortlist";

// If storage is blocked the shortlist still works for this visit (kept here), it just is not remembered.
let memory: string[] | null = null;

export function readShortlist(): string[] {
  try {
    const list = parseShortlist(localStorage.getItem(SHORTLIST_KEY));
    memory = list;
    return list;
  } catch {
    return memory ?? [];
  }
}

function save(list: string[]) {
  memory = list;
  try {
    if (list.length) localStorage.setItem(SHORTLIST_KEY, JSON.stringify(list));
    else localStorage.removeItem(SHORTLIST_KEY);
  } catch {
    // Storage blocked: kept for this visit only.
  }
  try {
    window.dispatchEvent(new CustomEvent(EVENT));
  } catch {
    /* nothing listening */
  }
}

/** Flip a phone in or out. Returns false only when adding was refused because the shortlist is full. */
export function toggleSaved(slug: string): boolean {
  const r = toggleShortlist(readShortlist(), slug);
  if (r.ok) save(r.list);
  return r.ok;
}

export function removeSaved(slug: string) {
  save(removeFromShortlist(readShortlist(), slug));
}

export function clearSaved() {
  save([]);
}

/** The saved slugs: empty during the static render, then read from storage and kept current across tabs. */
export function useShortlist(): { list: string[]; ready: boolean; full: boolean } {
  const [list, setList] = useState<string[]>([]);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const on = () => setList(readShortlist());
    on();
    setReady(true);
    window.addEventListener(EVENT, on);
    window.addEventListener("storage", on);
    return () => {
      window.removeEventListener(EVENT, on);
      window.removeEventListener("storage", on);
    };
  }, []);
  return { list, ready, full: list.length >= MAX_SHORTLIST };
}
