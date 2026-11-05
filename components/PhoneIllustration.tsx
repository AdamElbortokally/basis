import { t, msg, type Locale } from "../lib/i18n.ts";
import { fullName } from "../lib/names.ts";
import type { CameraLayout, CoverScreen, Dims, FrontCamera, Illustration, PhoneData, RearExtra, RearLens, RearModule, SideKey } from "../lib/types.ts";

/**
 * Inline-SVG device drawing. Never a photo and never traced from one; always labelled as illustrative.
 *
 * Everything drawn comes from the phone's `illustration` block:
 *  - proportions from the official Dimensions row (illustration.dims);
 *  - the rear camera module from `rear` (parametric) or `camera` (a named preset that is expanded to the same
 *    parametric form), drawn dashed and neutral until a layout is verified;
 *  - front camera, corner radius, bezel, edges, finish and side keys only when their proofs exist.
 * The drawing shows the phone's BACK and FRONT as they are, so it is never mirrored in right-to-left pages.
 */

const W = 420;
const H = 410;
/** Used only when no official dimensions are in the data (drawn at default proportions). */
const DEFAULT_DIMS: Dims = { h: 160, w: 75, d: 8 };
const DEFAULT_FOLD: { open: Dims; closed: Dims } = { open: { h: 155, w: 145, d: 5 }, closed: { h: 155, w: 74, d: 10 } };

// ---------- presets: the named layouts, expanded to the parametric form ----------

interface PxLens { x: number; y: number }
interface PxModule {
  rect?: { x: number; y: number; w: number; h: number; rx: number };
  circle?: { cx: number; cy: number; r: number };
  lenses: PxLens[];
  lensR: number;
}

/** Lens centres and module outline in pixels, with the phone's top-left corner at (0,0). */
function presetPx(layout: CameraLayout, n: number, w: number, h: number): PxModule {
  const r = w * 0.115;
  const g = r * 2.25;
  const col = (x: number, y: number, count: number): PxLens[] => Array.from({ length: count }, (_, i) => ({ x, y: y + i * g }));
  const row = (x: number, y: number, count: number): PxLens[] => Array.from({ length: count }, (_, i) => ({ x: x + i * g, y }));
  const grid = (x: number, y: number, count: number, cols: number): PxLens[] =>
    Array.from({ length: count }, (_, i) => ({ x: x + (i % cols) * g, y: y + Math.floor(i / cols) * g }));
  const pad = r * 1.25;
  switch (layout) {
    case "island-3":
    case "square-2x2": {
      const rows = n > 2 ? 2 : 1;
      const cols = Math.min(n, 2);
      const s = pad * 2 + (cols - 1) * g;
      return { rect: { x: w * 0.09, y: w * 0.09, w: s, h: pad * 2 + (rows - 1) * g, rx: r * 0.9 }, lenses: grid(w * 0.09 + pad, w * 0.09 + pad, n, 2), lensR: r };
    }
    case "island-wide": {
      const cols = Math.min(n, 2);
      return { rect: { x: w * 0.07, y: w * 0.07, w: w * 0.86, h: pad * 2 + (Math.ceil(n / 2) - 1) * g, rx: r * 0.9 }, lenses: grid(w * 0.07 + (w * 0.86 - (cols - 1) * g) / 2, w * 0.07 + pad, n, 2), lensR: r };
    }
    case "bar": {
      const bh = r * 2.7;
      return { rect: { x: 0, y: h * 0.17, w, h: bh, rx: 0 }, lenses: row((w - (n - 1) * g) / 2, h * 0.17 + bh / 2, n), lensR: r * 0.9 };
    }
    case "circle":
    case "ring": {
      const R = Math.min(w * 0.4, pad + g * 0.75);
      const cx = w / 2;
      const cy = w * 0.09 + R;
      const pts = layout === "ring" ? Array.from({ length: n }, (_, i) => ({ x: cx + Math.cos((i / n) * 2 * Math.PI - Math.PI / 2) * R * 0.55, y: cy + Math.sin((i / n) * 2 * Math.PI - Math.PI / 2) * R * 0.55 })) : grid(cx - g / 2, cy - (n > 2 ? g / 2 : 0), n, 2);
      return { circle: { cx, cy, r: R }, lenses: pts, lensR: layout === "ring" ? r * 0.8 : r };
    }
    case "triangle":
      return { rect: { x: w * 0.09, y: w * 0.09, w: pad * 2 + g, h: pad * 2 + g, rx: r }, lenses: [{ x: w * 0.09 + pad, y: w * 0.09 + pad }, { x: w * 0.09 + pad + g, y: w * 0.09 + pad }, { x: w * 0.09 + pad + g / 2, y: w * 0.09 + pad + g }].slice(0, n), lensR: r };
    case "corner-square":
      return { lenses: col(w * 0.09 + r, w * 0.09 + r, n), lensR: r };
    case "pill-vertical":
      return { rect: { x: w * 0.08, y: w * 0.08, w: r * 2.5, h: r * 2.5 + (n - 1) * g, rx: r * 1.25 }, lenses: col(w * 0.08 + r * 1.25, w * 0.08 + r * 1.25, n), lensR: r };
    case "pill-horizontal":
      return { rect: { x: w * 0.08, y: w * 0.1, w: r * 2.5 + (n - 1) * g, h: r * 2.5, rx: r * 1.25 }, lenses: row(w * 0.08 + r * 1.25, w * 0.1 + r * 1.25, n), lensR: r };
    default: {
      // generic: a neutral column of lenses in a dashed outline. Position and shape are placeholders.
      const x0 = w * 0.1;
      return { rect: { x: x0, y: w * 0.1, w: r * 2.5, h: r * 2.5 + (n - 1) * g, rx: r * 0.7 }, lenses: col(x0 + r * 1.25, w * 0.1 + r * 1.25, n), lensR: r };
    }
  }
}

/** Expand a named preset to the parametric form (fractions of the back), for a back of w x h pixels. */
export function expandPreset(layout: CameraLayout, n: number, w: number, h: number): RearModule {
  const m = presetPx(layout, n, w, h);
  let box: { x: number; y: number; w: number; h: number };
  let shape: RearModule["shape"];
  if (m.rect) {
    box = m.rect;
    shape = m.rect.rx >= Math.min(m.rect.w, m.rect.h) / 2 - 0.01 ? "pill" : m.rect.w >= w ? "bar" : "rounded-rect";
  } else if (m.circle) {
    box = { x: m.circle.cx - m.circle.r, y: m.circle.cy - m.circle.r, w: m.circle.r * 2, h: m.circle.r * 2 };
    shape = "circle";
  } else {
    const xs = m.lenses.map((l) => l.x);
    const ys = m.lenses.map((l) => l.y);
    const x0 = Math.min(...xs) - m.lensR;
    const y0 = Math.min(...ys) - m.lensR;
    box = { x: x0, y: y0, w: Math.max(...xs) + m.lensR - x0, h: Math.max(...ys) + m.lensR - y0 };
    shape = "none";
  }
  const mid = box.x + box.w / 2;
  const anchor: RearModule["anchor"] = Math.abs(mid - w / 2) < w * 0.06 ? "top-center" : mid < w / 2 ? "top-left" : "top-right";
  const dx = anchor === "top-left" ? box.x / w : anchor === "top-right" ? (w - box.x - box.w) / w : (mid - w / 2) / w;
  return {
    shape,
    anchor,
    dx,
    dy: box.y / h,
    w: box.w / w,
    h: box.h / h,
    radius: m.rect ? Math.min(0.5, m.rect.rx / Math.min(m.rect.w, m.rect.h)) : undefined,
    lenses: m.lenses.map((l) => ({ x: (l.x - box.x) / box.w, y: (l.y - box.y) / box.h, r: m.lensR / w })),
  };
}

// ---------- parametric placement ----------

interface Placed {
  box: { x: number; y: number; w: number; h: number };
  lenses: (RearLens & { px: number; py: number; pr: number })[];
  extras: (RearExtra & { px: number; py: number; pr: number })[];
}
function place(m: RearModule, w: number, h: number): Placed {
  const mw = m.w * w;
  const mh = m.h * h;
  const x = m.anchor === "top-left" ? m.dx * w : m.anchor === "top-right" ? w - mw - m.dx * w : (w - mw) / 2 + m.dx * w;
  const y = m.dy * h;
  return {
    box: { x, y, w: mw, h: mh },
    lenses: m.lenses.map((l) => ({ ...l, px: x + l.x * mw, py: y + l.y * mh, pr: l.r * w })),
    extras: (m.extras ?? []).map((e) => ({ ...e, px: x + e.x * mw, py: y + e.y * mh, pr: (e.r ?? 0.03) * w })),
  };
}

/** Relative luminance of a #rrggbb colour (0 dark .. 1 light); 0.4 when the value isn't a plain hex. */
function luminance(hex: string): number {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return 0.4;
  const v = parseInt(m[1], 16);
  const c = [(v >> 16) & 255, (v >> 8) & 255, v & 255].map((n) => {
    const s = n / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}

type Tone = { rim: string; plate: string; glass: string };
function toneFor(back: string): Tone {
  return luminance(back) > 0.35
    ? { rim: "rgba(40,48,44,.5)", plate: "rgba(0,0,0,.10)", glass: "#0d1011" }
    : { rim: "rgba(230,236,232,.45)", plate: "rgba(0,0,0,.22)", glass: "#0b0e0f" };
}

function LensMark({ cx, cy, r, ring, sm }: { cx: number; cy: number; r: number; ring: RearLens["ring"]; sm: number }) {
  const sw = Math.max(1.2, r * 0.1) * sm;
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill="#0f1213" stroke={ring === "bare" ? "rgba(255,255,255,.18)" : "rgba(220,230,224,.8)"} strokeWidth={sw} />
      {ring === "double" && <circle cx={cx} cy={cy} r={r * 0.8} fill="none" stroke="rgba(220,230,224,.55)" strokeWidth={sw * 0.8} />}
      <circle cx={cx} cy={cy} r={r * 0.6} fill="#1d2b28" stroke="#374d48" strokeWidth={sw * 0.7} />
      {r * sm > 7 && <circle cx={cx - r * 0.2} cy={cy - r * 0.2} r={r * 0.15} fill="#829e97" />}
    </g>
  );
}

function ExtraMark({ e, sm }: { e: RearExtra & { px: number; py: number; pr: number }; sm: number }) {
  const r = Math.max(e.pr, 1.6);
  const sw = Math.max(1, r * 0.18) * sm;
  switch (e.kind) {
    case "flash":
      return <circle cx={e.px} cy={e.py} r={r} fill="#f1e8cb" stroke="rgba(30,30,30,.5)" strokeWidth={sw} />;
    case "sensor":
      return <circle cx={e.px} cy={e.py} r={r} fill="#2b3135" stroke="rgba(220,230,224,.45)" strokeWidth={sw} />;
    case "lidar":
      return <circle cx={e.px} cy={e.py} r={r} fill="#14181a" stroke="rgba(220,230,224,.5)" strokeWidth={sw} />;
    case "laser-af":
      return (
        <g>
          <circle cx={e.px} cy={e.py} r={r} fill="#101315" stroke="rgba(220,230,224,.35)" strokeWidth={sw} />
          <circle cx={e.px} cy={e.py} r={r * 0.35} fill="#3a4a4f" />
        </g>
      );
    case "mic":
    default:
      return <circle cx={e.px} cy={e.py} r={Math.max(r * 0.45, 1.2)} fill="#0d0f10" />;
  }
}

function RearArt({ rear, w, h, tone, dashed, sm }: { rear: RearModule; w: number; h: number; tone: Tone; dashed: boolean; sm: number }) {
  const p = place(rear, w, h);
  const { box } = p;
  const rr = rear.shape === "pill" ? Math.min(box.w, box.h) / 2 : rear.shape === "bar" ? 0 : (rear.radius ?? 0.25) * Math.min(box.w, box.h);
  const plateProps = { fill: tone.plate, stroke: tone.rim, strokeWidth: 1.5 * sm, className: dashed ? "dash" : undefined } as const;
  const g = rear.glass;
  return (
    <g>
      {(rear.shape === "rounded-rect" || rear.shape === "pill" || rear.shape === "bar") && <rect x={box.x} y={box.y} width={box.w} height={box.h} rx={rr} {...plateProps} />}
      {rear.shape === "circle" && <ellipse cx={box.x + box.w / 2} cy={box.y + box.h / 2} rx={box.w / 2} ry={box.h / 2} {...plateProps} />}
      {g && <rect x={box.x + g.x * box.w} y={box.y + g.y * box.h} width={g.w * box.w} height={g.h * box.h} rx={(g.radius ?? 0.5) * Math.min(g.w * box.w, g.h * box.h)} fill={tone.glass} />}
      {p.extras.map((e, i) => <ExtraMark key={`e${i}`} e={e} sm={sm} />)}
      {p.lenses.map((l, i) => <LensMark key={`l${i}`} cx={l.px} cy={l.py} r={l.pr} ring={l.ring} sm={sm} />)}
    </g>
  );
}

// ---------- front-camera cutouts ----------

function FrontArt({ cam, sx, sy, sw }: { cam: FrontCamera; sx: number; sy: number; sw: number }) {
  if (cam.style === "under-display") return null;
  const cx = sx + (cam.x ?? 0.5) * sw;
  const fill = "#050607";
  switch (cam.style) {
    case "punch-hole": {
      const d = (cam.w ?? 0.05) * sw;
      return <circle cx={cx} cy={sy + 0.035 * sw + d / 2} r={Math.max(d / 2, 2.2)} fill={fill} />;
    }
    case "pill":
    case "island": {
      const bw = (cam.w ?? (cam.style === "pill" ? 0.26 : 0.3)) * sw;
      const bh = (cam.h ?? (cam.style === "pill" ? 0.045 : 0.07)) * sw;
      return <rect x={cx - bw / 2} y={sy + 0.03 * sw} width={bw} height={bh} rx={bh / 2} fill={fill} />;
    }
    case "notch": {
      const bw = (cam.w ?? 0.4) * sw;
      const bh = (cam.h ?? 0.07) * sw;
      return <path d={`M${cx - bw / 2} ${sy - 1} h${bw} v${bh - bh * 0.5} a${bh * 0.5} ${bh * 0.5} 0 0 1 ${-bh * 0.5} ${bh * 0.5} h${-(bw - bh)} a${bh * 0.5} ${bh * 0.5} 0 0 1 ${-bh * 0.5} ${-bh * 0.5} z`} fill={fill} />;
    }
  }
}

// ---------- one device ----------

type Role = "slab" | "open" | "closed";
interface SlabProps { cx: number; cy: number; rot: number; w: number; h: number; id: string; il: Illustration; side: "back" | "front"; form: "bar" | "fold" | "flip"; role: Role; sm: number; rear: RearModule; dashed: boolean }

function Keys({ keys, side, w, h, color }: { keys: SideKey[]; side: "back" | "front"; w: number; h: number; color: string }) {
  return (
    <>
      {keys.map((k, i) => {
        // Seen from the back, the phone's right edge is on the left of the drawing.
        const onLeft = (k.side === "left") === (side === "front");
        const len = k.len * h;
        return <rect key={i} x={onLeft ? -3.5 : w - 1.5} y={k.y * h - len / 2} width={5} height={len} rx={2} fill={color} />;
      })}
    </>
  );
}

function Slab({ cx, cy, rot, w, h, id, il, side, form, role, sm, rear, dashed }: SlabProps) {
  const body = il.body ?? {};
  const rx = Math.min(w, h) * (body.radius ?? 0.13);
  const bez = Math.max(4, (body.bezel ?? 0.03) * w);
  const frame = il.frame;
  const curved = body.edge === "curved";
  const finish = body.finish;
  const tone = toneFor(il.back);
  const clip = `${id}-clip-${side}-${role}`;
  const cover: CoverScreen | undefined = il.cover;
  // A book fold whose cover is described from its outer face is drawn from that side when closed.
  const closedFront = form === "fold" && role === "closed" && cover?.face === "front";
  const showBack = side === "back" && !closedFront;
  const screenRect = closedFront && cover ? { x: cover.x * w, y: cover.y * h, w: cover.w * w, h: cover.h * h, r: (cover.radius ?? 0.06) * w } : { x: bez, y: bez, w: w - 2 * bez, h: h - 2 * bez, r: Math.max(rx - bez * 0.6, 2) };
  const fcam = closedFront ? cover?.front : il.front;
  return (
    <g transform={`translate(${cx} ${cy}) rotate(${rot})`}>
      <rect className="shadow" x={-w / 2 + 8} y={-h / 2 + 10} width={w} height={h} rx={rx} />
      <g transform={`translate(${-w / 2} ${-h / 2})`}>
        {body.keys && <Keys keys={body.keys} side={showBack ? "back" : "front"} w={w} h={h} color={frame} />}
        {showBack ? (
          <>
            {finish === "transparent" && (
              <g>
                <rect width={w} height={h} rx={rx} fill="#cfd4d2" />
                <circle cx={w / 2} cy={h * 0.56} r={w * 0.22} fill="none" stroke="rgba(40,48,44,.35)" strokeWidth={1.5 * sm} />
                <circle cx={w / 2} cy={h * 0.56} r={w * 0.12} fill="none" stroke="rgba(40,48,44,.3)" strokeWidth={1.2 * sm} />
                <path d={`M${w * 0.15} ${h * 0.82} H${w * 0.85} M${w * 0.15} ${h * 0.88} H${w * 0.6}`} stroke="rgba(40,48,44,.3)" strokeWidth={1.2 * sm} fill="none" />
              </g>
            )}
            <rect width={w} height={h} rx={rx} fill={`url(#${id}-back)`} fillOpacity={finish === "transparent" ? 0.45 : 1} stroke={frame} strokeWidth={5} />
            {(finish === "glossy" || finish === "glass") && <path d={`M${w * 0.05} ${h * 0.02} L${w * 0.55} ${h * 0.02} L${w * 0.05} ${h * 0.6} Z`} fill="#fff" fillOpacity={finish === "glossy" ? 0.2 : 0.1} clipPath={`url(#${clip})`} />}
            <rect x={2.5} y={2.5} width={w - 5} height={h - 5} rx={Math.max(rx - 2, 1)} fill="none" stroke={curved ? "rgba(255,255,255,.28)" : "rgba(255,255,255,.12)"} strokeWidth={curved ? 4 : 1} />
            <clipPath id={clip}>
              <rect width={w} height={h} rx={rx} />
            </clipPath>
            <g clipPath={`url(#${clip})`}>
              {!(role === "closed" && form === "flip" && cover && cover.face === "back") && <RearArt rear={rear} w={w} h={h} tone={tone} dashed={dashed} sm={sm} />}
              {role === "closed" && form === "flip" && cover && cover.face === "back" && (
                <g>
                  <rect x={cover.x * w} y={cover.y * h} width={cover.w * w} height={cover.h * h} rx={(cover.radius ?? 0.06) * w} fill="#0d1517" />
                  <rect x={cover.x * w} y={cover.y * h} width={cover.w * w} height={cover.h * h} rx={(cover.radius ?? 0.06) * w} fill={`url(#${id}-s1)`} />
                  <rect x={cover.x * w} y={cover.y * h} width={cover.w * w} height={cover.h * h} rx={(cover.radius ?? 0.06) * w} fill={`url(#${id}-s2)`} />
                  {/* lenses are drawn over the cover screen so they sit on top of it, as on the real phone */}
                  {cover.front && <FrontArt cam={cover.front} sx={cover.x * w} sy={cover.y * h} sw={cover.w * w} />}
                  <RearArt rear={rear} w={w} h={h} tone={tone} dashed={dashed} sm={sm} />
                </g>
              )}
            </g>
          </>
        ) : (
          <>
            <rect width={w} height={h} rx={rx} fill="#192729" stroke={frame} strokeWidth={5} />
            <rect x={screenRect.x} y={screenRect.y} width={screenRect.w} height={screenRect.h} rx={screenRect.r} fill={`url(#${id}-base)`} />
            <rect x={screenRect.x} y={screenRect.y} width={screenRect.w} height={screenRect.h} rx={screenRect.r} fill={`url(#${id}-s1)`} />
            <rect x={screenRect.x} y={screenRect.y} width={screenRect.w} height={screenRect.h} rx={screenRect.r} fill={`url(#${id}-s2)`} />
            {curved && <rect x={screenRect.x} y={screenRect.y} width={screenRect.w} height={screenRect.h} rx={screenRect.r} fill="none" stroke="rgba(255,255,255,.16)" strokeWidth={5} />}
            {fcam && <FrontArt cam={fcam} sx={screenRect.x} sy={screenRect.y} sw={screenRect.w} />}
            {form === "fold" && role === "open" && <line x1={w / 2} y1={6} x2={w / 2} y2={h - 6} stroke="rgba(0,0,0,.35)" strokeWidth={2} />}
            {form === "flip" && role === "open" && <line x1={6} y1={h / 2} x2={w - 6} y2={h / 2} stroke="rgba(0,0,0,.35)" strokeWidth={2} />}
          </>
        )}
      </g>
    </g>
  );
}

// ---------- alt text: built only from verified facts ----------

const SHAPE_WORD: Record<RearModule["shape"], string> = {
  "rounded-rect": msg("rounded rectangle"),
  circle: msg("circle"),
  pill: msg("pill"),
  bar: msg("full-width bar"),
  none: msg("separate lenses with no raised plate"),
};
const ANCHOR_WORD: Record<RearModule["anchor"], string> = {
  "top-left": msg("top left"),
  "top-center": msg("top centre"),
  "top-right": msg("top right"),
};
const FRONT_WORD: Record<FrontCamera["style"], string> = {
  "punch-hole": msg("punch-hole front camera"),
  pill: msg("pill-shaped front camera cutout"),
  island: msg("island-shaped front camera cutout"),
  notch: msg("notch front camera"),
  "under-display": msg("no visible front camera cutout"),
};

/** The module as drawn, in the same parametric form for presets and custom data. */
function resolveRear(il: Illustration, w: number, h: number): { rear: RearModule; dashed: boolean } {
  if (il.rear) return { rear: il.rear, dashed: false };
  const layout = il.camera ?? "generic";
  return { rear: expandPreset(layout, il.lenses, w, h), dashed: layout === "generic" };
}

function altFor(phone: PhoneData, locale: Locale): string {
  const il = phone.illustration;
  const name = fullName(phone);
  const v = il.verified;
  const parts: string[] = [t(locale, "Illustrative rendering of the {name}", { name })];
  if (il.colour && v?.colour) parts.push(t(locale, "shown in {colour}", { colour: il.colour }));
  if (v?.lenses) parts.push(t(locale, "{n} rear camera lenses", { n: il.lenses }));
  if (v?.layout) {
    const { rear } = resolveRear(il, 75, 160);
    parts.push(t(locale, "rear camera module: {shape}, {where}", { shape: t(locale, SHAPE_WORD[rear.shape]), where: t(locale, ANCHOR_WORD[rear.anchor]) }));
  } else {
    parts.push(t(locale, "camera layout not verified"));
  }
  if (v?.front && il.front) parts.push(t(locale, FRONT_WORD[il.front.style]));
  if (il.form === "fold" || il.form === "flip") parts.push(t(locale, "drawn unfolded and folded"));
  return parts.join(", ");
}

// ---------- the component ----------

type Pose = { w: number; h: number; cx: number; cy: number; rot: number };

export function PhoneIllustration({ phone, locale, size = "large" }: { phone: PhoneData; locale: Locale; size?: "large" | "small" | "thumb" }) {
  const il = phone.illustration;
  const form = il.form ?? "bar";
  const id = `ill-${phone.identity.slug}-${size}`;
  // Thinner strokes shrink with the picture; boost them so lines stay crisp on small cards.
  const sm = size === "large" ? 1 : size === "small" ? 1.5 : 1.25;

  // Pixel sizes from millimetres (uniform scale so phones keep their real relative proportions).
  let back: Pose;
  let front: Pose;
  let backRole: Role = "slab";
  let frontRole: Role = "slab";
  if (form === "bar") {
    const d = il.dims ?? DEFAULT_DIMS;
    const k = 2.2;
    const w = d.w * k;
    const h = d.h * k;
    back = { w, h, cx: 150, cy: 201, rot: -8 };
    front = { w, h, cx: 275, cy: 213, rot: 8 };
  } else {
    const open = il.dims ?? DEFAULT_FOLD.open;
    const closed = il.folded ?? DEFAULT_FOLD.closed;
    // Fit the unfolded phone and the folded phone side by side.
    const k = form === "fold" ? Math.min(1.5, 235 / open.w) : Math.min(2, 335 / open.h);
    back = { w: closed.w * k, h: closed.h * k, cx: form === "fold" ? 92 : 110, cy: 205, rot: -6 };
    front = { w: open.w * k, h: open.h * k, cx: form === "fold" ? 285 : 290, cy: 210, rot: 5 };
    backRole = "closed";
    frontRole = "open";
  }
  const { rear: rearBack, dashed } = resolveRear(il, back.w, back.h);
  // The front view's back-side modules are never drawn, so one resolved module is enough.
  const common = { id, il, form, sm, rear: rearBack, dashed };

  let vb = `0 0 ${W} ${H}`;
  let single: Pose | null = null;
  if (size === "thumb") {
    // One back view filling a portrait box (the library card thumbnail), phone upright.
    const vh = back.h + 26;
    const vw = vh * 0.75;
    vb = `0 0 ${vw} ${vh}`;
    single = { ...back, cx: vw / 2 - 3, cy: vh / 2 - 4, rot: 0 };
  }

  const inner = (
    <svg viewBox={vb} aria-hidden="true" focusable="false" shapeRendering="geometricPrecision" preserveAspectRatio="xMidYMid meet">
      <defs>
        <linearGradient id={`${id}-back`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={il.back} />
          <stop offset="1" stopColor={il.backAccent} />
        </linearGradient>
        <radialGradient id={`${id}-s1`} cx=".1" cy=".2" r=".5">
          <stop offset="0" stopColor={il.screen[0]} />
          <stop offset="1" stopColor={il.screen[0]} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-s2`} cx=".8" cy=".65" r=".5">
          <stop offset="0" stopColor={il.screen[1]} />
          <stop offset="1" stopColor={il.screen[1]} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-base`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={il.screen[2]} />
          <stop offset="1" stopColor="#071c20" />
        </linearGradient>
      </defs>
      {size !== "thumb" && <circle className="halo" cx={W / 2} cy={H / 2} r={size === "small" ? 178 : 180} />}
      {single ? (
        <Slab {...single} {...common} side="back" role={backRole} />
      ) : (
        <>
          <Slab {...back} {...common} side="back" role={backRole} />
          <Slab {...front} {...common} side="front" role={frontRole} />
        </>
      )}
    </svg>
  );

  const cls = size === "large" ? "device" : size === "thumb" ? "device small thumb" : "device small";
  return (
    <div className={cls} role="img" aria-label={altFor(phone, locale)} dir="ltr">
      {size !== "large" ? (
        <>
          <div className="stage">{inner}</div>
          <span className="device-label">{t(locale, "Illustrative rendering")}</span>
        </>
      ) : (
        <>
          <div className="stage-lg">{inner}</div>
          {/* Caption sits below the drawing so it can never overlap it. */}
          <p className="device-caption" dir={locale === "ar" ? "rtl" : "ltr"}>
            <span className="device-label-lg">{t(locale, "Illustrative rendering")}</span>
            <span>{t(locale, "{model} · {size} display", { model: phone.identity.model, size: phone.identity.displaySize })}</span>
            {!il.verified?.layout && <span>{t(locale, "Camera layout not verified")}</span>}
          </p>
        </>
      )}
    </div>
  );
}
