import { t, type Locale } from "../lib/i18n.ts";
import { enduranceText, euLabelOf } from "../lib/eu-label.ts";
import { formatDate } from "../lib/phones.ts";
import type { PhoneData } from "../lib/types.ts";

/**
 * "EU energy label" on a phone page: the manufacturer's own declaration in the EU's EPREL database
 * (data/eu-label.ts). Display only, never scored. Phones without an opened EPREL record show nothing.
 */
export function EuLabelCard({ phone, locale }: { phone: PhoneData; locale: Locale }) {
  const e = euLabelOf(phone.identity.slug);
  if (!e) return null;
  const T = (en: string, vars?: Record<string, string>) => t(locale, en, vars);
  const rows: [string, string][] = [];
  if (e.energyClass) rows.push([T("Energy class"), e.energyClass]);
  if (e.enduranceMinutes !== undefined) {
    const { h, m } = enduranceText(e.enduranceMinutes);
    rows.push([T("Battery per full charge"), T("{h} h {m} min", { h: String(h), m: String(m) })]);
  }
  if (e.cycles !== undefined) rows.push([T("Charge cycles before 80% capacity"), String(e.cycles)]);
  if (e.dropClass) rows.push([T("Drop reliability class"), e.dropClass]);
  if (e.repairClass) rows.push([T("Repairability class"), e.repairClass]);
  if (e.ip) rows.push([T("Dust and water rating"), e.ip]);
  if (e.updatesYears !== undefined)
    rows.push([T("Software updates"), T("At least {n} years after the model stops being sold in the EU", { n: String(e.updatesYears) })]);
  if (e.userReplaceableBattery !== undefined) rows.push([T("Battery replaceable by the user"), e.userReplaceableBattery ? T("Yes") : T("No")]);
  return (
    <article className="value-wide eu-label">
      <p className="detail-label" id="eu-label">
        {T("EU energy label")}
      </p>
      <dl className="eu-label-grid">
        {rows.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      <small>
        {T("The manufacturer's declaration for EU model {model} in the EU's EPREL database, not a Basis measurement and not part of any score. Classes run from A (best) down. The model sold in Egypt or Saudi Arabia may differ.", { model: e.model })}{" "}
        <a href={e.url} target="_blank" rel="noopener noreferrer">
          {T("EPREL record")}
        </a>{" "}
        ({T("checked {date}", { date: formatDate(e.checked, locale) })})
      </small>
    </article>
  );
}
