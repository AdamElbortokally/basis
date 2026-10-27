"use client";

import { useEffect, useState } from "react";
import { dataUrl } from "../lib/data-url.ts";
import { href, t } from "../lib/i18n.ts";
import { useLocale } from "../lib/locale.tsx";
import { rich } from "../lib/rich.tsx";
import { unwatchTests, useTestWatches } from "../lib/test-watch.ts";
import { TESTS, TEST_SECTION, landed, type EvidenceFile } from "../lib/tested.ts";

let shared: Promise<EvidenceFile> | null = null;
function load() {
  shared ??= fetch(dataUrl("evidence.json"), { cache: "no-cache" })
    .then((r) => {
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return r.json() as Promise<EvidenceFile>;
    })
    .catch((e) => {
      shared = null; // let a later page retry
      throw e;
    });
  return shared;
}

/**
 * Site-wide banner for watched independent tests that now have a published result. Only when the visitor
 * watches something does the browser download the public /data/evidence.json from Basis (an ordinary file
 * request that carries nothing about the watch list); the comparison happens in the browser.
 */
export function TestAlerts() {
  const locale = useLocale();
  const watches = useTestWatches();
  const [file, setFile] = useState<EvidenceFile | null>(null);
  const any = watches.length > 0;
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
  const results = file ? landed(watches, file) : [];
  if (!results.length) return null;
  return (
    <aside className="price-alerts test-alerts" aria-label={t(locale, "New independent tests on phones you watch")} role="status">
      {results.map(({ slug, name, test, result }) => (
        <p key={`${slug}|${test}`}>
          <b>{t(locale, "✓ Tested:")}</b>{" "}
          {rich(locale, result.d ? "{test} now available for {phone}: {value} (dated {date})." : "{test} now available for {phone}: {value}.", {
            test: t(locale, TESTS[test]),
            phone: <a href={href(locale, `/phones/${slug}/#${TEST_SECTION[test]}`)}>{name}</a>,
            value: <bdi>{locale === "ar" && result.ar ? result.ar : result.v}</bdi>,
            date: <bdi>{result.d ?? ""}</bdi>,
          })}{" "}
          <button type="button" onClick={() => unwatchTests(slug, [test])}>
            {t(locale, "Got it")}
          </button>
          <button type="button" onClick={() => unwatchTests(slug)}>
            {t(locale, "Stop watching")}
          </button>
        </p>
      ))}
    </aside>
  );
}
