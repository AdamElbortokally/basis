import { figureIn } from "../lib/bidi.ts";
import { formatDate } from "../lib/phones.ts";
import { t, type Locale } from "../lib/i18n.ts";
import { localPrices, MARKETS, money, type Market } from "../lib/prices.ts";
import { cardSlot, sizeLabel, storageLadders } from "../lib/storage.ts";
import type { PhoneData } from "../lib/types.ts";

/**
 * "Which storage size?" on a phone page. For each market where one official store has tracked prices for two
 * or more sizes, it shows what each step up costs, plus whether the phone takes a memory card when its own spec
 * rows say so. Server-rendered from data already on the page; it shows nothing for a phone with one size.
 */
export function StorageGuide({ phone, locale }: { phone: PhoneData; locale: Locale }) {
  const markets = (["EG", "SA"] as const).flatMap((m: Market) => {
    const fresh = localPrices(phone.identity.slug, m);
    return storageLadders(fresh).map((ladder) => ({ m, ladder, checked: fresh.reduce((d, p) => (p.checked > d ? p.checked : d), "") }));
  });
  if (!markets.length) return null;
  const card = cardSlot(phone);
  const size = (gb: number) => figureIn(locale, sizeLabel(gb));
  return (
    <div className="storage-guide">
      <p className="detail-label" id="storage">
        {t(locale, "Which storage size?")}
      </p>
      {markets.map(({ m, ladder, checked }) => {
        const cur = MARKETS[m].currency;
        return (
          <div key={`${m}|${ladder.store}`}>
            <b>
              {t(locale, MARKETS[m].name)} · {t(locale, ladder.store)}
            </b>
            <ul>
              {ladder.steps.map((s) => (
                <li key={s.to.gb}>
                  {t(locale, "{from} to {to}: {extra} more ({percent}%)", {
                    from: size(s.from.gb),
                    to: size(s.to.gb),
                    extra: money(s.extra, cur, locale),
                    percent: String(s.percent),
                  })}
                  {s.alsoMoreRam && s.from.ram && s.to.ram
                    ? ` · ${t(locale, "the store also lists more memory: {a} GB to {b} GB", { a: String(s.from.ram), b: String(s.to.ram) })}`
                    : ""}
                  {!s.to.inStock || !s.from.inStock ? ` · ${t(locale, "one of the two is out of stock")}` : ""}
                </li>
              ))}
            </ul>
            <small>{t(locale, "Each size at this official store, checked {date}. A size without a tracked price is not listed.", { date: formatDate(checked, locale) })}</small>
          </div>
        );
      })}
      <p className="storage-card">
        {card
          ? card.has
            ? t(locale, "Memory card: the specs list microSD. ({spec})", { spec: card.text })
            : t(locale, "Memory card: the specs say no microSD. ({spec})", { spec: card.text })
          : t(locale, "Memory card: not stated in the specs Basis holds.")}
      </p>
    </div>
  );
}
