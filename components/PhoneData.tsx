"use client";

import { useEffect, useState } from "react";
import type { Selection } from "../lib/matcher.ts";
import type { PhoneData } from "../lib/types.ts";
import { Matcher } from "./Matcher.tsx";
import { UpgradeCheck } from "./UpgradeCheck.tsx";

// The slim phone list (lib/phones.ts matcherPhones) is published once as /data/matcher.json by
// scripts/export-data.ts. Interactive tools load it here instead of every page embedding a copy,
// so pages stay small as phones are added and the browser downloads the list once per visit.
let shared: Promise<PhoneData[]> | null = null;

/**
 * The site root, worked out from where the page's own scripts load (/_next/… normally, …/nx/… in the
 * portable build), so the data file is found on any host or sub-path.
 */
function dataUrl() {
  const script = [...document.querySelectorAll<HTMLScriptElement>("script[src]")].find((s) => /\/(_next|nx)\//.test(s.src));
  const root = script ? `${script.src.split(/\/(?:_next|nx)\//)[0]}/` : `${location.origin}/`;
  return `${root}data/matcher.json`;
}

function load() {
  shared ??= fetch(dataUrl())
    .then((r) => {
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return r.json() as Promise<{ phones: PhoneData[] }>;
    })
    .then((d) => d.phones)
    .catch((e) => {
      shared = null; // let a later attempt retry
      throw e;
    });
  return shared;
}

function usePhones() {
  const [phones, setPhones] = useState<PhoneData[] | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let live = true;
    load()
      .then((p) => live && setPhones(p))
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, []);
  return { phones, failed };
}

function Waiting({ failed }: { failed: boolean }) {
  return (
    <p className="loading-note" role="status">
      {failed ? "The phone list couldn't load. Check your connection and refresh the page." : "Loading phones…"}
    </p>
  );
}

export function MatcherLoader(props: { focusSlug?: string; light?: boolean; initial?: Selection }) {
  const { phones, failed } = usePhones();
  return phones ? <Matcher phones={phones} {...props} /> : <Waiting failed={failed} />;
}

export function UpgradeLoader() {
  const { phones, failed } = usePhones();
  return phones ? <UpgradeCheck phones={phones} /> : <Waiting failed={failed} />;
}
