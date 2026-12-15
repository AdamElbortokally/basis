import { BreadcrumbLd, JsonLd } from "../components/JsonLd.tsx";
import { PhoneCard } from "../components/PhoneCard.tsx";
import { EASY_MODES } from "../data/easy-modes.ts";
import { easyMiss, easyPicks, MIN_SUPPORT_YEARS, type EasyMiss } from "../lib/easy.ts";
import { formatDate } from "../lib/phones.ts";
import { href, msg, t, type Locale } from "../lib/i18n.ts";
import { itemListLd } from "../lib/jsonld.ts";
import { localizePhone } from "../lib/localize.ts";
import { pageMeta } from "../lib/meta.ts";
import { phones } from "../lib/phones.ts";
import { valueModel } from "../lib/scoring.ts";

export const easyMeta = (locale: Locale) => pageMeta(locale, "/easy/");

const MISS: Record<EasyMiss, string> = {
  "no-mode": msg("Basis has not yet opened an official page from the brand that documents a simplified mode."),
  "support-pending": msg("The software update promise isn't evidenced yet (Data pending)."),
  "support-short": msg("The evidenced update promise is shorter than {n} years."),
  "battery-not-solid": msg("Too few battery factors are evidenced to judge battery life."),
  "battery-below-median": msg("Battery life scores below the middle of the market."),
};

export function EasyView({ locale }: { locale: Locale }) {
  const T = (en: string, vars?: Record<string, string>) => t(locale, en, vars);
  const picks = easyPicks(phones);
  const median = valueModel().medians.battery as number;
  const misses = (Object.keys(MISS) as EasyMiss[])
    .map((id) => ({ id, rows: phones.filter((p) => easyMiss(p) === id).map((p) => localizePhone(p, locale)) }))
    .filter((g) => g.rows.length);
  const modes = Object.entries(EASY_MODES).sort(([a], [b]) => a.localeCompare(b));
  const sep = locale === "ar" ? "، " : ", ";
  return (
    <>
      <BreadcrumbLd locale={locale} trail={["/easy/"]} />
      <JsonLd data={itemListLd(locale, T("Easy picks"), picks.map((x) => ({ name: x.phone.identity.model, path: `/phones/${x.phone.identity.slug}/` })))} />
      <section className="page-head section-shell">
        <p className="eyebrow">{T("Easy picks")}</p>
        <h1>{T("Phones for a parent or a first-time buyer.")}</h1>
        <p className="lede">
          {T("A phone is listed only when all three checks below are backed by evidence. It isn't a score or a ranking: the list is ordered by battery score, with a small allowance for how much of that score is measured, and a phone missing from it may simply have evidence still pending.")}
        </p>
        <ol className="easy-criteria">
          <li>{T("Its brand documents a simplified mode (bigger text and icons, fewer screens) on its own official help page.")}</li>
          <li>{T("Its maker's update promise is evidenced and lasts at least {n} years.", { n: String(MIN_SUPPORT_YEARS) })}</li>
          <li>{T("Its battery score is solid and at least the market middle ({m}/10).", { m: median.toFixed(1) })}</li>
        </ol>
      </section>
      <section className="section section-shell" aria-labelledby="easy-picks">
        <h2 id="easy-picks">{T("{n} phones meet every check", { n: String(picks.length) })}</h2>
        <ul className="easy-list">
          {picks.map((x) => (
            <li key={x.phone.identity.slug}>
              <PhoneCard phone={x.phone} locale={locale} compact />
              <ul className="easy-why">
                <li>
                  {T("Simplified mode:")}{" "}
                  <a href={x.mode.url} target="_blank" rel="noopener noreferrer">
                    {x.mode.name}
                  </a>
                </li>
                <li>{T("Updates promised: {n} years", { n: String(x.supportYears) })}</li>
                <li>{T("Battery: {s}/10 (market middle {m})", { s: x.battery.toFixed(1), m: median.toFixed(1) })}</li>
              </ul>
            </li>
          ))}
        </ul>
      </section>
      <section className="section section-shell" aria-labelledby="easy-not">
        <h2 id="easy-not">{T("Why the other phones aren't listed")}</h2>
        <p className="lede">{T("Each phone is shown under the first check it doesn't pass yet.")}</p>
        {misses.map((g) => (
          <div key={g.id} className="easy-miss">
            <h3>{T(MISS[g.id], { n: String(MIN_SUPPORT_YEARS) })}</h3>
            <p>
              {g.rows.map((p, i) => (
                <span key={p.identity.slug}>
                  {i ? sep : ""}
                  <a href={href(locale, `/phones/${p.identity.slug}/`)}>{p.identity.model}</a>
                </span>
              ))}
            </p>
          </div>
        ))}
      </section>
      <section className="section section-shell page-end" aria-labelledby="easy-modes">
        <h2 id="easy-modes">{T("The official simplified-mode pages")}</h2>
        <ul className="easy-modes">
          {modes.map(([brand, m]) => (
            <li key={brand}>
              <b>{brand}</b>:{" "}
              <a href={m.url} target="_blank" rel="noopener noreferrer">
                {m.name}
              </a>{" "}
              <small>({T("checked {date}", { date: formatDate(m.checked, locale) })})</small>
            </li>
          ))}
        </ul>
        <p className="lede">
          {T("Before handing a phone over, turn the mode on together and check calls, messages and the camera work the way they expect.")}
        </p>
      </section>
    </>
  );
}
