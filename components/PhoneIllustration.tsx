import type { CSSProperties } from "react";
import { t, type Locale } from "../lib/i18n.ts";
import { fullName } from "../lib/names.ts";
import { photoFor } from "../lib/phone-photos.ts";
import type { PhoneData } from "../lib/types.ts";

/**
 * The phone's picture. An openly licensed photo (data/phone-photos.ts) when there is one, with its credit and
 * licence shown beside it; otherwise a CSS-only device drawing, always labelled as illustrative.
 */
export function PhoneIllustration({ phone, locale, size = "large" }: { phone: PhoneData; locale: Locale; size?: "large" | "small" }) {
  const photo = photoFor(phone.identity.slug);
  if (photo) return <PhonePhotoFigure phone={phone} locale={locale} size={size} />;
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

/** A real photo on a white panel (fixed 4:5 box, so nothing shifts while it loads). Credit and licence stay visible. */
function PhonePhotoFigure({ phone, locale, size }: { phone: PhoneData; locale: Locale; size: "large" | "small" }) {
  const photo = photoFor(phone.identity.slug)!;
  const name = fullName(phone);
  const vars = { author: photo.author, licence: photo.licence };
  const credit = photo.adapted ? t(locale, "Photo: {author}, {licence}. Cropped and resized.", vars) : t(locale, "Photo: {author}, {licence}.", vars);
  const alt =
    photo.view === "front and back"
      ? t(locale, "Photo of the {name}, front and back", { name })
      : photo.view === "front"
        ? t(locale, "Photo of the {name}, front", { name })
        : t(locale, "Photo of the {name}, back", { name });
  const large = size === "large";
  return (
    <figure className={`device-photo${large ? "" : " small"}`}>
      <div className="photo-panel">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/phones/${photo.file}`} alt={alt} width={640} height={800} loading={large ? "eager" : "lazy"} decoding="async" />
      </div>
      {large ? (
        <figcaption className="photo-credit">
          <span>{t(locale, "Photo: {author}, {licence}.", vars)}</span>{" "}
          {photo.adapted ? <span>{t(locale, "Cropped and resized.")}</span> : null}{" "}
          <a href={photo.sourceUrl} rel="noopener noreferrer">{t(locale, "Source")}</a>
          {" · "}
          <a href={photo.licenceUrl} rel="noopener noreferrer">{t(locale, "Licence")}</a>
        </figcaption>
      ) : (
        <figcaption className="photo-credit">{credit}</figcaption>
      )}
    </figure>
  );
}
