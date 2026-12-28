"use client";

import { useEffect, useState } from "react";
import { arrow, t } from "../lib/i18n.ts";
import { useLocale } from "../lib/locale.tsx";
import { ensureMarket } from "../lib/scoring.ts";
import type { PhoneData } from "../lib/types.ts";
import { ComparisonView } from "./ComparisonView.tsx";
import { PhoneSelects, compareHref } from "./ComparePicker.tsx";
import { ThreeWayView } from "./ThreeWayView.tsx";

/**
 * Pick any two phones and see the full comparison instantly, in the page, or add a third for an area-by-area
 * view of all three (components/ThreeWayView.tsx) with links to each pair's full comparison.
 * The choice is kept in the address (?a=…&b=…, plus &c=… for a third phone) so it can be shared or bookmarked.
 * Every phone in the registry is available automatically — nothing to pre-build.
 */
export function LiveCompare({ phones, start }: { phones: PhoneData[]; start: [string, string] }) {
  ensureMarket(phones);
  const locale = useLocale();
  const options = phones.map((p) => ({ slug: p.identity.slug, name: p.identity.model }));
  // The newest phones are the least tested, so opening on them answered nothing. `start` is a pair with clear answers.
  const [a, setA] = useState(start[0]);
  const [b, setB] = useState(start[1]);
  // The optional third phone: "" when only two are being compared.
  const [c, setC] = useState("");

  // Read ?a=&b= after the page loads (not during render, so the static HTML and the browser agree).
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    // ?pair=a-vs-b comes from old comparison-page addresses (redirected by vercel.json).
    const [pairA, pairB] = (q.get("pair") ?? "").split("-vs-");
    const qa = q.get("a") ?? pairA ?? null;
    const qb = q.get("b") ?? pairB ?? null;
    const qc = q.get("c");
    const known = (s: string | null): s is string => !!s && options.some((o) => o.slug === s);
    if (known(qa)) setA(qa);
    if (known(qb)) setB(qb);
    // Only one phone given (e.g. "compare with any phone" from a phone page): pair it with a starting phone.
    else if (known(qa)) setB([...start, ...options.map((o) => o.slug)].find((s) => s !== qa && s !== qc) ?? "");
    if (known(qc)) setC(qc);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const choose = (x: string, y: string, z = c) => {
    setA(x);
    setB(y);
    setC(z);
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("a", x);
      url.searchParams.set("b", y);
      if (z) url.searchParams.set("c", z);
      else url.searchParams.delete("c");
      window.history.replaceState(null, "", url);
    } catch {
      /* address bar update is a convenience only */
    }
  };

  const pa = phones.find((p) => p.identity.slug === a);
  const pb = phones.find((p) => p.identity.slug === b);
  const pc = c ? phones.find((p) => p.identity.slug === c) : undefined;
  const distinct = new Set([a, b, ...(pc ? [c] : [])]).size === (pc ? 3 : 2);
  const addThird = () => choose(a, b, options.find((o) => o.slug !== a && o.slug !== b)?.slug ?? "");

  return (
    <>
      <div className="section-shell">
        <div className="compare-picker live">
          <PhoneSelects options={options} a={a} b={b} onChange={(x, y) => choose(x, y)} />
        </div>
        <div className="compare-third">
          {pc ? (
            <>
              <label>
                {t(locale, "Third phone")}
                <select value={c} onChange={(e) => choose(a, b, e.target.value)}>
                  {options.map((o) => (
                    <option key={o.slug} value={o.slug}>
                      {o.name}
                    </option>
                  ))}
                </select>
              </label>
              <button type="button" className="text-link" onClick={() => choose(a, b, "")}>
                {t(locale, "Remove the third phone")}
              </button>
            </>
          ) : (
            <button type="button" className="text-link" onClick={addThird}>
              + {t(locale, "Add a third phone")}
            </button>
          )}
        </div>
      </div>
      {!distinct ? (
        <p className="section-shell warnline">{t(locale, pc ? "Choose three different phones to compare." : "Choose two different phones to compare.")}</p>
      ) : pa && pb && pc ? (
        <div className="live-compare">
          <ThreeWayView phones={[pa, pb, pc]} locale={locale} pairHref={(x, y) => compareHref(x, y, locale)} />
          <p className="section-shell permalink">
            <a className="text-link" href={compareHref(a, b, locale, c)}>
              {t(locale, "Link to this comparison")} <span>{arrow(locale)}</span>
            </a>
          </p>
        </div>
      ) : pa && pb ? (
        <div className="live-compare">
          <ComparisonView a={pa} b={pb} headingLevel={2} locale={locale} />
          <p className="section-shell permalink">
            <a className="text-link" href={compareHref(a, b, locale)}>
              {t(locale, "Link to this comparison")} <span>{arrow(locale)}</span>
            </a>
          </p>
        </div>
      ) : null}
    </>
  );
}
