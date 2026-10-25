"use client";

import { useEffect, useMemo, useState } from "react";
import { supportOf, upgrade } from "../lib/insights.ts";
import { useCurrency } from "../lib/currency.ts";
import { fullName } from "../lib/names.ts";
import { usdIn } from "../lib/prices.ts";
import type { PhoneData } from "../lib/types.ts";

const VERDICT = { gain: "Better", loss: "Worse", same: "About the same", unknown: "Not enough evidence" } as const;

/**
 * "I have X, I'm looking at Y: what actually changes?" Framed from the phone you own, so every line is a
 * gain or a loss for you. Areas use the full-market scale (it compares across prices); concrete changes
 * come only from factors both phones have counted evidence for.
 */
export function UpgradeCheck({ phones }: { phones: PhoneData[] }) {
  const currency = useCurrency();
  const usd = (n: number) => usdIn(Math.abs(n), currency);
  const options = useMemo(() => [...phones].sort((a, b) => fullName(a).localeCompare(fullName(b))), [phones]);
  const [from, setFrom] = useState(options.find((p) => p.identity.slug === "iphone-17-pro")?.identity.slug ?? options[0]?.identity.slug ?? "");
  const [to, setTo] = useState(options.find((p) => p.identity.slug === "iphone-18-pro")?.identity.slug ?? options[1]?.identity.slug ?? "");

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const known = (s: string | null): s is string => !!s && options.some((p) => p.identity.slug === s);
    const f = q.get("from");
    const t = q.get("to");
    if (known(f)) setFrom(f);
    if (known(t)) setTo(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const choose = (f: string, t: string) => {
    setFrom(f);
    setTo(t);
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("from", f);
      url.searchParams.set("to", t);
      window.history.replaceState(null, "", url);
    } catch {
      /* address bar update is a convenience only */
    }
  };

  const a = options.find((p) => p.identity.slug === from);
  const b = options.find((p) => p.identity.slug === to);
  const r = a && b && a !== b ? upgrade(a, b) : null;
  const sa = a ? supportOf(a) : null;
  const sb = b ? supportOf(b) : null;
  const count = (tone: string) => r?.areas.filter((x) => x.tone === tone).length ?? 0;

  return (
    <div className="upgrade">
      <div className="compare-picker live">
        <label>
          The phone you have
          <select value={from} onChange={(e) => choose(e.target.value, to)}>
            {options.map((p) => (
              <option key={p.identity.slug} value={p.identity.slug}>
                {fullName(p)}
              </option>
            ))}
          </select>
        </label>
        <button type="button" className="vs swap" onClick={() => choose(to, from)} aria-label="Swap the two phones" title="Swap">
          → ⇄
        </button>
        <label>
          The phone you&rsquo;re considering
          <select value={to} onChange={(e) => choose(from, e.target.value)}>
            {options.map((p) => (
              <option key={p.identity.slug} value={p.identity.slug}>
                {fullName(p)}
              </option>
            ))}
          </select>
        </label>
      </div>

      {!r || !a || !b ? (
        <p className="warnline">Choose two different phones.</p>
      ) : (
        <div className="upgrade-result" aria-live="polite">
          <p className="result-label">Moving from the {a.identity.model} to the {b.identity.model}</p>
          <h3 className="upgrade-headline">
            {count("gain")} better · {count("loss")} worse · {count("same")} about the same
            {count("unknown") ? ` · ${count("unknown")} not enough evidence` : ""}
          </h3>
          {r.priceGap !== null ? (
            <p className="upgrade-price">
              {r.priceGap === 0
                ? "Same launch price."
                : `${r.priceGap > 0 ? `${usd(r.priceGap)} more` : `${usd(r.priceGap)} less`} at launch${r.priceConverted ? " (at least one price is converted from a non-US launch price)" : ""}.`}
            </p>
          ) : null}

          <ul className="upgrade-areas">
            {r.areas.map((x) => (
              <li key={x.id} className={`tone-${x.tone}`}>
                <b>{x.name}</b>
                <span>{VERDICT[x.tone]}</span>
                <small>
                  {x.from?.toFixed(1) ?? "—"} → {x.to?.toFixed(1) ?? "—"}
                </small>
              </li>
            ))}
          </ul>

          <div className="upgrade-lists">
            <div>
              <p className="detail-label">What you gain</p>
              {r.gains.length ? (
                <ul>
                  {r.gains.map((c) => (
                    <li key={c.key}>{c.text}</li>
                  ))}
                </ul>
              ) : (
                <p className="best-none">No measured or listed gains on the factors both phones have evidence for.</p>
              )}
            </div>
            <div>
              <p className="detail-label warn">What you give up</p>
              {r.losses.length ? (
                <ul>
                  {r.losses.map((c) => (
                    <li key={c.key}>{c.text}</li>
                  ))}
                </ul>
              ) : (
                <p className="best-none">Nothing measurable gets worse on the factors both phones have evidence for.</p>
              )}
            </div>
          </div>

          <p className="upgrade-support">
            <b>Updates:</b> {sa ? `the ${a.identity.model} is promised updates until about ${sa.until}` : `the ${a.identity.model} has no written update promise on Basis`}
            ; {sb ? `the ${b.identity.model} until about ${sb.until}` : `the ${b.identity.model} has no written update promise on Basis`}.
          </p>
          <p className="fine-print">
            Area verdicts use the full-market scale and the same 0.3-point margin as comparisons. Specific changes only list factors where
            both phones have verified evidence, so something missing here may simply not be measured yet.{" "}
            <a className="text-link" href={`/compare/?a=${encodeURIComponent(a.identity.slug)}&b=${encodeURIComponent(b.identity.slug)}`}>
              Full comparison <span>→</span>
            </a>
          </p>
        </div>
      )}
    </div>
  );
}
