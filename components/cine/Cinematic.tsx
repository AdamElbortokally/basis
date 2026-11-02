import { cineDemo, cineRing } from "../../lib/cine.ts";
import { t, type Locale } from "../../lib/i18n.ts";
import { phones } from "../../lib/phones.ts";
import { SITE } from "../../lib/site.ts";
import { CineStage } from "./CineStage.tsx";
import { CINE_FONTS } from "./fonts.ts";

/** The home page's scroll tour (its <h1> lives inside). Phones and scores come from Basis's own data. */
export function Cinematic({ locale }: { locale: Locale }) {
  return (
    <div className={CINE_FONTS}>
      <CineStage tagline={t(locale, SITE.tagline)} demo={cineDemo()} ring={cineRing()} total={phones.length} />
    </div>
  );
}
