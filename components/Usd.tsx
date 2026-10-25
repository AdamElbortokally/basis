"use client";

import { useCurrency } from "../lib/currency.ts";
import { tierLabel, usdIn, usdNote } from "../lib/prices.ts";

/** A US-dollar launch-price figure shown in the visitor's currency (converted and marked ≈ outside USD). */
export function Usd({ amount, about }: { amount: number; about?: boolean }) {
  const c = useCurrency();
  return <span title={usdNote(c) || undefined}>{usdIn(amount, c, { about })}</span>;
}

/** A price range's name in the visitor's currency. */
export function TierLabel({ tier }: { tier: { label: string; min: number | null; max: number | null } }) {
  const c = useCurrency();
  return <span title={usdNote(c) ? `Ranges follow the US launch price. ${usdNote(c)}` : undefined}>{tierLabel(tier, c)}</span>;
}

/** One line saying how the figures on the page relate to the chosen currency; nothing in dollars. */
export function CurrencyNote() {
  const c = useCurrency();
  const note = usdNote(c);
  return note ? <p className="fine-print">Ranges and launch prices follow the US launch price, shown in {c}: {note.replace(/^US launch price /, "")}. Phones with an official local store price show that price instead.</p> : null;
}
