"use client";

import { useEffect, useState } from "react";
import { isTestKey, type TestKey, type TestWatch } from "./tested.ts";

/**
 * Independent tests the visitor asked Basis to watch for ("Tell me when it's tested"), saved on their device
 * only (local storage, never sent anywhere). TestAlerts compares them with /data/evidence.json and shows a
 * banner on a later visit once a watched test has a result. A separate key from `basis-watch` (prices):
 * the entries have a different shape, and each can be described and cleared on its own.
 */
export const TEST_WATCH_KEY = "basis-evidence-watch";
const EVENT = "basis-evidence-watch";
const MAX_PHONES = 20;

export function readTestWatches(): TestWatch[] {
  try {
    const list = JSON.parse(localStorage.getItem(TEST_WATCH_KEY) ?? "[]");
    if (!Array.isArray(list)) return [];
    return list.flatMap((w) => {
      if (!w || typeof w.slug !== "string" || !Array.isArray(w.tests)) return [];
      const tests = w.tests.filter((k: unknown): k is TestKey => typeof k === "string" && isTestKey(k));
      return tests.length ? [{ slug: w.slug, tests, since: typeof w.since === "string" ? w.since : "" }] : [];
    });
  } catch {
    return [];
  }
}

function save(list: TestWatch[]) {
  try {
    if (list.length) localStorage.setItem(TEST_WATCH_KEY, JSON.stringify(list.slice(-MAX_PHONES)));
    else localStorage.removeItem(TEST_WATCH_KEY);
  } catch {
    // Storage blocked: watching can't be remembered on this device.
  }
  window.dispatchEvent(new CustomEvent(EVENT));
}

/** Watch these pending tests of a phone, added to any it is already watched for. */
export function watchTests(slug: string, tests: TestKey[]) {
  const list = readTestWatches();
  const old = list.find((w) => w.slug === slug);
  const merged = [...new Set([...(old?.tests ?? []), ...tests])];
  save([...list.filter((w) => w.slug !== slug), { slug, tests: merged, since: new Date().toISOString().slice(0, 10) }]);
}

/** Stop watching these tests of a phone (all of them when `tests` is left out). A phone with none left is removed. */
export function unwatchTests(slug: string, tests?: TestKey[]) {
  save(
    readTestWatches().flatMap((w) => {
      if (w.slug !== slug) return [w];
      const left = tests ? w.tests.filter((k) => !tests.includes(k)) : [];
      return left.length ? [{ ...w, tests: left }] : [];
    }),
  );
}

/** The visitor's test watches; empty during the static render, then read from storage and kept current. */
export function useTestWatches(): TestWatch[] {
  const [list, setList] = useState<TestWatch[]>([]);
  useEffect(() => {
    setList(readTestWatches());
    const on = () => setList(readTestWatches());
    window.addEventListener(EVENT, on);
    window.addEventListener("storage", on);
    return () => {
      window.removeEventListener(EVENT, on);
      window.removeEventListener("storage", on);
    };
  }, []);
  return list;
}
