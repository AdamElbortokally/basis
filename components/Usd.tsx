"use client";

import { useCurrency } from "../lib/currency.ts";
import { t } from "../lib/i18n.ts";
import { useLocale } from "../lib/locale.tsx";
import { tierLabel, usdIn, usdNote } from "../lib/prices.ts";

/** A US-dollar launch-price figure shown in the visitor's currency (converted and marked ≈ outside USD). */
export function Usd({ amount, about }: { amount: number; about?: boolean }) {
  const c = useCurrency();
  const locale = useLocale();
  return <span title={usdNote(c, locale) || undefined}>{usdIn(amount, c, { about }, locale)}</span>;
}

/** A price range's name in the visitor's currency. */
export function TierLabel({ tier }: { tier: { label: string; min: number | null; max: number | null } }) {
  const c = useCurrency();
  const locale = useLocale();
  const note = usdNote(c, locale);
  return <span title={note ? `${t(locale, "Ranges follow the US launch price.")} ${note}` : undefined}>{tierLabel(tier, c, locale)}</span>;
}

/** One line saying how the figures on the page relate to the chosen currency; nothing in dollars. */
export function CurrencyNote() {
  const c = useCurrency();
  const locale = useLocale();
  const rate = c === "USD" ? null : usdNote(c, "en");
  if (!rate) return null;
  const m = /converted at (\S+) \S+\/USD \(([^)]+)\)/.exec(rate);
  return (
    <p className="fine-print">
      {t(
        locale,
        "Ranges and launch prices follow the US launch price, shown in {c}: converted at {rate} {c}/USD ({asOf}); not a local price. Phones with an official local store price show that price instead.",
        { c, rate: m?.[1] ?? "", asOf: m?.[2] ?? "" },
      )}
    </p>
  );
}
