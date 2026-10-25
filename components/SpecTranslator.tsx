"use client";

import { useMemo, useState } from "react";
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

const EXAMPLE =
  "6.78\" AMOLED, 1–120Hz. Rear: 200MP main 1/1.3-inch, 200MP 3x telephoto, 50MP ultra-wide. 4K 120fps, 10-bit Log. MediaTek Dimensity 9500. 12GB + 512GB. 7,000mAh, 80W wired, 50W wireless. Nano-SIM + eSIM. 5 years of OS updates.";

/** Plain-language consequence per factor, given its rubric rating. */
function consequence(key: FactorKey, rating: number): string {
  const hi = rating >= 7.5;
  const lo = rating < 4;
  switch (key) {
    case "main-sensor-size":
      // The rubric tops out at 1-inch, so 1/1.4-inch and up (6+) is already large for a phone.
      return rating >= 6 ? "A large sensor for a phone: cleaner low-light shots and natural background blur." : lo ? "A small sensor: fine in daylight, noisier indoors and at night." : "A mid-size sensor: good in daylight, decent indoors.";
    case "telephoto-optical-zoom":
      return rating >= 9 ? "A long telephoto: real optical reach for distant subjects." : "Optical zoom for portraits and moderate distances.";
    case "ultrawide-resolution":
      return hi ? "A high-resolution ultra-wide: detail holds up in landscapes and interiors." : "A basic ultra-wide: fine for wide shots, soft when cropped.";
    case "max-4k-framerate":
      return rating >= 9 ? "4K slow motion at full detail." : rating >= 5 ? "Smooth 4K for everyday video." : "4K is limited to lower frame rates.";
    case "pro-video-formats":
      return rating >= 8 ? "Footage you can colour-grade like a dedicated camera." : "Video is processed for you; little room to grade.";
    case "display-refresh-rate":
      return rating >= 7 ? "Smooth scrolling and fluid games." : "Standard smoothness.";
    case "display-size":
      return hi ? "A big screen for reading, video and split-screen; harder to use one-handed." : lo ? "Compact and one-hand friendly; less room for split-screen." : "A middle-ground size.";
    case "ram":
      return hi ? "Plenty of memory for many apps and on-device AI." : lo ? "Apps may reload when you switch between many." : "Enough memory for normal multitasking.";
    case "base-storage":
      return hi ? "Room for years of photos and video." : lo ? "Fills up quickly with photos, video and games." : "Comfortable for most people.";
    case "battery-capacity":
      return "Capacity is a starting point; real battery life depends on chip and screen efficiency.";
    case "wired-charging":
      return hi ? "Very fast top-ups: a short charge goes a long way." : lo ? "Slow charging by today's standards." : "Reasonably quick charging.";
    case "wireless-charging":
      return rating >= 5 ? "Fast wireless charging." : rating > 0 ? "Convenient wireless top-ups, but slow." : "No wireless charging.";
    case "software-support-years":
      return hi ? "A long update promise: years of security fixes and new features." : lo ? "A short update promise: plan to replace it sooner." : "A moderate update promise.";
    case "esim-support":
      return rating >= 10 ? "Use a local SIM and an eSIM together — handy for travel." : rating >= 7 ? "eSIM only: switch carriers without a SIM card, but no physical SIM slot." : "Physical SIM only.";
    case "satellite-messaging":
      return rating >= 10 ? "Send messages by satellite where the service is offered." : "Emergency help by satellite where the service is offered.";
    default:
      return FACTORS[key].meaning;
  }
}

function standing(stats: TranslatorStats, key: FactorKey, measure: number | string): string | null {
  const list = stats.numeric[key];
  if (typeof measure === "number" && list?.length) {
    const below = list.filter((v) => v < measure).length;
    const equal = list.filter((v) => v === measure).length;
    const share = Math.round((100 * below) / list.length);
    if (equal === list.length) return `Same as all ${list.length} phones on Basis with this figure.`;
    return `${share >= 50 ? `Higher than ${share}%` : `Lower than ${100 - share - Math.round((100 * equal) / list.length)}%`} of the ${list.length} phones on Basis with this figure.`;
  }
  const lv = stats.levels[key];
  if (typeof measure === "string" && lv) {
    const total = Object.values(lv).reduce((a, b) => a + b, 0);
    const same = lv[measure] ?? 0;
    return `${same} of ${total} phones on Basis with this figure have the same.`;
  }
  return null;
}

export function SpecTranslator({ stats }: { stats: TranslatorStats }) {
  const [text, setText] = useState("");
  const found = useMemo(() => translate(text), [text]);
  const chips = useMemo(() => findChips(text), [text]);

  return (
    <div className="translator">
      <label className="translator-input">
        <span className="detail-label">Paste a spec sheet, a product listing or a few specs</span>
        <textarea value={text} onChange={(e) => setText(e.target.value)} rows={6} placeholder={EXAMPLE} maxLength={5000} />
      </label>
      <p className="fine-print">
        Nothing you paste leaves your browser.{" "}
        <button type="button" className="advisor-reset" onClick={() => setText(EXAMPLE)}>
          Try an example
        </button>
      </p>

      {text.trim() && !found.length && !chips.length ? (
        <p className="warnline">No specs Basis knows how to read were found. Try including figures like &ldquo;5000mAh&rdquo;, &ldquo;120Hz&rdquo; or &ldquo;1/1.3-inch&rdquo;.</p>
      ) : null}

      {found.length || chips.length ? (
        <ol className="translator-out" aria-live="polite">
          {found.map((f) => {
            const rating = rateFactor(FACTORS[f.key], f.measure);
            return (
              <li key={f.key}>
                <div className="tr-head">
                  <b>{f.shown}</b>
                  <span>{FACTORS[f.key].name}</span>
                  {rating !== null ? <em>{rating.toFixed(1)}/10</em> : null}
                </div>
                <p>{rating !== null ? consequence(f.key, rating) : FACTORS[f.key].meaning}</p>
                <small>
                  {standing(stats, f.key, f.measure) ?? ""} Read from &ldquo;{f.source}&rdquo;.
                  {f.assumption ? ` ${f.assumption}` : ""}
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
                  <span>Chip</span>
                </div>
                {measured.length ? (
                  <p>
                    Basis has this chip in {measured.map((m, i) => (
                      <span key={m.slug}>
                        {i ? (i === measured.length - 1 ? " and " : ", ") : ""}
                        <a href={`/phones/${m.slug}/`}>{m.name}</a>
                      </span>
                    ))}
                    .{range(gpus) ? ` Measured graphics: ${range(gpus)} in 3DMark Wild Life Extreme.` : ""}
                    {range(cpus) ? ` Measured processor: ${range(cpus)} in Geekbench 6 multi-core.` : ""}
                    {!gpus.length && !cpus.length ? " No independent benchmark of it is on Basis yet." : ""}
                  </p>
                ) : (
                  <p>Basis has no phone with this chip yet, so it can&rsquo;t say how it performs.</p>
                )}
                <small>The same chip can perform differently in different phones, depending on cooling and tuning.</small>
              </li>
            );
          })}
        </ol>
      ) : null}
    </div>
  );
}
