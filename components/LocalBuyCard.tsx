import type { ReactNode } from "react";
import type { Fact } from "../data/local-buy.ts";
import type { WarrantyPart, WarrantyTerm } from "../data/warranty.ts";
import { msg, t, type Locale } from "../lib/i18n.ts";
import { localBuyOf, warrantyOf } from "../lib/local-buy.ts";
import { formatDate } from "../lib/phones.ts";
import { MARKETS, type Market } from "../lib/prices.ts";
import type { PhoneData } from "../lib/types.ts";

const PART: Record<WarrantyPart, string> = {
  phone: "Phone",
  battery: "Battery",
  charger: "Charger and cable",
  accessories: "In-box accessories",
};

function termText(x: WarrantyTerm, locale: Locale): string {
  const vars = { part: t(locale, PART[x.part]), n: String(x.months) };
  return x.condition === "brand-online-store"
    ? t(locale, "{part}: {n} months when bought on the brand's own online store", vars)
    : t(locale, "{part}: {n} months", vars);
}

/** One stated fact, linked to the official country page it came from. */
function FactLine({ fact, children }: { fact: Fact<unknown>; children: ReactNode }) {
  return (
    <li>
      <a href={fact.url} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    </li>
  );
}

/**
 * "Buying it in Egypt and Saudi Arabia" on a phone page: the brand's published warranty per country
 * (data/warranty.ts) and what the official country page states about storage, SIM, eSIM and the box
 * (data/local-buy.ts). Whether the phone is officially sold is already shown in the prices block above
 * (data/availability.ts), so it isn't repeated. Anything not on an opened official page reads "Data pending".
 */
export function LocalBuyCard({ phone, locale }: { phone: PhoneData; locale: Locale }) {
  const T = (en: string, vars?: Record<string, string>) => t(locale, en, vars);
  return (
    <article className="value-wide local-buy">
      <p className="detail-label" id="buying-locally">
        {T("Buying it in Egypt and Saudi Arabia")}
      </p>
      <div className="local-buy-grid">
        {(["EG", "SA"] as const).map((m: Market) => {
          const w = warrantyOf(phone.identity.brand, m);
          const b = localBuyOf(phone.identity.slug, m);
          const facts: ReactNode[] = [];
          if (b.variants) facts.push(<FactLine key="v" fact={b.variants}>{T("Storage options: {list}", { list: b.variants.value.join(", ") })}</FactLine>);
          if (b.simSlots) facts.push(<FactLine key="s" fact={b.simSlots}>{T("Physical SIM slots: {n}", { n: String(b.simSlots.value) })}</FactLine>);
          if (b.esim) facts.push(<FactLine key="e" fact={b.esim}>{b.esim.value ? T("eSIM: supported") : T("eSIM: not supported")}</FactLine>);
          if (b.charger)
            facts.push(
              <FactLine key="c" fact={b.charger}>
                {b.charger.value.included
                  ? b.charger.value.watts
                    ? T("Charger in the box: yes, {w} W", { w: String(b.charger.value.watts) })
                    : T("Charger in the box: yes")
                  : T("Charger in the box: no")}
              </FactLine>,
            );
          if (b.cable) facts.push(<FactLine key="k" fact={b.cable}>{b.cable.value ? T("Cable in the box: yes") : T("Cable in the box: no")}</FactLine>);
          // Once a country page has been read, every field it didn't state still gets its own "Data pending" row.
          if (facts.length) {
            const pending = (key: string, en: string) => facts.push(<li key={key} className="local-buy-pending">{T(en)}</li>);
            if (!b.variants) pending("pv", msg("Storage options: Data pending"));
            if (!b.simSlots) pending("ps", msg("Physical SIM slots: Data pending"));
            if (!b.esim) pending("pe", msg("eSIM: Data pending"));
            if (!b.charger) pending("pc", msg("Charger in the box: Data pending"));
            if (!b.cable) pending("pk", msg("Cable in the box: Data pending"));
          }
          const dates = [b.variants, b.simSlots, b.esim, b.charger, b.cable].flatMap((f) => (f ? [f.checked] : [])).sort();
          return (
            <div key={m}>
              <b>{T(MARKETS[m].name)}</b>
              <p className="local-buy-sub">{T("Warranty")}</p>
              {w ? (
                <>
                  <ul>
                    {w.terms.map((x, i) => (
                      <li key={i}>{termText(x, locale)}</li>
                    ))}
                  </ul>
                  <small>
                    <a href={w.url} target="_blank" rel="noopener noreferrer">
                      {T("{brand}'s warranty page for this country", { brand: phone.identity.brand })}
                    </a>{" "}
                    ({T("checked {date}", { date: formatDate(w.checked, locale) })})
                  </small>
                </>
              ) : (
                <p className="local-buy-pending">{T("Data pending: Basis has not found {brand}'s official warranty page for this country.", { brand: phone.identity.brand })}</p>
              )}
              <p className="local-buy-sub">{T("Storage, SIM and what's in the box")}</p>
              {facts.length ? (
                <>
                  <ul>{facts}</ul>
                  <small>{T("As stated on the official page for this country, checked {date}.", { date: formatDate(dates.at(-1) as string, locale) })}</small>
                </>
              ) : (
                <p className="local-buy-pending">{T("Data pending: not yet read from an official page for this country.")}</p>
              )}
            </div>
          );
        })}
      </div>
      <small>
        {T("The warranty is the brand's own published promise for phones sold through its official channels in that country; consumer law can add rights on top. Grey-market imports may not be covered.")}
      </small>
    </article>
  );
}
