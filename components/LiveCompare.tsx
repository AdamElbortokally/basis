"use client";

import { useEffect, useState } from "react";
import type { PhoneData } from "../lib/types.ts";
import { ComparisonView } from "./ComparisonView.tsx";
import { PhoneSelects, compareHref } from "./ComparePicker.tsx";

/**
 * Pick any two phones and see the full comparison instantly, in the page.
 * The choice is kept in the address (?a=…&b=…) so it can be shared or bookmarked.
 * Every phone in the registry is available automatically — nothing to pre-build.
 */
export function LiveCompare({ phones }: { phones: PhoneData[] }) {
  const options = phones.map((p) => ({ slug: p.identity.slug, name: p.identity.model }));
  const [a, setA] = useState(options[0]?.slug ?? "");
  const [b, setB] = useState(options[1]?.slug ?? "");

  // Read ?a=&b= after the page loads (not during render, so the static HTML and the browser agree).
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const qa = q.get("a");
    const qb = q.get("b");
    const known = (s: string | null): s is string => !!s && options.some((o) => o.slug === s);
    if (known(qa)) setA(qa);
    if (known(qb)) setB(qb);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const choose = (x: string, y: string) => {
    setA(x);
    setB(y);
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("a", x);
      url.searchParams.set("b", y);
      window.history.replaceState(null, "", url);
    } catch {
      /* address bar update is a convenience only */
    }
  };

  const pa = phones.find((p) => p.identity.slug === a);
  const pb = phones.find((p) => p.identity.slug === b);

  return (
    <>
      <div className="section-shell">
        <div className="compare-picker live">
          <PhoneSelects options={options} a={a} b={b} onChange={choose} />
        </div>
      </div>
      {a === b ? (
        <p className="section-shell warnline">Choose two different phones to compare.</p>
      ) : pa && pb ? (
        <div className="live-compare">
          <ComparisonView a={pa} b={pb} headingLevel={2} />
          <p className="section-shell permalink">
            <a className="text-link" href={compareHref(a, b)}>
              Open this comparison as its own page <span>→</span>
            </a>
          </p>
        </div>
      ) : null}
    </>
  );
}
