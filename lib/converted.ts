// Launch prices converted from another country (pricing.converted), and the tax inside them.
//
// US launch prices leave out sales tax. A UK price has 20% VAT in it and a UAE price 5%, so converting them as they
// stand made those phones look dearer than they are next to a US-priced one. For the currencies in TAX_IN_PRICE the
// tax is therefore taken out before converting. The page still shows the real price with tax.
//
// Only currencies whose rate and "shop prices include it" rule are both verified belong here. A currency that is not
// listed must not carry a tax: its dollar figure stays a plain conversion.
import type { PhoneData } from "./types.ts";

export const TAX_IN_PRICE: Record<string, { rate: number; url: string; place: string }> = {
  // "The standard VAT rate is 20%", since 4 January 2011. UK shop prices include it by law:
  // https://www.legislation.gov.uk/uksi/2004/102/article/1/made
  GBP: { rate: 20, url: "https://www.gov.uk/vat-rates", place: "UK" },
  // "a standard rate of 5%", since 1 January 2018. Published prices include it: Article 27 of the VAT Executive Regulation,
  // https://mof.gov.ae/wp-content/uploads/2024/10/Executive-Regulation-of-Federal-Decree-Law-No-8-of-2017.pdf
  AED: { rate: 5, url: "https://mof.gov.ae/en/public-finance/tax/value-added-tax-vat/", place: "UAE" },
};

type Pricing = PhoneData["pricing"];
type Converted = NonNullable<Pricing["converted"]>;

/** The dollar launch price a converted price must give: tax out first, then the dated rate, to the nearest dollar. */
export const convertedUSD = (c: Converted) => Math.round(c.amount / (1 + (c.tax?.rate ?? 0) / 100) / c.perUSD);

/** Everything wrong with a converted price, as plain sentences. `factorValue` is the launch-price factor's text. */
export function convertedErrors(pricing: Pricing, factorValue: string): string[] {
  const c = pricing.converted;
  if (!c) return [];
  const out: string[] = [];
  const rule = TAX_IN_PRICE[c.currency];
  if (rule) {
    if (!c.tax) out.push(`pricing.converted: a ${c.currency} price includes ${rule.rate}% tax, so it needs tax: { rate: ${rule.rate}, url, checked }`);
    else {
      if (c.tax.rate !== rule.rate) out.push(`pricing.converted.tax.rate is ${c.tax.rate}, but the verified ${c.currency} rate is ${rule.rate}`);
      if (c.tax.url !== rule.url) out.push(`pricing.converted.tax.url must be the official source, ${rule.url}`);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(c.tax.checked)) out.push("pricing.converted.tax.checked must be YYYY-MM-DD");
    }
    const says = new RegExp(`without the ${rule.rate}% ${rule.place} tax`);
    if (!says.test(pricing.display)) out.push(`pricing.display must say the dollar figure is "without the ${rule.rate}% ${rule.place} tax"`);
    if (!says.test(factorValue)) out.push(`factors.launch-price-usd value must say "without the ${rule.rate}% ${rule.place} tax"`);
    if (/reads somewhat high/i.test(pricing.note)) out.push("pricing.note still says the price reads high, but its tax is taken out");
  } else if (c.tax) out.push(`pricing.converted.tax: no verified tax rule for ${c.currency} (lib/converted.ts TAX_IN_PRICE)`);

  if (pricing.launchPriceUSD === null) out.push("pricing.converted needs launchPriceUSD");
  else {
    const want = convertedUSD(c);
    // A taxed price must match to the dollar; the others keep the $1 of rounding they always had.
    if (Math.abs(want - pricing.launchPriceUSD) > (rule ? 0 : 1))
      out.push(`pricing.converted: ${c.amount} ${c.currency}${c.tax ? ` less ${c.tax.rate}% tax` : ""} at ${c.perUSD}/USD is $${want}, not $${pricing.launchPriceUSD}`);
  }
  // The dollar figures written out must be the stored one, and the original amount must be on the page.
  const usd = pricing.launchPriceUSD === null ? "" : `$${pricing.launchPriceUSD.toLocaleString("en-US")}`;
  if (rule && usd)
    for (const [where, text] of [["pricing.display", pricing.display], ["factors.launch-price-usd value", factorValue]] as const) {
      if (!text.includes(`${usd} `)) out.push(`${where} must show ${usd}`);
      if (!text.includes(c.amount.toLocaleString("en-US"))) out.push(`${where} must show the real price, ${c.amount.toLocaleString("en-US")} ${c.currency}`);
    }
  return out;
}
