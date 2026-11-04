"use client";

import { useMemo, useState } from "react";
import { fullName } from "../lib/names.ts";
import { PRICE_TIERS } from "../lib/tiers.ts";
import { useCurrency } from "../lib/currency.ts";
import { tierLabel } from "../lib/prices.ts";
import { t } from "../lib/i18n.ts";
import { groupName } from "../lib/labels.ts";
import { useLocale } from "../lib/locale.tsx";
import { scorePhone } from "../lib/scoring.ts";
import type { PhoneData } from "../lib/types.ts";
import { CATEGORY_IDS } from "../lib/types.ts";
import { availabilityOf } from "../lib/availability.ts";
import { OfficialSaleToggle, useSaleMarket } from "./OfficialSaleToggle.tsx";
import { bestInClassSlugs } from "../lib/bestpick.ts";
import { PhoneCardView } from "./PhoneCardView.tsx";

/** `phones` must already be in the page's language (lib/phones.ts matcherPhonesFor). */
export function PhoneLibrary({ phones }: { phones: PhoneData[] }) {
  const currency = useCurrency();
  const locale = useLocale();
  const [q, setQ] = useState("");
  const [brand, setBrand] = useState("all");
  const [tier, setTier] = useState("all");
  const [best, setBest] = useState("all");
  const [onlyOfficial, setOnlyOfficial] = useState(false);
  const saleMarket = useSaleMarket();
  const bestSet = useMemo(() => bestInClassSlugs(phones), [phones]);
  const brands = [...new Set(phones.map((p) => p.identity.brand))].sort();

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return phones.filter((p) => {
      if (needle && !fullName(p).toLowerCase().includes(needle)) return false;
      if (brand !== "all" && p.identity.brand !== brand) return false;
      if (tier !== "all" && !PRICE_TIERS.find((x) => x.id === tier)!.test(p.pricing.launchPriceUSD)) return false;
      if (best !== "all" && !scorePhone(p, "class").topUseCases.includes(best as (typeof CATEGORY_IDS)[number])) return false;
      if (onlyOfficial && saleMarket && availabilityOf(p.identity.slug, saleMarket).status !== "official") return false;
      return true;
    });
  }, [phones, q, brand, tier, best, onlyOfficial, saleMarket]);

  return (
    <>
      <div className="filters" role="search">
        <label>
          {t(locale, "Search")}
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t(locale, "Model or brand")} />
        </label>
        <label>
          {t(locale, "Brand")}
          <select value={brand} onChange={(e) => setBrand(e.target.value)}>
            <option value="all">{t(locale, "All brands")}</option>
            {brands.map((b) => (
              <option key={b}>{b}</option>
            ))}
          </select>
        </label>
        <label>
          {t(locale, "Price tier")}
          <select value={tier} onChange={(e) => setTier(e.target.value)}>
            <option value="all">{t(locale, "Any price")}</option>
            {PRICE_TIERS.map((x) => (
              <option key={x.id} value={x.id}>
                {tierLabel(x, currency, locale)}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t(locale, "Best for")}
          <select value={best} onChange={(e) => setBest(e.target.value)}>
            <option value="all">{t(locale, "Any use")}</option>
            {CATEGORY_IDS.map((c) => (
              <option key={c} value={c}>
                {groupName(locale, c)}
              </option>
            ))}
          </select>
        </label>
      </div>
      <OfficialSaleToggle checked={onlyOfficial} onChange={setOnlyOfficial} />
      <p className="count" aria-live="polite">
        {t(locale, "Showing {n} of {total} phones. \"Best for\" uses each phone's top three computed use-case scores.", { n: list.length, total: phones.length })}
      </p>
      {list.length ? (
        <div className="card-grid">
          {list.map((p) => (
            <PhoneCardView key={p.identity.slug} phone={p} locale={locale} best={bestSet.has(p.identity.slug)} />
          ))}
        </div>
      ) : (
        <p className="empty">{t(locale, "No phones match these filters. Clear a filter to see more.")}</p>
      )}
    </>
  );
}
