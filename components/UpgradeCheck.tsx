"use client";

import { useEffect, useMemo, useState } from "react";
import { securityOnly, supportOf, upgrade } from "../lib/insights.ts";
import { useCurrency } from "../lib/currency.ts";
import { arrow, href, msg, t } from "../lib/i18n.ts";
import { useLocale } from "../lib/locale.tsx";
import { fullName } from "../lib/names.ts";
import { usdIn } from "../lib/prices.ts";
import type { PhoneData } from "../lib/types.ts";

const VERDICT = { gain: msg("Better"), loss: msg("Worse"), same: msg("About the same"), unknown: msg("Not enough evidence") } as const;

/**
 * "I have X, I'm looking at Y: what actually changes?" Framed from the phone you own, so every line is a
 * gain or a loss for you. Areas use the full-market scale (it compares across prices); concrete changes
 * come only from factors both phones have counted evidence for.
 */
export function UpgradeCheck({ phones }: { phones: PhoneData[] }) {
  const currency = useCurrency();
  const locale = useLocale();
  const usd = (n: number) => usdIn(Math.abs(n), currency, {}, locale);
  const options = useMemo(() => [...phones].sort((a, b) => fullName(a).localeCompare(fullName(b))), [phones]);
  const [from, setFrom] = useState(options.find((p) => p.identity.slug === "iphone-17-pro")?.identity.slug ?? options[0]?.identity.slug ?? "");
  const [to, setTo] = useState(options.find((p) => p.identity.slug === "iphone-18-pro")?.identity.slug ?? options[1]?.identity.slug ?? "");

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const known = (s: string | null): s is string => !!s && options.some((p) => p.identity.slug === s);
    const f = q.get("from");
    const target = q.get("to");
    if (known(f)) setFrom(f);
    if (known(target)) setTo(target);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const choose = (f: string, target: string) => {
    setFrom(f);
    setTo(target);
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("from", f);
      url.searchParams.set("to", target);
      window.history.replaceState(null, "", url);
    } catch {
      /* address bar update is a convenience only */
    }
  };

  const a = options.find((p) => p.identity.slug === from);
  const b = options.find((p) => p.identity.slug === to);
  const r = a && b && a !== b ? upgrade(a, b, locale) : null;
  const sa = a ? supportOf(a, locale) : null;
  const sb = b ? supportOf(b, locale) : null;
  const count = (tone: string) => r?.areas.filter((x) => x.tone === tone).length ?? 0;

  return (
    <div className="upgrade">
      <div className="compare-picker live">
        <label>
          {t(locale, "The phone you have")}
          <select value={from} onChange={(e) => choose(e.target.value, to)}>
            {options.map((p) => (
              <option key={p.identity.slug} value={p.identity.slug}>
                {fullName(p)}
              </option>
            ))}
          </select>
        </label>
        <button type="button" className="vs swap" onClick={() => choose(to, from)} aria-label={t(locale, "Swap the two phones")} title={t(locale, "Swap")}>
          {arrow(locale)} ⇄
        </button>
        <label>
          {t(locale, "The phone you're considering")}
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
        <p className="warnline">{t(locale, "Choose two different phones.")}</p>
      ) : (
        <div className="upgrade-result" aria-live="polite">
          <p className="result-label">{t(locale, "Moving from the {a} to the {b}", { a: a.identity.model, b: b.identity.model })}</p>
          <h3 className="upgrade-headline">
            {t(locale, "{g} better · {l} worse · {s} about the same", { g: count("gain"), l: count("loss"), s: count("same") })}
            {count("unknown") ? ` · ${t(locale, "{n} not enough evidence", { n: count("unknown") })}` : ""}
          </h3>
          {r.priceGap !== null ? (
            <p className="upgrade-price">
              {r.priceGap === 0
                ? t(locale, "Same launch price.")
                : t(
                    locale,
                    r.priceGap > 0
                      ? r.priceConverted
                        ? "{price} more at launch (at least one price is converted from a non-US launch price)."
                        : "{price} more at launch."
                      : r.priceConverted
                        ? "{price} less at launch (at least one price is converted from a non-US launch price)."
                        : "{price} less at launch.",
                    { price: usd(r.priceGap) },
                  )}
            </p>
          ) : null}

          <ul className="upgrade-areas">
            {r.areas.map((x) => (
              <li key={x.id} className={`tone-${x.tone}`}>
                <b>{x.name}</b>
                <span>{t(locale, VERDICT[x.tone])}</span>
                <small>
                  {x.from?.toFixed(1) ?? "—"} {arrow(locale)} {x.to?.toFixed(1) ?? "—"}
                </small>
              </li>
            ))}
          </ul>

          <div className="upgrade-lists">
            <div>
              <p className="detail-label">{t(locale, "What you gain")}</p>
              {r.gains.length ? (
                <ul>
                  {r.gains.map((c) => (
                    <li key={c.key}>{c.text}</li>
                  ))}
                </ul>
              ) : (
                <p className="best-none">{t(locale, "No measured or listed gains on the factors both phones have evidence for.")}</p>
              )}
            </div>
            <div>
              <p className="detail-label warn">{t(locale, "What you give up")}</p>
              {r.losses.length ? (
                <ul>
                  {r.losses.map((c) => (
                    <li key={c.key}>{c.text}</li>
                  ))}
                </ul>
              ) : (
                <p className="best-none">{t(locale, "Nothing measurable gets worse on the factors both phones have evidence for.")}</p>
              )}
            </div>
          </div>

          <p className="upgrade-support">
            <b>{t(locale, "Updates:")}</b>{" "}
            {sa
              ? t(locale, "Basis estimates the {phone} gets both OS and security updates until about {date}", { phone: a.identity.model, date: sa.until })
              : securityOnly(a)
                ? t(locale, "the maker of the {phone} promises security updates, but no number of system upgrades", { phone: a.identity.model })
                : t(locale, "the {phone} has no written update promise on Basis", { phone: a.identity.model })}
            {locale === "ar" ? "؛ " : "; "}
            {sb
              ? t(locale, "the {phone} until about {date}", { phone: b.identity.model, date: sb.until })
              : securityOnly(b)
                ? t(locale, "the maker of the {phone} promises security updates, but no number of system upgrades", { phone: b.identity.model })
                : t(locale, "the {phone} has no written update promise on Basis", { phone: b.identity.model })}
            .
          </p>
          <p className="fine-print">
            {t(
              locale,
              "Area verdicts use the full-market scale and the same 0.3-point margin as comparisons. Specific changes only list factors where both phones have verified evidence, so something missing here may simply not be measured yet.",
            )}{" "}
            <a
              className="text-link"
              href={`${href(locale, "/compare/")}?a=${encodeURIComponent(a.identity.slug)}&b=${encodeURIComponent(b.identity.slug)}`}
            >
              {t(locale, "Full comparison")} <span>{arrow(locale)}</span>
            </a>
          </p>
        </div>
      )}
    </div>
  );
}
