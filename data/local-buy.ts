// What you get when you buy a phone in Egypt (eg) or Saudi Arabia (sa), per phone, from the brand's own country page.
//
// Whether it is officially sold is NOT here: that is data/availability.ts. This file holds only what the official
// country product or specs page states for that market: storage options, SIM slots, eSIM, and what is in the box.
// Each fact carries the page it came from and the day it was opened; a fact the page doesn't state stays out
// (shown as "Data pending"). Never copy a fact from another country's page or from the brand's global page.
// lib/local-buy.ts (checkLocalBuy) enforces the shape; scripts/validate.ts runs it.
export interface Fact<T> {
  value: T;
  /** The official country page (https) that states it. */
  url: string;
  checked: string;
}

export interface LocalBuy {
  /** Storage / RAM options as the country page lists them, e.g. ["256 GB / 12 GB", "512 GB / 12 GB"]. */
  variants?: Fact<string[]>;
  /** Physical SIM slots (nano-SIM) on the model sold there. */
  simSlots?: Fact<number>;
  /** eSIM supported on the model sold there. */
  esim?: Fact<boolean>;
  /** Charger in the box; with its wattage when the page states it. */
  charger?: Fact<{ included: boolean; watts?: number }>;
  /** USB cable in the box. */
  cable?: Fact<boolean>;
}

export const LOCAL_BUY: Record<string, Partial<Record<"eg" | "sa", LocalBuy>>> = {};
