// One plain line under each area score on a phone (components/AreaAnswers.tsx): "Fast at first, then loses over half its
// graphics speed". Made by rule from the two facts lib/area-answers.ts picks, for every phone, in both languages.
//
// The words never say more than the fact proves. They follow the fact's own rating, in the bands the site already uses
// for scores (lib/labels.ts): 6.5 and up is strong ("fast", "large"), 5 to 6.5 fair, 2.5 to 5 modest or just the figure,
// under 2.5 weak ("slow", "only 12MP"). The test name, the chip and the rating are in the section the row opens.
import { areaReasons } from "./area-answers.ts";
import { msg, t, type Locale } from "./i18n.ts";
import type { GroupScore, ScoredFactor } from "./scoring.ts";
import type { FactorKey } from "./types.ts";

type Vars = Record<string, string | number>;
/** `weak`: the words themselves name a drawback, so the line joins them with "but". */
export interface Phrase {
  text: string;
  vars?: Vars;
  weak?: boolean;
}

/** Stability under this means the phone really does lose more than half of its graphics speed. */
const HALF = 50;
/** From here up the speed holds; a low rating is then only the cap for slow graphics (lib/rubrics.ts, cappedBy). */
const STEADY = 80;

const band = (r: number, strong: string, fair: string, modest: string, weak: string): Phrase =>
  r >= 6.5 ? { text: strong } : r >= 5 ? { text: fair } : { text: r >= 2.5 ? modest : weak, weak: true };

/** The plain words for one counted fact, from its measure and rating. null: no wording for this fact. */
export function phrase(key: FactorKey, measure: number | string, rating: number, locale: Locale = "en"): Phrase | null {
  const r = rating;
  const n = Number(measure);
  const x = { x: measure };
  switch (key) {
    case "main-sensor-size":
      return band(r, msg("a large main camera sensor"), msg("a fairly large main camera sensor"), msg("a modest main camera sensor"), msg("a small main camera sensor"));
    case "telephoto-optical-zoom":
      return n <= 1 ? { text: msg("no telephoto camera"), weak: true } : { text: msg("{x}× optical zoom"), vars: x };
    case "ultrawide-resolution":
      if (n === 0) return { text: msg("no ultra-wide camera"), weak: true };
      return r < 5 ? { text: msg("only {x}MP on the ultra-wide camera"), vars: x, weak: true } : { text: msg("a {x}MP ultra-wide camera"), vars: x };
    case "independent-camera-score":
      return band(r, msg("a strong camera test result"), msg("a fair camera test result"), msg("a modest camera test result"), msg("a low camera test result"));
    case "max-4k-framerate":
      if (n === 0) return { text: msg("no 4K video"), weak: true };
      return r >= 6.5 ? { text: msg("smooth 4K video at {x}fps"), vars: x } : r >= 5 ? { text: msg("4K video at {x}fps"), vars: x } : { text: msg("4K video only at {x}fps"), vars: x, weak: true };
    case "pro-video-formats":
      return measure === "none" ? { text: msg("no pro video formats listed"), weak: true } : { text: msg("pro video formats for editing") };
    case "independent-video-score":
      return band(r, msg("a strong video test result"), msg("a fair video test result"), msg("a modest video test result"), msg("a low video test result"));
    case "display-refresh-rate":
      return r >= 6.5 ? { text: msg("a smooth {x}Hz screen"), vars: x } : r >= 5 ? { text: msg("a {x}Hz screen"), vars: x } : { text: msg("only a {x}Hz screen"), vars: x, weak: true };
    case "cooling-design":
      return { text: measure === "vapor-chamber" ? msg("a vapor chamber listed for cooling") : msg("graphite cooling listed") };
    case "gpu-benchmark":
      return band(r, msg("fast graphics"), msg("fairly fast graphics"), msg("modest graphics speed"), msg("slow graphics"));
    case "sustained-performance":
      if (r >= 5) return { text: msg("keeps about {x}% of its speed under load"), vars: { x: Math.round(n) } };
      if (n < HALF) return { text: msg("it loses over half its graphics speed"), weak: true };
      if (n < STEADY) return { text: msg("it loses about {x}% of its graphics speed"), vars: { x: Math.round(100 - n) }, weak: true };
      return { text: msg("a steady but not fast speed under load"), weak: true };
    case "display-size":
      // Rated on room to work only, so a normal size can rate low: the figure alone, and "small" only for truly small ones.
      return r >= 5 ? { text: msg("a large {x}-inch screen"), vars: x } : r >= 2 ? { text: msg("a {x}-inch screen"), vars: x } : { text: msg("a small {x}-inch screen"), vars: x, weak: true };
    case "ram":
      return r >= 2.5 ? { text: msg("{x}GB of memory"), vars: x } : { text: msg("only {x}GB of memory"), vars: x, weak: true };
    case "base-storage":
      return r >= 2.5 ? { text: msg("{x}GB of storage"), vars: x } : { text: msg("only {x}GB of storage"), vars: x, weak: true };
    case "software-support-years":
      if (n <= 2) return { text: msg("a short update promise"), weak: true };
      return r >= 2.5 ? { text: msg("{x} years of promised updates"), vars: x } : { text: msg("only {x} years of promised updates"), vars: x, weak: true };
    case "cpu-benchmark":
      return band(r, msg("a fast processor"), msg("a fairly fast processor"), msg("a modest processor"), msg("a slow processor"));
    case "display-peak-brightness":
      return r >= 2.5 ? { text: msg("{x} nits of peak brightness"), vars: { x: n.toLocaleString("en-US") } } : { text: msg("only {x} nits of peak brightness"), vars: { x: n.toLocaleString("en-US") }, weak: true };
    case "battery-capacity": {
      const v = { x: n.toLocaleString("en-US") };
      return r >= 6.5 ? { text: msg("a large {x}mAh battery"), vars: v } : r >= 2.5 ? { text: msg("a {x}mAh battery"), vars: v } : { text: msg("a small {x}mAh battery"), vars: v, weak: true };
    }
    case "wired-charging":
      return r >= 6.5 ? { text: msg("fast {x}W charging"), vars: x } : r >= 2.5 ? { text: msg("{x}W charging"), vars: x } : { text: msg("slow {x}W charging"), vars: x, weak: true };
    case "wireless-charging":
      if (n === 0) return { text: msg("no wireless charging listed"), weak: true };
      return r >= 2.5 ? { text: msg("{x}W wireless charging"), vars: x } : { text: msg("slow {x}W wireless charging"), vars: x, weak: true };
    case "independent-endurance": {
      const total = Math.round(n * 60);
      const time = t(locale, "{h}h {m}m", { h: String(Math.floor(total / 60)), m: String(total % 60).padStart(2, "0") });
      return r >= 6.5
        ? { text: msg("long measured battery life ({time})"), vars: { time } }
        : r >= 2.5
          ? { text: msg("{time} of measured battery life"), vars: { time } }
          : { text: msg("short measured battery life ({time})"), vars: { time }, weak: true };
    }
    default:
      return null;
  }
}

/** The independent test an area waits for, and how to say it is missing. */
const MISSING: [FactorKey, string][] = [
  ["independent-camera-score", msg("no verified camera test yet")],
  ["independent-video-score", msg("no verified video test yet")],
  ["gpu-benchmark", msg("no verified speed test yet")],
  ["cpu-benchmark", msg("no verified speed test yet")],
  ["independent-endurance", msg("no verified battery test yet")],
];

const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** The line for one area, ready to show. Always something: with no counted fact it says exactly that. */
export function areaLine(g: GroupScore, locale: Locale): string {
  const { helps, hurts } = areaReasons(g);
  const say = (f: ScoredFactor | null) => (f ? phrase(f.key, f.entry!.measure as number | string, f.rating as number, locale) : null);
  const words = (p: Phrase) => t(locale, p.text, p.vars);
  const up = say(helps);
  const down = say(hurts);
  if (up && down) {
    const stability = Number(hurts!.entry!.measure);
    if (helps!.key === "gpu-benchmark" && (helps!.rating as number) >= 6.5 && hurts!.key === "sustained-performance" && stability < STEADY)
      return stability < HALF
        ? t(locale, "Fast at first, then loses over half its graphics speed")
        : t(locale, "Fast at first, then loses about {x}% of its graphics speed", { x: Math.round(100 - stability) });
    return capital(t(locale, down.weak ? "{a}, but {b}" : "{a} and {b}", { a: words(up), b: words(down) }));
  }
  const one = up ?? down;
  const missing = MISSING.find(([key]) => g.factors.some((f) => f.key === key && !f.counted));
  if (!one) return capital(missing ? t(locale, missing[1]) : t(locale, "no verified facts yet"));
  return capital(missing ? t(locale, "{a}; {b}", { a: words(one), b: t(locale, missing[1]) }) : words(one));
}
