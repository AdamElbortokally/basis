// "Before you buy": a short checklist for the shop. Two kinds of line, kept apart on the page:
//  - "data": read from this phone's own evidence (counted factors, tracked official prices, the store page's
//    address). A line is left out when Basis doesn't have the figure; nothing is guessed.
//  - "basis": general checks Basis suggests for any new phone (Basis analysis). They make no claim about the
//    phone itself, its warranty or its seller.
import { figureIn } from "./bidi.ts";
import { PRICE_SOURCES } from "../data/price-sources.ts";
import { formatDate } from "./dates.ts";
import { t, type Locale } from "./i18n.ts";
import { counted, supportOf } from "./insights.ts";
import { MARKETS, localPrices, money, type Market } from "./prices.ts";
import type { PhoneData } from "./types.ts";

export interface CheckLine {
  text: string;
  /** Where the line's figure was read, when it links somewhere. */
  url?: string;
}

/** A product code written in an official store page's address (Samsung product pages end in it), else null. */
export function codeFromUrl(url: string): string | null {
  const m = url.match(/-(sm-[a-z0-9]{5,})\/?(?:buy\/?)?$/i);
  return m ? m[1].toUpperCase() : null;
}

/** `p` is the English phone (its evidence decides what is shown); `shown` is the same phone in the page's language. */
export function shopChecklist(p: PhoneData, locale: Locale = "en", fullName = `${p.identity.brand} ${p.identity.model}`, shown: PhoneData = p) {
  const T = (en: string, vars?: Record<string, string | number>) => t(locale, en, vars);
  const data: CheckLine[] = [];
  data.push({ text: T("The box and Settings › About both say {name}.", { name: fullName }) });

  for (const src of PRICE_SOURCES.filter((s) => s.slug === p.identity.slug)) {
    const code = codeFromUrl(src.url);
    if (code) data.push({ text: T("{store}'s product page for it uses the code {code}.", { store: T(src.store), code }), url: src.url });
  }

  for (const m of Object.keys(MARKETS) as Market[]) {
    const now = localPrices(p.identity.slug, m).find((x) => x.inStock);
    if (!now) continue;
    data.push({
      text: T("Official price in {country}: {price} for {variant} at {store} (checked {date}).", {
        country: T(MARKETS[m].name),
        price: money(now.price, now.currency, locale),
        variant: figureIn(locale, now.variant),
        store: T(now.store),
        date: formatDate(now.checked, locale),
      }),
      url: now.url,
    });
  }

  const s = supportOf(p, locale);
  if (s) data.push({ text: T("Software updates promised until {until}.", { until: s.until }) });

  // Only a SIM line Basis actually confirmed; "not confirmed" or "not listed" notes stay in Regional notes.
  if (!/not confirmed|is not listed|does not list|pending/i.test(p.regional.middleEast.sim))
    data.push({ text: T("SIM in the Middle East: {sim}", { sim: shown.regional.middleEast.sim }) });

  const cams = [T("the main camera")];
  if (counted(p, "ultrawide-resolution") !== null) cams.push(T("the ultra-wide"));
  const zoom = counted(p, "telephoto-optical-zoom");
  if (typeof zoom === "number" && zoom > 1) cams.push(T("the {n}× zoom", { n: zoom }));

  const basis: CheckLine[] = [
    { text: T("Dial *#06#: the IMEI shown matches the one printed on the box.") },
    { text: T("Settings shows the storage and memory printed on the box.") },
    { text: T("Open a plain white and a plain black picture at full brightness: no dead pixels, marks or tint.") },
    { text: T("Take a photo with each camera: {list}.", { list: cams.join(locale === "ar" ? "، " : ", ") }) },
    { text: T("Plug in a charger: it starts charging, and the cable sits firmly in the port.") },
    { text: T("Record a short video and play it back: both speakers and the microphone work.") },
    { text: T("Press every button and set up the fingerprint or face unlock.") },
    { text: T("Keep a dated invoice that names the model and storage.") },
  ];
  return { data, basis };
}
