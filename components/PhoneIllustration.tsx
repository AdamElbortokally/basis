import type { CSSProperties } from "react";
import type { PhoneData } from "../lib/types.ts";

/** CSS-only device drawing. Never a photo; always labelled as illustrative. */
export function PhoneIllustration({ phone, size = "large" }: { phone: PhoneData; size?: "large" | "small" }) {
  const il = phone.illustration;
  const style = {
    "--frame": il.frame,
    "--back": il.back,
    "--accent": il.backAccent,
    "--s1": il.screen[0],
    "--s2": il.screen[1],
    "--s3": il.screen[2],
  } as CSSProperties;
  const lenses = il.camera === "bar" ? 3 : il.camera === "corner-square" ? 3 : 3;
  const inner = (
    <>
      <div className="halo" />
      <div className="ph ph-back">
        <div className={`cam cam-${il.camera}`}>
          {Array.from({ length: lenses }, (_, i) => (
            <i key={i} className="lens" />
          ))}
          <b className="flash" />
        </div>
      </div>
      <div className="ph ph-front">
        {phone.identity.brand === "Apple" ? <div className="pill" /> : <div className="punch" />}
        <div className="glow" />
      </div>
    </>
  );
  return (
    <div
      className={`device${size === "small" ? " small" : ""}`}
      style={style}
      role="img"
      aria-label={`Illustrative rendering of the ${phone.identity.brand} ${phone.identity.model}`}
    >
      {size === "small" ? (
        <>
          <div className="stage">{inner}</div>
          <span className="device-label">Illustrative rendering</span>
        </>
      ) : (
        <>
          <div className="stage-lg">{inner}</div>
          {/* Caption sits below the drawing so it can never overlap it. */}
          <p className="device-caption">
            <span className="device-label-lg">Illustrative rendering</span>
            <span>
              {phone.identity.model} · {phone.identity.displaySize} display
            </span>
          </p>
        </>
      )}
    </div>
  );
}
