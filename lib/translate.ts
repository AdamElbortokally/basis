// Spec translator: reads pasted spec-sheet text and finds the figures Basis knows how to interpret.
// It only reports what it finds in the text — it never fills in a spec that isn't there.
import { msg } from "./i18n.ts";
import type { FactorKey } from "./types.ts";

export interface Found {
  key: FactorKey;
  /** The figure as Basis reads it, e.g. "1/1.3-inch type". */
  shown: string;
  /** Rubric measure (number or level key). */
  measure: number | string;
  /** The matched text, so the reader can see what was read. */
  source: string;
  /** Set when the text had several candidates and one was chosen. */
  assumption?: string;
}

const toNum = (s: string) => Number(s.replace(/,/g, ""));
const all = (re: RegExp, text: string) => [...text.matchAll(re)];

/** Chip names as written on spec sheets, normalised so "Snapdragon® 8 Elite Gen 5 for Galaxy" matches "Snapdragon 8 Elite Gen 5". */
export const CHIP_RE =
  /(Snapdragon\s+\d(?:\s*s)?\s+(?:Elite(?:\s+Gen\s*\d)?|Gen\s*\d)|Snapdragon\s+\d{3}[A-Za-z+]?|Dimensity\s+\d{3,4}(?:\s*(?:Pro|Ultra|Plus|e|M))?|Exynos\s+\d{3,4}|Tensor\s+G\d|A\d{2}\s+(?:Pro|Bionic)|A\d{2}(?=\s+chip)|Helio\s+[A-Z]\d{2,3}|Unisoc\s+T\d{3,4}|Kirin\s+\d{3,4})/gi;

export const normChip = (s: string) =>
  s.replace(/®|™/g, "").replace(/\s+/g, " ").replace(/gen\s*(\d)/i, "gen $1").trim().toLowerCase();

export function findChips(text: string): string[] {
  return [...new Set(all(CHIP_RE, arabicToSpec(text).replace(/®|™/g, "")).map((m) => normChip(m[1])))];
}

/**
 * Arabic spec sheets ("5000 مللي أمبير"، "120 هرتز"، "شحن سلكي 45 واط") read as their English equivalents,
 * so the same rules apply. Arabic-Indic digits become Western digits. Only units and fixed spec words
 * are mapped; no figure is added or changed.
 */
export function arabicToSpec(text: string): string {
  if (!/[\u0600-\u06FF]/.test(text)) return text;
  const pairs: [RegExp, string][] = [
    [/[٠-٩]/g, ""],
    [/٫/g, "."],
    [/٬/g, ","],
    // Units only right after a number, so they can't match inside other words ("وات" in "سنوات").
    [/(\d)\s*(?:مل+ي|ملل?ي)\s*[أا]م?بير(?:\s*\/?\s*ساعة)?/g, "$1mAh"],
    [/(\d)\s*(?:هيرتز|هرتز)/g, "$1Hz"],
    [/(\d)\s*(?:ميجا\s*بكسل|ميغا\s*بكسل|ميجابكسل|ميغابكسل)/g, "$1MP"],
    [/(\d)\s*(?:جيجا\s*بايت|غيغا\s*بايت|جيجابايت|جيجا)/g, "$1GB"],
    [/(\d)\s*(?:تيرا\s*بايت|تيرابايت)/g, "$1TB"],
    [/(\d(?:[.,]\d+)?)\s*(?:بوصة|إنش|انش|بوصه)/g, '$1"'],
    [/(\d)\s*(?:واط|وات)(?![\u0621-\u064A])/g, "$1W"],
    [/إطار(?:ات)?\s*(?:في|\/)\s*الثانية|إطار\/ث|fps/g, "fps"],
    [/شحن\s*لا\s*سلكي|الشحن\s*اللاسلكي|شحن\s*لاسلكي/g, "wireless charging"],
    [/شحن\s*سلكي|الشحن\s*السلكي|شحن\s*سريع/g, "wired charging"],
    [/تقريب\s*بصري|زووم\s*بصري|زوم\s*بصري/g, "optical zoom"],
    [/(?:عدسة|كاميرا)?\s*(?:فائقة|واسعة)\s*(?:الاتساع|الزاوية|جدًا|جدا)|(?:عدسة|كاميرا|زاوية)\s*واسعة|ألترا\s*وايد|الترا\s*وايد/g, "ultra-wide"],
    [/ذاكرة\s*(?:الوصول\s*)?العشوائية|ذاكرة\s*عشوائية|رام/g, "RAM"],
    [/سعة\s*(?:ال)?تخزين|ذاكرة\s*داخلية|تخزين/g, "storage"],
    [/(\d+)\s*(?:سنوات|سنين|أعوام)\s*(?:من\s*)?(?:تحديثات|التحديثات)(?:\s*(?:نظام|أندرويد|النظام))?/g, "$1 years of OS updates"],
    [/شريحة\s*(?:إلكترونية|الكترونية|مدمجة)|إي\s*سيم|اي\s*سيم/g, "eSIM"],
    [/شريحة\s*(?:نانو|فعلية)|نانو\s*سيم/g, "Nano-SIM"],
    [/الأقمار\s*الصناعية|القمر\s*الصناعي|عبر\s*الأقمار\s*الصناعية/g, "satellite"],
    [/حركة\s*بطيئة/g, "slow motion"],
    [/\bLog\s*(?:بدقة|ب)?\s*10\s*بت/gi, "10-bit Log"],
    [/(?:فيديو|تصوير)\s*(?:بصيغة\s*)?(?:لوج|Log)/gi, "Log video"],
    [/لوج|سجل\s*لوج/g, "Log"],
    [/الكاميرا\s*الرئيسية|الرئيسية/g, "main"],
    [/عدسة\s*تقريب|تيليفوتو|تليفوتو/g, "telephoto"],
    [/شاشة/g, "display"],
    [/بطارية/g, "battery"],
  ];
  let out = text.replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));
  for (const [re, to] of pairs.slice(1)) out = out.replace(re, to);
  // Arabic puts the label first ("RAM 12GB", "ultra-wide 50MP"); English sheets put it last.
  out = out
    .replace(/\bRAM\s*(\d{1,2})\s*GB/g, "$1GB RAM")
    .replace(/\bstorage\s*(\d{2,4})\s*(GB|TB)/g, "$1$2 storage")
    .replace(/\bultra-wide\s*(\d{1,3})\s*MP/g, "$1MP ultra-wide")
    .replace(/\btelephoto\s*(\d{1,3})\s*MP\s*(\d(?:\.\d)?)\s*x/gi, "$1MP $2x telephoto");
  return out.replace(/،/g, ",").replace(/؛/g, ";");
}

export function translate(input: string): Found[] {
  const text = arabicToSpec(input);
  const t = text.replace(/[″”“]/g, '"').replace(/®|™/g, "").slice(0, 5000);
  const out: Found[] = [];

  // Sensor size: 1/1.3", 1/1.56-inch, 1-inch type. The largest listed is taken as the main camera.
  const sensors = [
    ...all(/\b1\s*\/\s*(\d(?:\.\d{1,2})?)\s*(?:"|-?\s?inch|\s?in\b|-type|\s?type)/gi, t).map((m) => ({ v: 1 / Number(m[1]), s: m[0] })),
    ...all(/\b1(?:\.0)?\s*(?:"|-inch|\s?inch)[\s-]*(?:type|sensor)/gi, t).map((m) => ({ v: 1, s: m[0] })),
  ].filter((x) => x.v > 0.1 && x.v <= 1);
  if (sensors.length) {
    const best = sensors.sort((a, b) => b.v - a.v)[0];
    out.push({
      key: "main-sensor-size",
      measure: Math.round(best.v * 1000) / 1000,
      shown: best.v >= 0.995 ? "1-inch type" : `1/${(1 / best.v).toFixed(2).replace(/\.?0+$/, "")}-inch type`,
      source: best.s.trim(),
      assumption: sensors.length > 1 ? msg("Several sensor sizes listed; the largest is assumed to be the main camera.") : undefined,
    });
  }

  // Optical zoom: "5x optical", "3.5× periscope", "telephoto ... 3x".
  const zooms = [
    ...all(/(?<![\d.])(\d{1,2}(?:\.\d)?)\s*[x×]\s*(?:optical(?!\s*quality)|periscope|telephoto|tele\b)/gi, t),
    ...all(/(?:periscope|telephoto)[^.;\n]{0,40}?(\d(?:\.\d)?)\s*[x×]/gi, t),
  ]
    .map((m) => ({ v: Number(m[1]), s: m[0] }))
    .filter((x) => x.v >= 1.5 && x.v <= 10);
  if (zooms.length) {
    const z = zooms.sort((a, b) => b.v - a.v)[0];
    out.push({ key: "telephoto-optical-zoom", measure: z.v, shown: `${z.v}× optical zoom`, source: z.s.trim() });
  }

  // Ultra-wide resolution.
  const uw = all(/(\d{1,3})\s*MP[^.;,\n\d]{0,25}?ultra[\s-]?wide|ultra[\s-]?wide[^.;,\n\d]{0,25}?(\d{1,3})\s*MP/gi, t)[0];
  if (uw) {
    const v = Number(uw[1] ?? uw[2]);
    out.push({ key: "ultrawide-resolution", measure: v, shown: `${v}MP ultra-wide`, source: uw[0].trim() });
  }

  // Highest 4K frame rate.
  const k4 = all(/4K[^.;\n]{0,30}?(\d{2,3})\s*(?:fps|p\b)|4K\s*@\s*(\d{2,3})/gi, t)
    .map((m) => ({ v: Number(m[1] ?? m[2]), s: m[0] }))
    .filter((x) => [24, 25, 30, 48, 50, 60, 100, 120].includes(x.v));
  if (k4.length) {
    const k = k4.sort((a, b) => b.v - a.v)[0];
    out.push({ key: "max-4k-framerate", measure: k.v, shown: `4K at ${k.v}fps`, source: k.s.trim(), assumption: /slo|slow/i.test(k.s) ? msg("This may be a slow-motion mode, which Basis does not count.") : undefined });
  }

  // Pro video formats.
  const raw = /\b(prores|raw video|apv\b|blackmagic raw)/i.exec(t);
  const log = /\b(log\s*video|log\s*profile|apple log|o-log|v-log|log2|10-bit log|\blog\b recording|samsung log|xiaomi log)/i.exec(t);
  if (log || raw) {
    out.push({
      key: "pro-video-formats",
      measure: log && raw ? "log-and-raw" : log ? "log" : "none",
      shown: log && raw ? "Log and RAW/ProRes-class video" : log ? "Log video" : "RAW-class video listed without a log profile",
      source: (log ?? raw)![0],
    });
  }

  // Refresh rate.
  const hz = all(/(\d{2,3})\s*Hz/gi, t)
    .map((m) => ({ v: Number(m[1]), s: m[0] }))
    .filter((x) => x.v >= 60 && x.v <= 185);
  if (hz.length) {
    const h = hz.sort((a, b) => b.v - a.v)[0];
    out.push({ key: "display-refresh-rate", measure: h.v, shown: `${h.v}Hz`, source: h.s });
  }

  // Display size: a 5–8.5 inch figure.
  const sizes = all(/(\d\.\d{1,2})\s*(?:"|-?\s?inch(?:es)?|\s?in\b)/gi, t)
    .map((m) => ({ v: Number(m[1]), s: m[0] }))
    .filter((x) => x.v >= 5 && x.v <= 8.5);
  if (sizes.length) {
    const d = sizes.sort((a, b) => b.v - a.v)[0];
    out.push({ key: "display-size", measure: d.v, shown: `${d.v}-inch screen`, source: d.s.trim(), assumption: sizes.length > 1 ? msg("Several screen sizes listed; the largest is used.") : undefined });
  }

  // RAM and storage: "12GB + 256GB", "12 GB RAM", "512GB storage".
  const combo = /(\d{1,2})\s*GB\s*(?:RAM\s*)?\+\s*(\d{2,4})\s*(GB|TB)/i.exec(t);
  const ram = combo ? Number(combo[1]) : Number((/(\d{1,2})\s*GB\s*(?:of\s+)?(?:LPDDR\w*\s*)?RAM/i.exec(t) ?? [])[1] ?? NaN);
  if (ram >= 2 && ram <= 24) out.push({ key: "ram", measure: ram, shown: `${ram}GB RAM`, source: combo ? combo[0] : (/(\d{1,2})\s*GB\s*(?:of\s+)?(?:LPDDR\w*\s*)?RAM/i.exec(t) as RegExpExecArray)[0] });
  const storeMatch = combo ?? /(\d{2,4})\s*(GB|TB)\s*(?:of\s+)?(?:storage|ROM|UFS|internal)/i.exec(t);
  if (storeMatch) {
    const n = combo ? Number(combo[2]) : Number(storeMatch[1]);
    const unit = combo ? combo[3] : storeMatch[2];
    const gb = unit.toUpperCase() === "TB" ? n * 1024 : n;
    if (gb >= 32 && gb <= 2048) out.push({ key: "base-storage", measure: gb, shown: `${n}${unit.toUpperCase()} storage`, source: storeMatch[0] });
  }

  // Battery.
  const mah = all(/(\d[\d,]{2,5})\s*mAh/gi, t)
    .map((m) => ({ v: toNum(m[1]), s: m[0] }))
    .filter((x) => x.v >= 1500 && x.v <= 12000);
  if (mah.length) {
    // Basis scores the typical (rated-average) capacity; with no label, the lowest figure listed.
    const typical = all(/typical[^.;\n\d]{0,20}?(\d[\d,]{2,5})\s*mAh|(\d[\d,]{2,5})\s*mAh\s*\(?typical/gi, t).map((m) => toNum(m[1] ?? m[2]))[0];
    const b = typical ? mah.find((x) => x.v === typical) ?? mah[0] : mah.sort((a, c) => a.v - c.v)[0];
    out.push({
      key: "battery-capacity",
      measure: b.v,
      shown: `${b.v.toLocaleString("en-US")}mAh`,
      source: b.s,
      assumption: mah.length > 1 ? (typical ? msg("Several capacities listed; the typical figure is used, as on Basis phone pages.") : msg("Several capacities listed; the lowest is used.")) : undefined,
    });
  }

  // Charging: wireless first so its wattage isn't read as wired.
  const wl = /(\d{1,3})\s*W[^.;,\n\d]{0,20}?(?:wireless|airvooc|magsafe|qi2)|(?:wireless|airvooc|magsafe|qi2)[^.;\n\d]{0,25}?(\d{1,3})\s*W\b/i.exec(t);
  const wlW = wl ? Number(wl[1] ?? wl[2]) : null;
  if (wl && wlW! > 0 && wlW! <= 100) out.push({ key: "wireless-charging", measure: wlW!, shown: `${wlW}W wireless`, source: wl[0].trim() });
  const wired = all(/(\d{2,3})\s*W\b(?![^.;,\n\d]{0,20}?(?:wireless|airvooc|magsafe|qi2|reverse))/gi, t.replace(wl?.[0] ?? "\u0000", " "))
    .map((m) => ({ v: Number(m[1]), s: m[0] }))
    .filter((x) => x.v >= 10 && x.v <= 240);
  if (wired.length && /charg|wired|vooc|flashcharge|hypercharge|supercharge|usb|pd\b/i.test(t)) {
    const w = wired.sort((a, b) => b.v - a.v)[0];
    out.push({ key: "wired-charging", measure: w.v, shown: `${w.v}W wired`, source: w.s, assumption: msg("Read as the wired charging maximum; check it isn't a speaker or adapter rating.") });
  }

  // Update promise.
  const up = /(\d)\s*(?:years?|yrs?)\s+(?:of\s+)?(?:OS|Android|security|software|system)?\s*(?:and\s+\w+\s+)?(?:updates?|upgrades?|support|patches)/i.exec(t) ??
    /(\d)\s+(?:generations\s+of\s+)?(?:OS|Android)\s+(?:upgrades|updates)/i.exec(t);
  if (up) {
    const v = Number(up[1]);
    if (v >= 1 && v <= 10) out.push({ key: "software-support-years", measure: v, shown: `${v} years of updates`, source: up[0], assumption: /generation/i.test(up[0]) ? msg("Counted as years; check the brand's wording.") : undefined });
  }

  // SIM and satellite.
  if (/\besim\b/i.test(t)) {
    const physical = /nano[\s-]?sim|physical sim|sim tray|dual sim|sim\s*1/i.test(t);
    const only = /esim[\s-]only|dual esim/i.test(t) && !physical;
    out.push({ key: "esim-support", measure: only ? "esim-only" : physical ? "physical-and-esim" : "esim-only", shown: only || !physical ? "eSIM (no physical SIM mentioned)" : "Physical SIM and eSIM", source: (/[^.;\n]{0,30}esim[^.;\n]{0,30}/i.exec(t) as RegExpExecArray)[0].trim() });
  }
  const sat = /satellite\s+(sos|emergency|messaging|messages|texting|calling|communication|connectivity)/i.exec(t);
  if (sat) out.push({ key: "satellite-messaging", measure: /sos|emergency/i.test(sat[1]) ? "emergency-only" : "messaging", shown: /sos|emergency/i.test(sat[1]) ? "Emergency satellite feature" : "Satellite messaging", source: sat[0] });

  return out;
}
