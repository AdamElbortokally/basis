// A phone's "fingerprint": the five use-case scores (photography, video, gaming, productivity, battery) as a radar
// (md/lg) or five small bars (sm). Values are GroupScore.confident from lib/scoring.ts; nothing is computed here.
//   solid       = enough evidence (confident score)
//   hatched     = provisional (a score exists but under MIN_COVERAGE): hollow marker / hatched bar, dashed spoke
//   open ring   = no score yet (drawn as an open dashed ring, never as zero)
// Two series give the Compare overlay (phone B uses squares and a dashed outline so colour is never the only signal).
import { useId } from "react";
import { t, type Locale } from "../lib/i18n.ts";
import { groupName } from "../lib/labels.ts";
import { MIN_COVERAGE, type GroupScore, type PhoneScore } from "../lib/scoring.ts";
import { CATEGORY_IDS } from "../lib/types.ts";

export interface FingerprintSeries {
  name: string;
  score: PhoneScore;
}

type State = "solid" | "prov" | "open";
const stateOf = (g: GroupScore): State => (g.confident !== null ? "solid" : g.score !== null ? "prov" : "open");
const valueOf = (g: GroupScore) => g.confident ?? g.score;

/** Text form of one area, with the number and how solid it is. */
function areaText(locale: Locale, g: GroupScore): string {
  const area = groupName(locale, g.id);
  const st = stateOf(g);
  if (st === "solid") return t(locale, "{area}: {value} out of 10", { area, value: (g.confident as number).toFixed(1) });
  if (st === "prov")
    return t(locale, "{area}: {value} out of 10, provisional ({c}% evidence)", { area, value: (g.score as number).toFixed(1), c: g.coverage });
  return t(locale, "{area}: not scored yet", { area });
}

const SIZES = { sm: 0, md: 230, lg: 340 } as const;

export function Fingerprint({ series, locale, size = "md" }: { series: FingerprintSeries[]; locale: Locale; size?: keyof typeof SIZES }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const ids = CATEGORY_IDS;
  const heading = series.length === 1 ? t(locale, "{name} fingerprint", { name: series[0].name }) : t(locale, "Fingerprint overlay");
  const text = series.map((s) => `${s.name}. ${ids.map((id) => areaText(locale, s.score.groups[id])).join("; ")}`).join(" — ");
  const titleId = `fp-${uid}`;

  if (size === "sm") {
    const g = series[0].score.groups;
    const W = 8, GAP = 4, H = 28;
    const width = ids.length * (W + GAP) - GAP;
    return (
      <svg className="fp fp-sm" viewBox={`0 0 ${width} ${H}`} width={width} height={H} role="img" aria-labelledby={titleId}>
        <title id={titleId}>{`${heading}. ${ids.map((id) => areaText(locale, g[id])).join("; ")}`}</title>
        <defs>
          <pattern id={`h-${uid}`} width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="4" stroke="currentColor" strokeWidth="1.6" />
          </pattern>
        </defs>
        {ids.map((id, i0) => {
          const i = locale === "ar" ? ids.length - 1 - i0 : i0;
          const st = stateOf(g[id]);
          const x = i * (W + GAP);
          if (st === "open")
            return <rect key={id} x={x + 0.5} y={0.5} width={W - 1} height={H - 1} fill="none" stroke="currentColor" strokeDasharray="2 2" strokeWidth="1" opacity=".7" />;
          const h = Math.max(2, (valueOf(g[id]) as number) * (H / 10));
          return st === "solid" ? (
            <rect key={id} x={x} y={H - h} width={W} height={h} fill="currentColor" />
          ) : (
            <rect key={id} x={x + 0.5} y={H - h + 0.5} width={W - 1} height={h - 1} fill={`url(#h-${uid})`} stroke="currentColor" strokeWidth="1" />
          );
        })}
      </svg>
    );
  }

  const px = SIZES[size];
  const VB = 240, C = 120, R = 70;
  const mirror = locale === "ar" ? -1 : 1;
  const ang = (i: number) => ((-90 + i * 72) * Math.PI) / 180;
  const at = (i: number, r: number) => ({ x: C + mirror * r * Math.cos(ang(i)), y: C + r * Math.sin(ang(i)) });
  const ring = (f: number) =>
    ids
      .map((_, i) => at(i, R * f))
      .map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join("") + "Z";
  const lab = (i: number) => {
    const p = at(i, R + 14);
    const dx = p.x - C;
    const centred = Math.abs(dx) < 4;
    return { x: p.x, y: p.y + (centred ? (p.y < C ? -2 : 10) : 4), anchor: (centred ? "middle" : dx > 0 ? "start" : "end") as "middle" | "start" | "end" };
  };

  return (
    <figure className={`fp-fig fp-${size}`}>
      <svg className="fp fp-radar" viewBox={`-30 0 ${VB + 60} ${VB}`} width={px * 1.25} height={px} role="img" aria-labelledby={titleId}>
        <title id={titleId}>{`${heading}. ${text}`}</title>
        {[0.25, 0.5, 0.75, 1].map((f) => (
          <path key={f} d={ring(f)} className={f === 1 ? "fp-rim" : "fp-grid"} fill="none" />
        ))}
        {ids.map((_, i) => {
          const p = at(i, R);
          return <line key={i} x1={C} y1={C} x2={p.x} y2={p.y} className="fp-grid" />;
        })}
        {series.map((s, si) => {
          const pts = ids.map((id, i) => {
            const g = s.score.groups[id];
            const v = valueOf(g);
            return { id, i, st: stateOf(g), p: v === null ? null : at(i, (R * v) / 10) };
          });
          const have = pts.filter((q) => q.p);
          const path = have.map((q, k) => `${k ? "L" : "M"}${q.p!.x.toFixed(1)} ${q.p!.y.toFixed(1)}`).join("") + (have.length > 2 ? "Z" : "");
          return (
            <g key={si} className={si === 0 ? "fp-a" : "fp-b"}>
              {have.length > 1 ? <path d={path} className="fp-shape" /> : null}
              {pts.map((q) => {
                if (q.st === "open") {
                  const o = at(q.i, R + (si === 0 ? 0 : 8));
                  return <circle key={q.id} cx={o.x} cy={o.y} r={4} className="fp-open" />;
                }
                const p = q.p!;
                const r = 3.6;
                const dot = q.st === "solid" ? "fp-dot" : "fp-dot prov";
                return (
                  <g key={q.id}>
                    <line x1={C} y1={C} x2={p.x} y2={p.y} className={q.st === "solid" ? "fp-spoke" : "fp-spoke prov"} />
                    {si === 0 ? <circle cx={p.x} cy={p.y} r={r} className={dot} /> : <rect x={p.x - r} y={p.y - r} width={r * 2} height={r * 2} className={dot} />}
                  </g>
                );
              })}
            </g>
          );
        })}
        {ids.map((id, i) => {
          const l = lab(i);
          return (
            <text key={id} x={l.x} y={l.y} textAnchor={l.anchor} direction="ltr" className="fp-label">
              {groupName(locale, id)}
            </text>
          );
        })}
      </svg>
      {size === "lg" ? (
        <figcaption>
          {series.length > 1 ? (
            <ul className="fp-key" aria-hidden="true">
              {series.map((s, si) => (
                <li key={si} className={si === 0 ? "fp-key-a" : "fp-key-b"}>
                  <i /> {s.name}
                </li>
              ))}
            </ul>
          ) : null}
          <p className="fp-note">
            {t(locale, "Solid marks have enough evidence. Hollow marks on a dashed line are provisional (under {min}% evidence). Dashed rings are not scored yet; they are not zero.", { min: MIN_COVERAGE })}
          </p>
          <div className="visually-hidden">
          <table>
            <caption>{heading}</caption>
            <thead>
              <tr>
                <th scope="col">{t(locale, "Area")}</th>
                {series.map((s, si) => (
                  <th scope="col" key={si}>
                    {s.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ids.map((id) => (
                <tr key={id}>
                  <th scope="row">{groupName(locale, id)}</th>
                  {series.map((s, si) => {
                    const g = s.score.groups[id];
                    const st = stateOf(g);
                    return (
                      <td key={si}>
                        {st === "open" ? t(locale, "not scored yet") : `${(valueOf(g) as number).toFixed(1)}${st === "prov" ? ` (${t(locale, "provisional")})` : ""}`}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </figcaption>
      ) : null}
    </figure>
  );
}
