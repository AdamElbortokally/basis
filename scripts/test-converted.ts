// npm run test:converted
// Launch prices converted from another country: the tax inside a UK or UAE price is taken out, and one that still has
// its tax in it cannot pass (lib/converted.ts, used by scripts/validate.ts).
import assert from "node:assert/strict";
import { phones } from "../data/phones/index.ts";
import { TAX_IN_PRICE, convertedErrors, convertedUSD } from "../lib/converted.ts";
import type { PhoneData } from "../lib/types.ts";

type Pricing = PhoneData["pricing"];
const tax = { rate: 20, url: TAX_IN_PRICE.GBP.url, checked: "2026-12-31" };
const good: Pricing = {
  launchPriceUSD: 725,
  display: "About $725 (12GB / 256GB) — converted from £649, the official UK launch price, without the 20% UK tax",
  converted: { amount: 649, currency: "GBP", perUSD: 0.74602, asOf: "2026-05-28", tax },
  note: "UK prices include 20% VAT.",
  sourceId: null,
};
const value = "About $725 (12GB / 256GB, converted from £649 without the 20% UK tax)";
const change = (over: Partial<Pricing>, conv: Partial<NonNullable<Pricing["converted"]>> = {}): Pricing => ({ ...good, ...over, converted: { ...good.converted!, ...conv } });
const fails = (p: Pricing, re: RegExp, why: string, v = value) => assert.ok(convertedErrors(p, v).some((e) => re.test(e)), `${why}: ${JSON.stringify(convertedErrors(p, v))}`);

assert.deepEqual(convertedErrors(good, value), [], "a UK price with its tax taken out passes");
assert.equal(convertedUSD(good.converted!), 725);

// The case this exists for: £649 converted with the tax still in it.
fails(change({ launchPriceUSD: 870 }), /is \$725, not \$870/, "the old dollar figure fails even with the tax recorded");
fails(change({ launchPriceUSD: 870 }, { tax: undefined }), /includes 20% tax/, "the old dollar figure without a tax fails");
fails(change({ launchPriceUSD: 726 }), /not \$726/, "a taxed price has no $1 of slack");
fails(change({}, { tax: { ...tax, rate: 5 } }), /verified GBP rate is 20/, "a wrong rate fails");
fails(change({}, { tax: { ...tax, url: "https://example.com" } }), /official source/, "a rate without its official source fails");
fails(change({}, { tax: { ...tax, checked: "today" } }), /YYYY-MM-DD/, "a rate without a date fails");
fails(change({ display: good.display.replace(", without the 20% UK tax", "") }), /pricing.display must say/, "the page must say the tax is out");
fails(change({ display: good.display.replace("£649", "£599") }), /must show the real price/, "the real UK price stays on the page");
fails(good, /value must say/, "the factor must say the tax is out", "About $725 (converted from £649)");
fails(change({ note: "UK prices include VAT, so this reads somewhat high next to US prices." }), /reads high/, "the old warning is gone");

// A UAE price: 5%, with its own wording and source.
const dirham: Pricing = { ...good, launchPriceUSD: 518, display: "About $518 (12GB / 512GB) — converted from AED 1,999, the UAE launch price, without the 5% UAE tax", converted: { amount: 1999, currency: "AED", perUSD: 3.6725, asOf: "2026-11-24", tax: { rate: 5, url: TAX_IN_PRICE.AED.url, checked: "2026-12-31" } }, note: "" };
const dirhamValue = "About $518 (converted from AED 1,999 without the 5% UAE tax)";
assert.deepEqual(convertedErrors(dirham, dirhamValue), []);
fails({ ...dirham, launchPriceUSD: 544 }, /is \$518, not \$544/, "a UAE price with its tax still in it fails", dirhamValue);
fails({ ...dirham, converted: { ...dirham.converted!, tax } }, /verified AED rate is 5/, "the UK rate is wrong for the UAE", dirhamValue);
fails({ ...dirham, display: dirham.display.replace("UAE tax", "UK tax") }, /5% UAE tax/, "the page names the right country", dirhamValue);

// Other countries stay plain conversions until their tax is verified.
const ringgit = { amount: 1999, currency: "MYR", perUSD: 4.0455, asOf: "2026-09-02" };
const malaysia: Pricing = { ...good, launchPriceUSD: 494, display: "About $494, converted from RM1,999", converted: ringgit };
assert.deepEqual(convertedErrors(malaysia, "About $494, converted"), []);
fails({ ...malaysia, converted: { ...ringgit, tax: { ...tax, rate: 5 } } }, /no verified tax rule for MYR/, "an unverified tax can't be taken out");

const uk = phones.filter((p) => p.pricing.converted?.currency === "GBP");
assert.ok(uk.length > 0, "there are UK-priced phones");
for (const p of phones) {
  if (!p.pricing.converted) continue;
  assert.deepEqual(convertedErrors(p.pricing, p.factors["launch-price-usd"]?.value ?? ""), [], p.identity.slug);
  if (!(p.pricing.converted.currency in TAX_IN_PRICE)) assert.equal(p.pricing.converted.tax, undefined, `${p.identity.slug}: only UK and UAE prices have their tax taken out`);
}
const uae = phones.filter((p) => p.pricing.converted?.currency === "AED");
assert.ok(uae.length > 0, "there are UAE-priced phones");
console.log(`✓ converted prices: ${uk.length} UK prices without their 20% tax, ${uae.length} UAE prices without their 5%, and one with its tax still in it fails`);
