"use client";

import { useMemo, useState } from "react";
import { href, t, type Locale } from "../lib/i18n.ts";
import { factorName } from "../lib/labels.ts";
import { useLocale } from "../lib/locale.tsx";
import { FACTORS } from "../lib/rubrics.ts";
import { rateFactor } from "../lib/scoring.ts";
import { findChips, translate } from "../lib/translate.ts";
import type { FactorKey } from "../lib/types.ts";

export interface TranslatorStats {
  /** Counted measures on Basis phones, per numeric factor, ascending. */
  numeric: Partial<Record<FactorKey, number[]>>;
  /** Counted level measures on Basis phones. */
  levels: Partial<Record<FactorKey, Record<string, number>>>;
  /** Measured results per chip, keyed by normalised chip name. */
  chips: Record<string, { name: string; slug: string; gpu: number | null; cpu: number | null }[]>;
  phoneCount: number;
}

const EXAMPLE_AR =
  "شاشة 6.78 بوصة AMOLED بتردد 1–120 هرتز. خلفية: كاميرا رئيسية 200 ميجابكسل 1/1.3 بوصة، عدسة تقريب 200 ميجابكسل 3x، عدسة واسعة 50 ميجابكسل. فيديو 4K بمعدل 120 إطار في الثانية، Log بدقة 10 بت. معالج MediaTek Dimensity 9500. رام 12 جيجابايت + تخزين 512 جيجابايت. بطارية 7000 مللي أمبير، شحن سلكي 80 واط، شحن لاسلكي 50 واط. شريحة نانو + شريحة إلكترونية. 5 سنوات من التحديثات.";

const EXAMPLE =
  "6.78\" AMOLED, 1–120Hz. Rear: 200MP main 1/1.3-inch, 200MP 3x telephoto, 50MP ultra-wide. 4K 120fps, 10-bit Log. MediaTek Dimensity 9500. 12GB + 512GB. 7,000mAh, 80W wired, 50W wireless. Nano-SIM + eSIM. 5 years of OS updates.";

/** Plain-language consequence per factor, given its rubric rating. */
function consequence(key: FactorKey, rating: number, locale: Locale): string {
  const T = (en: string) => t(locale, en);
  const hi = rating >= 7.5;
  const lo = rating < 4;
  switch (key) {
    case "main-sensor-size":
      // The rubric tops out at 1-inch, so 1/1.4-inch and up (6+) is already large for a phone.
      return rating >= 6 ? T("A large sensor for a phone: cleaner low-light shots and natural background blur.") : lo ? T("A small sensor: fine in daylight, noisier indoors and at night.") : T("A mid-size sensor: good in daylight, decent indoors.");
    case "telephoto-optical-zoom":
      return rating >= 9 ? T("A long telephoto: real optical reach for distant subjects.") : T("Optical zoom for portraits and moderate distances.");
    case "ultrawide-resolution":
      return hi ? T("A high-resolution ultra-wide: detail holds up in landscapes and interiors.") : T("A basic ultra-wide: fine for wide shots, soft when cropped.");
    case "max-4k-framerate":
      return rating >= 9 ? T("4K slow motion at full detail.") : rating >= 5 ? T("Smooth 4K for everyday video.") : T("4K is limited to lower frame rates.");
    case "pro-video-formats":
      return rating >= 8 ? T("Footage you can colour-grade like a dedicated camera.") : T("Video is processed for you; little room to grade.");
    case "display-refresh-rate":
      return rating >= 7 ? T("Smooth scrolling and fluid games.") : T("Standard smoothness.");
    case "display-size":
      return hi ? T("A big screen for reading, video and split-screen; harder to use one-handed.") : lo ? T("Compact and one-hand friendly; less room for split-screen.") : T("A middle-ground size.");
    case "ram":
      return hi ? T("Plenty of memory for many apps and on-device AI.") : lo ? T("Apps may reload when you switch between many.") : T("Enough memory for normal multitasking.");
    case "base-storage":
      return hi ? T("Room for years of photos and video.") : lo ? T("Fills up quickly with photos, video and games.") : T("Comfortable for most people.");
    case "battery-capacity":
      return T("Capacity is a starting point; real battery life depends on chip and screen efficiency.");
    case "wired-charging":
      return hi ? T("Very fast top-ups: a short charge goes a long way.") : lo ? T("Slow charging by today's standards.") : T("Reasonably quick charging.");
    case "wireless-charging":
      return rating >= 5 ? T("Fast wireless charging.") : rating > 0 ? T("Convenient wireless top-ups, but slow.") : T("No wireless charging.");
    case "software-support-years":
      return hi ? T("A long update promise: years of security fixes and new features.") : lo ? T("A short update promise: plan to replace it sooner.") : T("A moderate update promise.");
    case "esim-support":
      return rating >= 10 ? T("Use a local SIM and an eSIM together — handy for travel.") : rating >= 7 ? T("eSIM only: switch carriers without a SIM card, but no physical SIM slot.") : T("Physical SIM only.");
    case "satellite-messaging":
      return rating >= 10 ? T("Send messages by satellite where the service is offered.") : T("Emergency help by satellite where the service is offered.");
    default:
      return T(FACTORS[key].meaning);
  }
}

function standing(stats: TranslatorStats, key: FactorKey, measure: number | string, locale: Locale): string | null {
  const list = stats.numeric[key];
  if (typeof measure === "number" && list?.length) {
    const below = list.filter((v) => v < measure).length;
    const equal = list.filter((v) => v === measure).length;
    const share = Math.round((100 * below) / list.length);
    if (equal === list.length) return t(locale, "Same as all {n} phones on Basis with this figure.", { n: list.length });
    return share >= 50
      ? t(locale, "Higher than {p}% of the {n} phones on Basis with this figure.", { p: share, n: list.length })
      : t(locale, "Lower than {p}% of the {n} phones on Basis with this figure.", { p: 100 - share - Math.round((100 * equal) / list.length), n: list.length });
  }
  const lv = stats.levels[key];
  if (typeof measure === "string" && lv) {
    const total = Object.values(lv).reduce((a, b) => a + b, 0);
    const same = lv[measure] ?? 0;
    return t(locale, "{same} of {total} phones on Basis with this figure have the same.", { same, total });
  }
  return null;
}

/** The figure as Basis read it, in the page's language. */
function shown(locale: Locale, key: FactorKey, measure: number | string, fallback: string): string {
  if (locale === "en") return fallback;
  const n = String(measure);
  switch (key) {
    case "main-sensor-size":
      return (measure as number) >= 0.995 ? t(locale, "1-inch type") : t(locale, "1/{n}-inch type", { n: (1 / (measure as number)).toFixed(2).replace(/\.?0+$/, "") });
    case "telephoto-optical-zoom":
      return t(locale, "{n}× optical zoom", { n });
    case "ultrawide-resolution":
      return t(locale, "{n}MP ultra-wide", { n });
    case "max-4k-framerate":
      return t(locale, "4K at {n}fps", { n });
    case "display-refresh-rate":
      return t(locale, "{n}Hz", { n });
    case "display-size":
      return t(locale, "{n}-inch screen", { n });
    case "ram":
      return t(locale, "{n}GB RAM", { n });
    case "battery-capacity":
      return t(locale, "{n}mAh", { n: measure as number });
    case "wireless-charging":
      return t(locale, "{n}W wireless", { n });
    case "wired-charging":
      return t(locale, "{n}W wired", { n });
    case "software-support-years":
      return t(locale, "{n} years of updates", { n });
    case "base-storage": {
      const m = /^(\d+)(GB|TB) storage$/.exec(fallback);
      return m ? t(locale, /T/.test(m[2]) ? "{n}TB storage" : "{n}GB storage", { n: m[1] }) : fallback;
    }
    default:
      return fallback;
  }
}

export function SpecTranslator({ stats }: { stats: TranslatorStats }) {
  const locale = useLocale();
  const [text, setText] = useState("");
  const found = useMemo(() => translate(text), [text]);
  const chips = useMemo(() => findChips(text), [text]);

  return (
    <div className="translator">
      <label className="translator-input">
        <span className="detail-label">{t(locale, "Paste a spec sheet, a product listing or a few specs")}</span>
        <textarea value={text} onChange={(e) => setText(e.target.value)} rows={6} placeholder={locale === "ar" ? EXAMPLE_AR : EXAMPLE} maxLength={5000} />
      </label>
      <p className="fine-print">
        {t(locale, "Nothing you paste leaves your browser.")}{" "}
        <button type="button" className="advisor-reset" onClick={() => setText(locale === "ar" ? EXAMPLE_AR : EXAMPLE)}>
          {t(locale, "Try an example")}
        </button>
      </p>

      {text.trim() && !found.length && !chips.length ? (
        <p className="warnline">{t(locale, "No specs Basis knows how to read were found. Try including figures like “5000mAh”, “120Hz” or “1/1.3-inch”.")}</p>
      ) : null}

      {found.length || chips.length ? (
        <ol className="translator-out" aria-live="polite">
          {found.map((f) => {
            const rating = rateFactor(FACTORS[f.key], f.measure);
            return (
              <li key={f.key}>
                <div className="tr-head">
                  <b>{shown(locale, f.key, f.measure, f.shown)}</b>
                  <span>{factorName(locale, f.key)}</span>
                  {rating !== null ? <em>{rating.toFixed(1)}/10</em> : null}
                </div>
                <p>{rating !== null ? consequence(f.key, rating, locale) : t(locale, FACTORS[f.key].meaning)}</p>
                <small>
                  {standing(stats, f.key, f.measure, locale) ?? ""} {t(locale, "Read from {source}.", { source: locale === "ar" ? `«${f.source}»` : `“${f.source}”` })}
                  {f.assumption ? ` ${t(locale, f.assumption)}` : ""}
                </small>
              </li>
            );
          })}
          {chips.map((c) => {
            const measured = stats.chips[c] ?? [];
            const gpus = measured.map((m) => m.gpu).filter((x): x is number => x !== null);
            const cpus = measured.map((m) => m.cpu).filter((x): x is number => x !== null);
            const range = (xs: number[]) =>
              xs.length ? (Math.min(...xs) === Math.max(...xs) ? xs[0].toLocaleString("en-US") : `${Math.min(...xs).toLocaleString("en-US")}–${Math.max(...xs).toLocaleString("en-US")}`) : null;
            return (
              <li key={c}>
                <div className="tr-head">
                  <b style={{ textTransform: "capitalize" }}>{c}</b>
                  <span>{t(locale, "Chip")}</span>
                </div>
                {measured.length ? (
                  <p>
                    {t(locale, "Basis has this chip in")}{" "}
                    {measured.map((m, i) => (
                      <span key={m.slug}>
                        {i ? (i === measured.length - 1 ? t(locale, " and ") : locale === "ar" ? "، " : ", ") : ""}
                        <a href={href(locale, `/phones/${m.slug}/`)}>{m.name}</a>
                      </span>
                    ))}
                    .{range(gpus) ? ` ${t(locale, "Measured graphics: {r} in 3DMark Wild Life Extreme.", { r: range(gpus)! })}` : ""}
                    {range(cpus) ? ` ${t(locale, "Measured processor: {r} in Geekbench 6 multi-core.", { r: range(cpus)! })}` : ""}
                    {!gpus.length && !cpus.length ? ` ${t(locale, "No independent benchmark of it is on Basis yet.")}` : ""}
                  </p>
                ) : (
                  <p>{t(locale, "Basis has no phone with this chip yet, so it can't say how it performs.")}</p>
                )}
                <small>{t(locale, "The same chip can perform differently in different phones, depending on cooling and tuning.")}</small>
              </li>
            );
          })}
        </ol>
      ) : null}
    </div>
  );
}
