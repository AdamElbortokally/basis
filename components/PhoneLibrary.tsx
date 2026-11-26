"use client";

import { useEffect, useMemo, useState } from "react";
import { fullName } from "../lib/names.ts";
import { PRICE_TIERS } from "../lib/tiers.ts";
import { useCountry, useCurrency } from "../lib/currency.ts";
import { COUNTRIES, tierLabel } from "../lib/prices.ts";
import { t, type Locale } from "../lib/i18n.ts";
import { groupName } from "../lib/labels.ts";
import { useLocale } from "../lib/locale.tsx";
import { ensureMarket, scorePhone } from "../lib/scoring.ts";
import type { PhoneData } from "../lib/types.ts";
import { CATEGORY_IDS } from "../lib/types.ts";
import { availabilityOf } from "../lib/availability.ts";
import { matchesQuery, normalize } from "../lib/features.ts";
import { OfficialSaleToggle, useSaleMarket } from "./OfficialSaleToggle.tsx";
import { bestInClassSlugs } from "../lib/bestpick.ts";
import { PhoneCardView } from "./PhoneCardView.tsx";

const SORTS = ["overall", "photography", "video", "gaming", "battery", "productivity", "price-low", "price-high", "newest"] as const;
type Sort = (typeof SORTS)[number];
const DEFAULT_SORT: Sort = "overall";
const isSort = (v: string | null): v is Sort => SORTS.includes(v as Sort);

/** Button text for the sort strip. Literal t() calls so the Arabic check sees every string. */
function sortLabel(locale: Locale, s: Sort): string {
  switch (s) {
    case "overall": return t(locale, "Overall");
    case "photography": return t(locale, "Photos");
    case "video": return t(locale, "Video");
    case "gaming": return t(locale, "Gaming");
    case "battery": return t(locale, "Battery");
    case "productivity": return t(locale, "Work");
    case "price-low": return t(locale, "Price: low to high");
    case "price-high": return t(locale, "Price: high to low");
    case "newest": return t(locale, "Newest");
  }
}

/** The figure a sort ranks by (launch price is US dollars, so country changes don't reorder). Null = no figure. */
function sortValue(p: PhoneData, sort: Sort): number | null {
  if (sort === "price-low" || sort === "price-high") return p.pricing.launchPriceUSD;
  if (sort === "newest") return Date.parse(p.identity.released) || null;
  const s = scorePhone(p);
  return sort === "overall" ? s.overall : s.groups[sort].confident;
}

/** Highest first (lowest first for price-low); phones without a figure go last. Ties keep the library's own order. */
function sortPhones(list: PhoneData[], sort: Sort): PhoneData[] {
  const rows = list.map((p) => ({ p, v: sortValue(p, sort) }));
  const dir = sort === "price-low" ? 1 : -1;
  rows.sort((a, b) => (a.v === null ? (b.v === null ? 0 : 1) : b.v === null ? -1 : dir * (a.v - b.v)));
  return rows.map((r) => r.p);
}

/** Arabic spellings of brand and model words (after normalize()), mapped to the Latin word in the phone names. */
const AR_WORDS: Record<string, string> = {
  سامسونج: "samsung", سامسونغ: "samsung", جالاكسي: "galaxy", جالكسي: "galaxy", جلاكسي: "galaxy", غالاكسي: "galaxy",
  ابل: "apple", ايفون: "iphone", جوجل: "google", غوغل: "google", بكسل: "pixel", بيكسل: "pixel",
  شاومي: "xiaomi", شياومي: "xiaomi", ريدمي: "redmi", بوكو: "poco", هونر: "honor", هونور: "honor", اوبو: "oppo",
  رينو: "reno", فايند: "find", ريلمي: "realme", انفينكس: "infinix", تكنو: "tecno", تيكنو: "tecno", فيفو: "vivo",
  موتورولا: "motorola", موتو: "moto", ونبلس: "oneplus", نثنج: "nothing", نوثينج: "nothing",
  برو: "pro", ماكس: "max", الترا: "ultra", الترى: "ultra", بلس: "plus", لايت: "lite", فولد: "fold", فليب: "flip",
  نوت: "note", ميني: "mini", نيو: "neo", سبارك: "spark", كامون: "camon", هوت: "hot",
};

/**
 * Every word of the query must appear in the phone's name or brand, in any order ("galaxy ultra", "iphone pro max"),
 * with Arabic digits and the common Arabic spellings of brand and model words understood.
 */
function libraryMatch(p: PhoneData, query: string): boolean {
  const q = normalize(query)
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660))
    .replace(/(^| )(?:ون|وان) بلس(?= |$)/g, "$1oneplus")
    .split(" ")
    .filter(Boolean)
    .map((w) => AR_WORDS[w] ?? AR_WORDS[w.replace(/^ال/, "")] ?? w)
    .join(" ");
  const name = fullName(p);
  // "s26" and "s 26", "17pro" and "17 pro" all match: the name is also searched without spaces and with letters and digits apart.
  const hay = normalize(`${name} ${p.identity.brand} ${name.replace(/\s+/g, "")} ${name.replace(/([a-z])(\d)/gi, "$1 $2")}`);
  return matchesQuery(hay, q);
}

/** `phones` must already be in the page's language (lib/phones.ts matcherPhonesFor). */
export function PhoneLibrary({ phones }: { phones: PhoneData[] }) {
  ensureMarket(phones);
  const currency = useCurrency();
  const locale = useLocale();
  const [q, setQ] = useState("");
  const [brand, setBrand] = useState("all");
  const [tier, setTier] = useState("all");
  const [best, setBest] = useState("all");
  const [onlyOfficial, setOnlyOfficial] = useState(false);
  const saleMarket = useSaleMarket();
  const bestSet = useMemo(() => bestInClassSlugs(phones), [phones]);
  const country = useCountry();
  const [sort, setSort] = useState<Sort>(DEFAULT_SORT);
  // The sort lives in the address bar (?sort=…) only. The server-rendered HTML is the default order, so the page is complete without JS.
  useEffect(() => {
    const v = new URLSearchParams(window.location.search).get("sort");
    if (isSort(v)) setSort(v);
  }, []);
  const pickSort = (next: Sort) => {
    setSort(next);
    try {
      const url = new URL(window.location.href);
      if (next === DEFAULT_SORT) url.searchParams.delete("sort");
      else url.searchParams.set("sort", next);
      window.history.replaceState(null, "", url);
    } catch {
      /* the address bar is a convenience only */
    }
  };
  const brands = [...new Set(phones.map((p) => p.identity.brand))].sort();

  const list = useMemo(() => {
    const needle = q.trim();
    return sortPhones(phones, sort).filter((p) => {
      if (needle && !libraryMatch(p, needle)) return false;
      if (brand !== "all" && p.identity.brand !== brand) return false;
      if (tier !== "all" && !PRICE_TIERS.find((x) => x.id === tier)!.test(p.pricing.launchPriceUSD)) return false;
      if (best !== "all" && !scorePhone(p).topUseCases.includes(best as (typeof CATEGORY_IDS)[number])) return false;
      if (onlyOfficial && saleMarket && availabilityOf(p.identity.slug, saleMarket).status !== "official") return false;
      return true;
    });
  }, [phones, q, brand, tier, best, onlyOfficial, saleMarket, sort]);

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
      {/* BLOCK library-sort: needs JS (hidden without it); the server-rendered order is the default sort */}
      <div className="sort-strip" role="group" aria-label={t(locale, "Sort phones by")}>
        <span className="mono-label">{t(locale, "Sort by")}</span>
        {SORTS.map((x) => (
          <button key={x} type="button" className={`chip${sort === x ? " on" : ""}`} aria-pressed={sort === x} onClick={() => pickSort(x)}>
            {sortLabel(locale, x)}
          </button>
        ))}
      </div>
      <p className="count" aria-live="polite">
        {t(locale, "Showing {n} of {total} phones. \"Best for\" uses each phone's top three computed use-case scores.", { n: list.length, total: phones.length })}
      </p>
      {list.length ? (
        <div className="card-grid card-grid-dense">
          {list.map((p) => (
            <PhoneCardView
              key={p.identity.slug}
              phone={p}
              locale={locale}
              dense
              best={bestSet.has(p.identity.slug)}
              officialIn={saleMarket && country && availabilityOf(p.identity.slug, saleMarket).status === "official" ? t(locale, COUNTRIES[country].name) : null}
            />
          ))}
        </div>
      ) : (
        <div className="empty">
          <p>{t(locale, "No phones match these filters. Clear a filter to see more.")}</p>
          <button
            type="button"
            className="chip"
            onClick={() => {
              setQ("");
              setBrand("all");
              setTier("all");
              setBest("all");
              setOnlyOfficial(false);
            }}
          >
            {t(locale, "Clear all filters")}
          </button>
        </div>
      )}
    </>
  );
}
