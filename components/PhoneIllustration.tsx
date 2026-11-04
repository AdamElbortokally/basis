import { t, type Locale } from "../lib/i18n.ts";
import { fullName } from "../lib/names.ts";
import type { CameraLayout, Dims, Illustration, PhoneData } from "../lib/types.ts";

/**
 * Inline-SVG device drawing. Never a photo; always labelled as illustrative.
 *
 * Proportions come from the phone's official dimensions (illustration.dims). Anything the data has not
 * verified stays neutral: an unverified camera layout is a dashed placeholder, an unverified colour is
 * grey, and no front-camera cutout is drawn (no official text states its style).
 */

const W = 420;
const H = 410;
/** Used only when no official dimensions are in the data (drawn at default proportions). */
const DEFAULT_DIMS: Dims = { h: 160, w: 75, d: 8 };
const DEFAULT_FOLD: { open: Dims; closed: Dims } = { open: { h: 155, w: 145, d: 5 }, closed: { h: 155, w: 74, d: 10 } };

interface Lens { x: number; y: number }
interface Module {
  rect?: { x: number; y: number; w: number; h: number; rx: number };
  circle?: { cx: number; cy: number; r: number };
  lenses: Lens[];
  lensR: number;
}

/** Lens centres and module outline, in local coordinates with the phone's top-left corner at (0,0). */
function moduleFor(layout: CameraLayout, n: number, w: number, h: number): Module {
  const r = w * 0.115;
  const g = r * 2.25;
  const col = (x: number, y: number, count: number): Lens[] => Array.from({ length: count }, (_, i) => ({ x, y: y + i * g }));
  const row = (x: number, y: number, count: number): Lens[] => Array.from({ length: count }, (_, i) => ({ x: x + i * g, y }));
  const grid = (x: number, y: number, count: number, cols: number): Lens[] =>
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

function Lenses({ m, dashed }: { m: Module; dashed: boolean }) {
  return (
    <>
      {m.rect && <rect x={m.rect.x} y={m.rect.y} width={m.rect.w} height={m.rect.h} rx={m.rect.rx} fill="rgba(0,0,0,.2)" stroke="rgba(230,236,232,.45)" strokeWidth={1.5} className={dashed ? "dash" : undefined} />}
      {m.circle && <circle cx={m.circle.cx} cy={m.circle.cy} r={m.circle.r} fill="rgba(0,0,0,.22)" stroke="rgba(230,236,232,.45)" strokeWidth={2} className={dashed ? "dash" : undefined} />}
      {m.lenses.map((l, i) => (
        <g key={i}>
          <circle cx={l.x} cy={l.y} r={m.lensR} fill="#111" stroke="rgba(220,230,224,.75)" strokeWidth={2} />
          <circle cx={l.x} cy={l.y} r={m.lensR * 0.62} fill="#1d2b28" stroke="#374d48" strokeWidth={1.5} />
          <circle cx={l.x - m.lensR * 0.2} cy={l.y - m.lensR * 0.2} r={m.lensR * 0.16} fill="#829e97" />
        </g>
      ))}
    </>
  );
}

/** A phone laid out with its centre at (cx, cy), rotated by `rot` degrees. */
function Slab({ cx, cy, rot, w, h, id, il, side, form }: { cx: number; cy: number; rot: number; w: number; h: number; id: string; il: Illustration; side: "back" | "front"; form: "bar" | "fold" | "flip" }) {
  const rx = Math.min(w, h) * 0.13;
  const frame = il.frame;
  const dashed = il.camera === "generic";
  return (
    <g transform={`translate(${cx} ${cy}) rotate(${rot})`}>
      <rect x={-w / 2 + 8} y={-h / 2 + 10} width={w} height={h} rx={rx} fill="rgba(34,45,40,.12)" />
      <g transform={`translate(${-w / 2} ${-h / 2})`}>
        {side === "back" ? (
          <>
            <rect width={w} height={h} rx={rx} fill={`url(#${id}-back)`} stroke={frame} strokeWidth={5} />
            <g clipPath={`url(#${id}-clip-${Math.round(w)}-${Math.round(h)})`}>
              <Lenses m={moduleFor(il.camera, il.lenses, w, h)} dashed={dashed} />
            </g>
            <clipPath id={`${id}-clip-${Math.round(w)}-${Math.round(h)}`}>
              <rect width={w} height={h} rx={rx} />
            </clipPath>
          </>
        ) : (
          <>
            <rect width={w} height={h} rx={rx} fill="#192729" stroke={frame} strokeWidth={5} />
            <rect x={4} y={4} width={w - 8} height={h - 8} rx={rx - 3} fill={`url(#${id}-base)`} />
            <rect x={4} y={4} width={w - 8} height={h - 8} rx={rx - 3} fill={`url(#${id}-s1)`} />
            <rect x={4} y={4} width={w - 8} height={h - 8} rx={rx - 3} fill={`url(#${id}-s2)`} />
            {form === "fold" && <line x1={w / 2} y1={6} x2={w / 2} y2={h - 6} stroke="rgba(0,0,0,.35)" strokeWidth={2} />}
            {form === "flip" && <line x1={6} y1={h / 2} x2={w - 6} y2={h / 2} stroke="rgba(0,0,0,.35)" strokeWidth={2} />}
          </>
        )}
      </g>
    </g>
  );
}

function altFor(phone: PhoneData, locale: Locale): string {
  const il = phone.illustration;
  const name = fullName(phone);
  const v = il.verified;
  const parts: string[] = [t(locale, "Illustrative rendering of the {name}", { name })];
  if (il.colour && v?.colour) parts.push(t(locale, "shown in {colour}", { colour: il.colour }));
  if (v?.lenses) parts.push(t(locale, "{n} rear camera lenses", { n: il.lenses }));
  if (il.form === "fold" || il.form === "flip") parts.push(t(locale, "drawn unfolded and folded"));
  if (!v?.layout) parts.push(t(locale, "camera layout not verified"));
  return parts.join(", ");
}

export function PhoneIllustration({ phone, locale, size = "large" }: { phone: PhoneData; locale: Locale; size?: "large" | "small" }) {
  const il = phone.illustration;
  const form = il.form ?? "bar";
  const id = `ill-${phone.identity.slug}-${size}`;

  // Pixel sizes from millimetres (uniform scale so phones keep their real relative proportions).
  let back: { w: number; h: number; cx: number; cy: number; rot: number };
  let front: { w: number; h: number; cx: number; cy: number; rot: number };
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
  }

  const inner = (
    <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true" focusable="false">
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
      <circle className="halo" cx={W / 2} cy={H / 2} r={size === "small" ? 178 : 180} />
      <Slab {...back} id={id} il={il} side="back" form={form} />
      <Slab {...front} id={id} il={il} side="front" form={form} />
    </svg>
  );

  return (
    <div className={`device${size === "small" ? " small" : ""}`} role="img" aria-label={altFor(phone, locale)}>
      {size === "small" ? (
        <>
          <div className="stage">{inner}</div>
          <span className="device-label">{t(locale, "Illustrative rendering")}</span>
        </>
      ) : (
        <>
          <div className="stage-lg">{inner}</div>
          {/* Caption sits below the drawing so it can never overlap it. */}
          <p className="device-caption">
            <span className="device-label-lg">{t(locale, "Illustrative rendering")}</span>
            <span>{t(locale, "{model} · {size} display", { model: phone.identity.model, size: phone.identity.displaySize })}</span>
            {!il.verified?.layout && <span>{t(locale, "Camera layout not verified")}</span>}
          </p>
        </>
      )}
    </div>
  );
}
