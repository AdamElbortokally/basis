import type { CSSProperties } from "react";
import { t, type Locale } from "../lib/i18n.ts";
import { fullName } from "../lib/names.ts";
import type { PhoneData } from "../lib/types.ts";

/** CSS-only device drawing. Never a photo; always labelled as illustrative. */
export function PhoneIllustration({ phone, locale, size = "large" }: { phone: PhoneData; locale: Locale; size?: "large" | "small" }) {
  const il = phone.illustration;
  const style = {
    "--frame": il.frame,
    "--back": il.back,
    "--accent": il.backAccent,
    "--s1": il.screen[0],
    "--s2": il.screen[1],
    "--s3": il.screen[2],
  } as CSSProperties;
  const lenses = il.lenses ?? 3;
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
      aria-label={t(locale, "Illustrative rendering of the {name}", { name: fullName(phone) })}
    >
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
          </p>
        </>
      )}
    </div>
  );
}
