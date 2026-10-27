"use client";

import { useCurrency } from "../lib/currency.ts";
import { t } from "../lib/i18n.ts";
import { useLocale } from "../lib/locale.tsx";
import { PRICES } from "../data/prices.ts";
import { money, priceView } from "../lib/prices.ts";
import type { PhoneData } from "../lib/types.ts";

/**
 * A phone's price in the visitor's currency: a tracked official-store price when Basis has a fresh one,
 * otherwise the US launch price converted and labelled as converted. The static page shows dollars.
 */
export function Price({ phone, withNote = true, inline = false }: { phone: Pick<PhoneData, "identity" | "pricing">; withNote?: boolean; inline?: boolean }) {
  const c = useCurrency();
  const locale = useLocale();
  const v = priceView(phone, c, PRICES, locale);
  return (
    <span className={`price-view price-${v.kind}`} title={inline && v.note ? v.note : undefined}>
      {v.text}
      {v.drop ? (
        <b className="price-drop" title={t(locale, "Was {price} before {date}", { price: money(v.drop.was, c, locale), date: v.drop.since })}>
          ↓ {money(v.drop.was - v.drop.now, c, locale)}
        </b>
      ) : null}
      {!withNote && !inline && v.kind === "converted" ? <small>{t(locale, "converted from US price")}</small> : null}
      {withNote && v.note ? (
        <small>
          {v.href ? (
            <a href={v.href} target="_blank" rel="noopener noreferrer">
              {v.note}
            </a>
          ) : (
            v.note
          )}
        </small>
      ) : null}
    </span>
  );
}
