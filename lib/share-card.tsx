// Share previews (Open Graph / Twitter images) drawn at build time from Basis's own data, so a phone or
// comparison link pasted into WhatsApp shows the same computed scores and launch price as the page.
// Rendered by next/og (Satori) from the card.png / og.png route handlers under app/; the page metadata
// points at them (lib/meta.ts).
//
// Arabic: Satori draws Arabic glyphs but measures each letter in its standalone form and lays words out
// left to right, which leaves wide gaps and reversed sentences. So Arabic text is prepared here: each
// word is converted to its joined presentation forms (what Satori then measures is what it draws) and
// written in visual order, and <Line> places the words right to left. Latin and number runs keep their
// reading order. Phone names, brands and scores are Latin and render as they are.
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import type { CSSProperties, ReactElement, ReactNode } from "react";
import { compare } from "./compare.ts";
import { msg, tPlain, type Locale } from "./i18n.ts";
import { assessment, groupName } from "./labels.ts";
import { localizePhonePlain } from "./localize.ts";
import { featuredPairs, getPhone, pairSlug } from "./phones.ts";
import { bestForAreas } from "./area-answers.ts";
import { scorePhone, type GroupScore } from "./scoring.ts";
import { SITE } from "./site.ts";
import { CATEGORY_IDS, type PriorityId } from "./types.ts";

export const CARD_SIZE = { width: 1200, height: 630 };

const C = { paper: "#f5f3ed", ink: "#20241f", muted: "#656960", line: "#d9d9d0", green: "#184b3a", track: "#dbe1d4", soft: "#9aa096" };

// IBM Plex (SIL Open Font License, lib/fonts/OFL.txt), kept as TrueType because Satori can't read woff2.
let fonts: Promise<{ name: string; data: Buffer; weight: 400 | 500 | 600; style: "normal" }[]> | null = null;
function loadFonts() {
  const file = (f: string) => readFile(join(process.cwd(), "lib/fonts", f));
  fonts ??= Promise.all(
    (
      [
        ["Serif", "IBMPlexSerif-Medium.ttf", 500],
        ["Serif", "IBMPlexSerif-SemiBold.ttf", 600],
        ["Sans", "IBMPlexSans-Regular.ttf", 400],
        ["Sans", "IBMPlexSans-SemiBold.ttf", 600],
        ["Arabic", "IBMPlexSansArabic-Regular.ttf", 400],
        ["Arabic", "IBMPlexSansArabic-SemiBold.ttf", 600],
      ] as const
    ).map(async ([name, f, weight]) => ({ name, data: await file(f), weight, style: "normal" as const })),
  );
  return fonts;
}

const ARABIC = /[\u0600-\u06ff\u0750-\u077f\ufb50-\ufdff\ufe70-\ufeff]/;
const STRONG_LTR = /[A-Za-z0-9]/;

// Arabic letters → presentation forms [isolated, final, initial, medial]; two forms = joins only to the
// letter before it. Covers the Arabic alphabet, which is all the site's Arabic uses.
const FORMS: Record<number, number[]> = {
  0x0621: [0xfe80], 0x0622: [0xfe81, 0xfe82], 0x0623: [0xfe83, 0xfe84], 0x0624: [0xfe85, 0xfe86], 0x0625: [0xfe87, 0xfe88],
  0x0626: [0xfe89, 0xfe8a, 0xfe8b, 0xfe8c], 0x0627: [0xfe8d, 0xfe8e], 0x0628: [0xfe8f, 0xfe90, 0xfe91, 0xfe92], 0x0629: [0xfe93, 0xfe94],
  0x062a: [0xfe95, 0xfe96, 0xfe97, 0xfe98], 0x062b: [0xfe99, 0xfe9a, 0xfe9b, 0xfe9c], 0x062c: [0xfe9d, 0xfe9e, 0xfe9f, 0xfea0],
  0x062d: [0xfea1, 0xfea2, 0xfea3, 0xfea4], 0x062e: [0xfea5, 0xfea6, 0xfea7, 0xfea8], 0x062f: [0xfea9, 0xfeaa], 0x0630: [0xfeab, 0xfeac],
  0x0631: [0xfead, 0xfeae], 0x0632: [0xfeaf, 0xfeb0], 0x0633: [0xfeb1, 0xfeb2, 0xfeb3, 0xfeb4], 0x0634: [0xfeb5, 0xfeb6, 0xfeb7, 0xfeb8],
  0x0635: [0xfeb9, 0xfeba, 0xfebb, 0xfebc], 0x0636: [0xfebd, 0xfebe, 0xfebf, 0xfec0], 0x0637: [0xfec1, 0xfec2, 0xfec3, 0xfec4],
  0x0638: [0xfec5, 0xfec6, 0xfec7, 0xfec8], 0x0639: [0xfec9, 0xfeca, 0xfecb, 0xfecc], 0x063a: [0xfecd, 0xfece, 0xfecf, 0xfed0],
  0x0640: [0x0640, 0x0640, 0x0640, 0x0640], 0x0641: [0xfed1, 0xfed2, 0xfed3, 0xfed4], 0x0642: [0xfed5, 0xfed6, 0xfed7, 0xfed8],
  0x0643: [0xfed9, 0xfeda, 0xfedb, 0xfedc], 0x0644: [0xfedd, 0xfede, 0xfedf, 0xfee0], 0x0645: [0xfee1, 0xfee2, 0xfee3, 0xfee4],
  0x0646: [0xfee5, 0xfee6, 0xfee7, 0xfee8], 0x0647: [0xfee9, 0xfeea, 0xfeeb, 0xfeec], 0x0648: [0xfeed, 0xfeee], 0x0649: [0xfeef, 0xfef0],
  0x064a: [0xfef1, 0xfef2, 0xfef3, 0xfef4],
};
// Lam followed by an alef is one ligature: [isolated, final].
const LAM_ALEF: Record<number, number[]> = { 0x0622: [0xfef5, 0xfef6], 0x0623: [0xfef7, 0xfef8], 0x0625: [0xfef9, 0xfefa], 0x0627: [0xfefb, 0xfefc] };
const isMark = (c: number) => (c >= 0x064b && c <= 0x065f) || c === 0x0670;
const dual = (c: number | undefined) => c !== undefined && FORMS[c]?.length === 4;
const MIRROR: Record<string, string> = { "(": ")", ")": "(", "[": "]", "]": "[", "«": "»", "»": "«", "<": ">", ">": "<" };

/** One Arabic word in joined presentation forms, logical order. */
function shape(word: string): string {
  const cs = [...word].map((ch) => ch.codePointAt(0)!);
  const letter = (from: number, step: number) => {
    for (let j = from + step; j >= 0 && j < cs.length; j += step) if (!isMark(cs[j])) return cs[j];
  };
  const out: number[] = [];
  for (let i = 0; i < cs.length; i++) {
    const c = cs[i];
    const forms = FORMS[c];
    if (!forms) {
      out.push(c);
      continue;
    }
    const joinsBefore = dual(letter(i, -1));
    if (c === 0x0644) {
      let j = i + 1;
      while (j < cs.length && isMark(cs[j])) j++;
      if (LAM_ALEF[cs[j]]) {
        out.push(LAM_ALEF[cs[j]][joinsBefore ? 1 : 0], ...cs.slice(i + 1, j));
        i = j;
        continue;
      }
    }
    const next = letter(i, 1);
    const joinsAfter = forms.length === 4 && next !== undefined && FORMS[next] !== undefined && FORMS[next].length > 1;
    out.push(forms.length === 1 ? forms[0] : joinsBefore ? forms[joinsAfter ? 3 : 1] : joinsAfter ? forms[2] : forms[0]);
  }
  return String.fromCodePoint(...out);
}

const graphemes = new Intl.Segmenter("ar", { granularity: "grapheme" });

/** A word containing Arabic, in visual (left-to-right drawing) order; Latin pieces inside it stay readable. */
function visual(word: string): string {
  const pieces = word.match(/[$£€]?[A-Za-z0-9][A-Za-z0-9.,%+/-]*|[^A-Za-z0-9$£€]+|[$£€]/g) ?? [];
  return pieces
    .reverse()
    .map((p) =>
      STRONG_LTR.test(p)
        ? p
        : [...graphemes.segment(shape(p))]
            .map((g) => MIRROR[g.segment] ?? g.segment)
            .reverse()
            .join(""),
    )
    .join("");
}

/**
 * The words of an Arabic line in reading order, each ready to draw. Consecutive Latin/number words (and
 * the punctuation between them) stay one run; <Line> lays the runs out right to left.
 */
function runs(text: string): { text: string; kaf: boolean }[] {
  const words = text.replace(/[\u200e\u200f\u061c\u2066-\u2069]/g, "").split(/\s+/).filter(Boolean);
  const out: { text: string; kaf: boolean }[] = [];
  let ltr: string[] = [];
  const flush = () => {
    if (ltr.length) out.push({ text: ltr.join(" "), kaf: false });
    ltr = [];
  };
  words.forEach((w, i) => {
    if (ARABIC.test(w)) {
      flush();
      // An opening kaf's stroke reaches past its advance width into the space before it.
      out.push({ text: visual(w), kaf: /^[\u0643\u06a9]/.test(w) });
    } else if (STRONG_LTR.test(w)) ltr.push(w);
    else {
      // Neutral (·, —, +): joins a Latin run only when Latin text follows it too.
      const next = words.slice(i + 1).find((x) => ARABIC.test(x) || STRONG_LTR.test(x));
      if (ltr.length && next && !ARABIC.test(next)) ltr.push(w);
      else {
        flush();
        out.push({ text: w, kaf: false });
      }
    }
  });
  flush();
  return out;
}

/** One line (or wrapping paragraph) of text in the card's language. */
function Line({ locale, text, style }: { locale: Locale; text: string; style?: CSSProperties }) {
  if (locale !== "ar" || !ARABIC.test(text)) return <div style={{ display: "flex", ...style }}>{text}</div>;
  const parts = runs(text);
  return (
    <div style={{ display: "flex", flexDirection: "row-reverse", flexWrap: "wrap", fontFamily: "Arabic", ...style }}>
      {parts.map((p, i) => (
        <span key={i} style={{ marginLeft: i === parts.length - 1 ? 0 : "0.3em", marginRight: p.kaf && i > 0 ? "0.22em" : 0 }}>
          {p.text}
        </span>
      ))}
    </div>
  );
}

const host = () => SITE.url.replace(/^https?:\/\//, "");

/** Paper frame shared by every card: wordmark and tagline (or `kicker`) on top, site address at the foot. */
function Frame({ locale, children, kicker }: { locale: Locale; children: ReactNode; kicker?: string }) {
  const ar = locale === "ar";
  const row = ar ? "row-reverse" : "row";
  return (
    <div
      style={{
        width: CARD_SIZE.width,
        height: CARD_SIZE.height,
        display: "flex",
        flexDirection: "column",
        background: C.paper,
        color: C.ink,
        fontFamily: ar ? "Arabic" : "Sans",
        padding: "52px 72px 44px",
      }}
    >
      <div style={{ display: "flex", flexDirection: row, alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", fontFamily: "Serif", fontWeight: 600, fontSize: 40, letterSpacing: -1.6 }}>
          Basis<span style={{ color: C.green }}>.</span>
        </div>
        <Line
          locale={locale}
          text={ar ? (kicker ?? tPlain(locale, SITE.tagline)) : (kicker ?? SITE.tagline).toUpperCase()}
          style={{ color: C.green, fontSize: ar ? 24 : 17, fontWeight: 600, letterSpacing: ar ? 0 : 2.2 }}
        />
      </div>
      <div style={{ display: "flex", flexDirection: "column", flexGrow: 1 }}>{children}</div>
      <div style={{ display: "flex", flexDirection: row, justifyContent: "space-between", color: C.muted, fontSize: 17, borderTop: `1px solid ${C.line}`, paddingTop: 16 }}>
        <Line locale={locale} text={tPlain(locale, "Computed scores. Sources on every page.")} style={{ fontSize: ar ? 20 : 17 }} />
        <div style={{ display: "flex", fontFamily: "Sans" }}>{host()}</div>
      </div>
    </div>
  );
}

// Sized so the name stays on one line in the card's name column.
const nameSize = (name: string) => (name.length <= 11 ? 104 : name.length <= 14 ? 88 : name.length <= 17 ? 74 : name.length <= 21 ? 62 : 54);

function render(node: ReactElement) {
  return loadFonts().then((f) => new ImageResponse(node, { ...CARD_SIZE, fonts: f }));
}

/** The five area scores as on the phone page: the number, how it was computed, and a bar. */
function AreaScore({ locale, g, best }: { locale: Locale; g: GroupScore; best: boolean }) {
  const ar = locale === "ar";
  const align = ar ? "flex-end" : "flex-start";
  const label = g.score === null ? tPlain(locale, "not scored yet") : g.provisional ? tPlain(locale, "/10 · provisional") : tPlain(locale, "/10 · computed");
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: align, width: 190 }}>
      <Line locale={locale} text={groupName(locale, g.id)} style={{ fontSize: ar ? 22 : 19, color: C.ink, fontWeight: best ? 600 : 400 }} />
      <div style={{ display: "flex", fontFamily: "Serif", fontWeight: 500, fontSize: 50, letterSpacing: -1.5, marginTop: 2, color: g.score === null || g.provisional ? C.soft : best ? C.green : C.ink }}>
        {g.score === null ? "—" : g.score.toFixed(1)}
      </div>
      <Line locale={locale} text={label} style={{ fontSize: ar ? 17 : 15, color: C.muted }} />
      <div style={{ display: "flex", flexDirection: ar ? "row-reverse" : "row", width: "100%", height: 6, background: C.track, marginTop: 10 }}>
        <div style={{ display: "flex", width: `${(g.score ?? 0) * 10}%`, height: 6, background: g.provisional ? C.soft : C.green }} />
      </div>
    </div>
  );
}

/** A phone page's card, on the whole-market scale the page uses. */
export function phoneCard(locale: Locale, slug: string) {
  const base = getPhone(slug);
  if (!base) throw new Error(`Share card: no phone "${slug}"`);
  const p = localizePhonePlain(base, locale);
  const s = scorePhone(base);
  const ar = locale === "ar";
  const align = ar ? "flex-end" : "flex-start";
  return render(
    <Frame locale={locale}>
      <div style={{ display: "flex", flexDirection: ar ? "row-reverse" : "row", justifyContent: "space-between", alignItems: "flex-end", marginTop: 34, flexGrow: 1 }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: align, width: 740 }}>
          <div style={{ display: "flex", fontSize: 28, color: C.muted }}>{p.identity.brand}</div>
          <div
            style={{
              display: "flex",
              fontFamily: "Serif",
              fontWeight: 500,
              fontSize: nameSize(p.identity.model),
              lineHeight: 0.95,
              letterSpacing: -3,
              marginTop: 6,
              textAlign: ar ? "right" : "left",
            }}
          >
            {p.identity.model}
          </div>
          <Line
            locale={locale}
            text={p.pricing.display}
            style={{ fontSize: p.pricing.display.length > 48 ? (ar ? 21 : 20) : ar ? 26 : 24, color: C.muted, marginTop: 18, lineHeight: 1.35 }}
          />
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: ar ? "flex-start" : "flex-end", width: 300 }}>
          {s.overall === null ? (
            <Line locale={locale} text={tPlain(locale, "Pending")} style={{ fontFamily: ar ? "Arabic" : "Serif", fontWeight: 500, fontSize: ar ? 64 : 72, letterSpacing: ar ? 0 : -2, color: C.soft }} />
          ) : (
            <div style={{ display: "flex", fontFamily: "Serif", fontWeight: 500, fontSize: 124, lineHeight: 1, letterSpacing: -4, color: C.green }}>{s.overall.toFixed(1)}</div>
          )}
          <Line locale={locale} text={tPlain(locale, "Overall Basis read")} style={{ fontSize: ar ? 22 : 19, fontWeight: 600, marginTop: 4 }} />
          <Line
            locale={locale}
            text={assessment(locale, s.overall, s)}
            style={{ fontSize: ar ? 19 : 17, color: C.muted, marginTop: 2, justifyContent: "flex-end", textAlign: ar ? "left" : "right" }}
          />
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: ar ? "row-reverse" : "row", justifyContent: "space-between", marginTop: 34, marginBottom: 26 }}>
        {CATEGORY_IDS.map((c) => (
          <AreaScore key={c} locale={locale} g={s.groups[c]} best={bestForAreas(s).includes(c)} />
        ))}
      </div>
    </Frame>,
  );
}

/** A pre-built comparison's card: the same verdicts and scale as the page (lib/compare.ts). */
export function vsCard(locale: Locale, pair: string) {
  const found = featuredPairs().find(([a, b]) => pairSlug(a, b) === pair);
  if (!found) throw new Error(`Share card: no comparison "${pair}"`);
  const [a, b] = found;
  const c = compare(a, b, locale);
  const ar = locale === "ar";
  const row = ar ? "row-reverse" : "row";
  const areas: PriorityId[] = ["photography", "video", "gaming", "battery", "productivity"];
  const longest = Math.max(a.identity.model.length, b.identity.model.length);
  const size = longest <= 12 ? 62 : longest <= 17 ? 52 : 42;
  const Name = ({ p, side }: { p: typeof a; side: "start" | "end" }) => {
    const toEnd = (side === "end") !== ar;
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: toEnd ? "flex-end" : "flex-start", width: 470 }}>
        <div style={{ display: "flex", fontSize: 22, color: C.muted }}>{p.identity.brand}</div>
        <div style={{ display: "flex", fontFamily: "Serif", fontWeight: 500, fontSize: size, lineHeight: 1, letterSpacing: -2, marginTop: 4, textAlign: toEnd ? "right" : "left" }}>
          {p.identity.model}
        </div>
      </div>
    );
  };
  const Score = ({ g, wins }: { g: GroupScore; wins: boolean }) => (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        width: 112,
        padding: "1px 0 3px",
        fontFamily: "Serif",
        fontWeight: 500,
        fontSize: 34,
        letterSpacing: -1,
        color: wins ? C.paper : g.confident === null ? C.soft : C.ink,
        background: wins ? C.green : "transparent",
      }}
    >
      {g.confident === null ? "—" : g.confident.toFixed(1)}
    </div>
  );
  return render(
    <Frame locale={locale} kicker={tPlain(locale, "Basis comparison")}>
      <div style={{ display: "flex", flexDirection: row, justifyContent: "space-between", alignItems: "flex-end", marginTop: 30 }}>
        <Name p={a} side="start" />
        <Line locale={locale} text={tPlain(locale, "vs")} style={{ fontFamily: ar ? "Arabic" : "Serif", fontSize: 30, color: C.green, paddingBottom: 6 }} />
        <Name p={b} side="end" />
      </div>
      <div style={{ display: "flex", flexDirection: "column", marginTop: 20 }}>
        {areas.map((id) => {
          const q = c.questions.find((x) => x.id === id)!;
          return (
            <div key={id} style={{ display: "flex", flexDirection: row, alignItems: "center", justifyContent: "space-between", borderTop: `1px solid ${C.line}`, padding: "4px 0" }}>
              <Score g={q.a} wins={q.winner === "a"} />
              <Line locale={locale} text={groupName(locale, id)} style={{ fontSize: ar ? 23 : 21, color: C.ink }} />
              <Score g={q.b} wins={q.winner === "b"} />
            </div>
          );
        })}
      </div>
      <Line
        locale={locale}
        text={tPlain(locale, "Highlighted: the clear winner in that area. — means not enough evidence yet.")}
        style={{ fontSize: ar ? 17 : 15, color: C.muted, marginTop: ar ? 4 : 8, marginBottom: ar ? 2 : 14, justifyContent: "center" }}
      />
    </Frame>,
  );
}

/** The card for every other page: name, tagline and what Basis does. */
export function siteCard(locale: Locale) {
  const ar = locale === "ar";
  const chain = [msg("Specification"), msg("Hardware"), msg("Capability"), msg("Real-world benefit")].map((x) => tPlain(locale, x));
  return render(
    <Frame locale={locale}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: ar ? "flex-end" : "flex-start", justifyContent: "center", flexGrow: 1 }}>
        {ar ? (
          <Line locale={locale} text={tPlain(locale, SITE.tagline)} style={{ fontSize: 104, fontWeight: 600, lineHeight: 1.15 }} />
        ) : (
          <div style={{ display: "flex", flexDirection: "column", fontFamily: "Serif", fontWeight: 500, fontSize: 116, lineHeight: 0.98, letterSpacing: -4.5 }}>
            <span>Technology,</span>
            <span>translated.</span>
          </div>
        )}
        <Line
          locale={locale}
          text={tPlain(locale, "What phone specs actually change — with every score’s sources shown.")}
          style={{ fontSize: 32, color: C.muted, marginTop: 26, maxWidth: 940 }}
        />
        <Line
          locale={locale}
          text={ar ? chain.join(" ← ") : chain.join(" → ").toUpperCase()}
          style={{ fontSize: ar ? 22 : 18, color: C.green, fontWeight: 600, letterSpacing: ar ? 0 : 1.8, marginTop: 30 }}
        />
      </div>
    </Frame>,
  );
}
