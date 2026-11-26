// "Which storage size?": what each extra step of storage costs, from the official-store prices Basis already
// tracks (data/prices.ts). Only the same store's own prices are compared, and only sizes with a fresh price.
// Nothing here estimates anything: a size without an official price simply isn't listed.
import type { LocalPrice } from "./prices.ts";
import type { PhoneData } from "./types.ts";

export interface StorageSize {
  gb: number;
  /** The cheapest fresh price at this store for this size, in the market's currency. */
  price: number;
  inStock: boolean;
  /** RAM in GB when the store's variant text states it, else null. */
  ram: number | null;
  url: string;
}
export interface StorageStep {
  from: StorageSize;
  to: StorageSize;
  /** Extra cost of the step, in the market's currency. */
  extra: number;
  /** The step as a share of the smaller size's price, rounded to a whole percent. */
  percent: number;
  /** True when the store's text shows more RAM in the bigger size too, so the extra money buys both. */
  alsoMoreRam: boolean;
}
export interface StorageLadder {
  store: string;
  sizes: StorageSize[];
  steps: StorageStep[];
}

const toGB = (n: number, unit: string) => (/^t/i.test(unit) ? n * 1024 : n);

/** "256 GB | 12 GB" -> { storage: 256, ram: 12 }. The first figure is storage (a store lists storage first); null if unreadable. */
export function parseVariant(v: string): { storage: number; ram: number | null } | null {
  const parts = [...v.matchAll(/(\d+(?:\.\d+)?)\s*(GB|TB)/gi)].map((m) => toGB(Number(m[1]), m[2]));
  if (!parts.length) return null;
  return { storage: parts[0], ram: parts.length > 1 ? parts[1] : null };
}

/** One ladder per store that has a fresh price for two or more storage sizes. `fresh` must already be one phone, one market. */
export function storageLadders(fresh: LocalPrice[]): StorageLadder[] {
  const byStore = new Map<string, LocalPrice[]>();
  for (const p of fresh) byStore.set(p.store, [...(byStore.get(p.store) ?? []), p]);
  const out: StorageLadder[] = [];
  for (const [store, list] of byStore) {
    const best = new Map<number, StorageSize>();
    for (const p of list) {
      const v = parseVariant(p.variant);
      if (!v) continue;
      const have = best.get(v.storage);
      // In-stock prices beat out-of-stock ones; then the cheaper one.
      if (!have || (p.inStock && !have.inStock) || (p.inStock === have.inStock && p.price < have.price)) best.set(v.storage, { gb: v.storage, price: p.price, inStock: p.inStock, ram: v.ram, url: p.url });
    }
    const sizes = [...best.values()].sort((a, b) => a.gb - b.gb);
    if (sizes.length < 2) continue;
    const steps = sizes.slice(1).map((to, i) => {
      const from = sizes[i];
      return { from, to, extra: to.price - from.price, percent: Math.round(((to.price - from.price) / from.price) * 100), alsoMoreRam: from.ram !== null && to.ram !== null && to.ram > from.ram };
    });
    out.push({ store, sizes, steps });
  }
  return out;
}

/**
 * Whether the phone takes a memory card, only when one of its own spec rows says so in words
 * ("microSD up to 2TB" or "no microSD"). Anything else is null: not stated, which is not the same as no.
 */
export function cardSlot(p: Pick<PhoneData, "specs">): { has: boolean; text: string } | null {
  for (const r of p.specs) {
    const hay = `${r.label}: ${r.value}`;
    if (!/micro\s?-?sd/i.test(hay)) continue;
    const no = /\b(no|without|doesn'?t (?:have|support)|not (?:supported|available))\b[^.;,]{0,12}micro\s?-?sd/i.test(hay) || /micro\s?-?sd[^.;,]{0,12}\b(not supported|not available|none)\b/i.test(hay);
    return { has: !no, text: r.value };
  }
  return null;
}

/** "256 GB" or "1 TB". */
export const sizeLabel = (gb: number) => (gb >= 1024 && gb % 1024 === 0 ? `${gb / 1024} TB` : `${gb} GB`);
