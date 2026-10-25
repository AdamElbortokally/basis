"use client";

import { useMemo, useState } from "react";
import { fullName } from "../lib/names.ts";
import { PRICE_TIERS } from "../lib/tiers.ts";
import { useCurrency } from "../lib/currency.ts";
import { tierLabel } from "../lib/prices.ts";
import { GROUPS } from "../lib/rubrics.ts";
import { scorePhone } from "../lib/scoring.ts";
import type { PhoneData } from "../lib/types.ts";
import { CATEGORY_IDS } from "../lib/types.ts";
import { PhoneCard } from "./PhoneCard.tsx";

export function PhoneLibrary({ phones }: { phones: PhoneData[] }) {
  const currency = useCurrency();
  const [q, setQ] = useState("");
  const [brand, setBrand] = useState("all");
  const [tier, setTier] = useState("all");
  const [best, setBest] = useState("all");
  const brands = [...new Set(phones.map((p) => p.identity.brand))].sort();

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return phones.filter((p) => {
      if (needle && !fullName(p).toLowerCase().includes(needle)) return false;
      if (brand !== "all" && p.identity.brand !== brand) return false;
      if (tier !== "all" && !PRICE_TIERS.find((t) => t.id === tier)!.test(p.pricing.launchPriceUSD)) return false;
      if (best !== "all" && !scorePhone(p, "class").topUseCases.includes(best as (typeof CATEGORY_IDS)[number])) return false;
      return true;
    });
  }, [phones, q, brand, tier, best]);

  return (
    <>
      <div className="filters" role="search">
        <label>
          Search
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Model or brand" />
        </label>
        <label>
          Brand
          <select value={brand} onChange={(e) => setBrand(e.target.value)}>
            <option value="all">All brands</option>
            {brands.map((b) => (
              <option key={b}>{b}</option>
            ))}
          </select>
        </label>
        <label>
          Price tier
          <select value={tier} onChange={(e) => setTier(e.target.value)}>
            <option value="all">Any price</option>
            {PRICE_TIERS.map((t) => (
              <option key={t.id} value={t.id}>
                {tierLabel(t, currency)}
              </option>
            ))}
          </select>
        </label>
        <label>
          Best for
          <select value={best} onChange={(e) => setBest(e.target.value)}>
            <option value="all">Any use</option>
            {CATEGORY_IDS.map((c) => (
              <option key={c} value={c}>
                {GROUPS[c].name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p className="count" aria-live="polite">
        Showing {list.length} of {phones.length} phones. "Best for" uses each phone's top three computed use-case scores.
      </p>
      {list.length ? (
        <div className="card-grid">
          {list.map((p) => (
            <PhoneCard key={p.identity.slug} phone={p} />
          ))}
        </div>
      ) : (
        <p className="empty">No phones match these filters. Clear a filter to see more.</p>
      )}
    </>
  );
}
