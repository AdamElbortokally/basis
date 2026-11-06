"use client";

import { useEffect, useState } from "react";
import { ensureMarket } from "../lib/scoring.ts";
import type { Selection } from "../lib/matcher.ts";
import type { PhoneData } from "../lib/types.ts";
import { t, type Locale } from "../lib/i18n.ts";
import { useLocale } from "../lib/locale.tsx";
import { dataUrl } from "../lib/data-url.ts";
import { Matcher } from "./Matcher.tsx";
import { UpgradeCheck } from "./UpgradeCheck.tsx";
import { MatcherSkeleton, UpgradeSkeleton } from "./Skeleton.tsx";

// The slim phone list (lib/phones.ts matcherPhones) is published once as /data/matcher.json by
// scripts/export-data.ts. Interactive tools load it here instead of every page embedding a copy,
// so pages stay small as phones are added and the browser downloads the list once per visit.
// One list per language: the Arabic file carries the translated factor values the tools quote.
const shared: Partial<Record<Locale, Promise<PhoneData[]> | null>> = {};

function load(locale: Locale) {
  shared[locale] ??= fetch(dataUrl(locale === "ar" ? "matcher-ar.json" : "matcher.json"))
    .then((r) => {
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return r.json() as Promise<{ phones: PhoneData[] }>;
    })
    .then((d) => {
      ensureMarket(d.phones); // Value is judged against the whole catalogue, which this browser module has not seen yet
      return d.phones;
    })
    .catch((e) => {
      shared[locale] = null; // let a later attempt retry
      throw e;
    });
  return shared[locale]!;
}

function usePhones() {
  const locale = useLocale();
  const [phones, setPhones] = useState<PhoneData[] | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let live = true;
    load(locale)
      .then((p) => live && setPhones(p))
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, [locale]);
  return { phones, failed };
}

function Waiting({ failed, kind }: { failed: boolean; kind: "matcher" | "upgrade" }) {
  const locale = useLocale();
  if (failed)
    return (
      <p className="loading-note" role="status">
        {t(locale, "The phone list couldn't load. Check your connection and refresh the page.")}
      </p>
    );
  // The skeleton has the shape of the tool that is about to appear; the status line is for screen readers.
  return (
    <div className="loading-skeleton" aria-busy="true">
      <p className="visually-hidden" role="status">
        {t(locale, "Loading phones…")}
      </p>
      {kind === "matcher" ? <MatcherSkeleton /> : <UpgradeSkeleton />}
    </div>
  );
}

export function MatcherLoader(props: { focusSlug?: string; light?: boolean; initial?: Selection }) {
  const { phones, failed } = usePhones();
  return phones ? <Matcher phones={phones} {...props} /> : <Waiting failed={failed} kind="matcher" />;
}

export function UpgradeLoader() {
  const { phones, failed } = usePhones();
  return phones ? <UpgradeCheck phones={phones} /> : <Waiting failed={failed} kind="upgrade" />;
}
