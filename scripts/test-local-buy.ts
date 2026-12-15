// Tests for the local buying card checks (lib/local-buy.ts): warranty and local-buy tables accept good
// data and reject each kind of bad data; warrantyOf/localBuyOf return the right entries.
// Run with: npm run test:localbuy (part of npm run build).
import assert from "node:assert/strict";
import { LOCAL_BUY } from "../data/local-buy.ts";
import { WARRANTY } from "../data/warranty.ts";
import { phones } from "../data/phones/index.ts";
import { checkLocalBuy, checkWarranty, localBuyOf, warrantyOf } from "../lib/local-buy.ts";

const TODAY = new Date().toISOString().slice(0, 10);

let n = 0;
const test = (name: string, fn: () => void) => {
  fn();
  n++;
  if (process.argv.includes("-v")) console.log(`  ✓ ${name}`);
};

type WarrantyTable = Parameters<typeof checkWarranty>[0];
type LocalBuyTable = Parameters<typeof checkLocalBuy>[0];
const wt = (t: object) => t as WarrantyTable;
const lt = (t: object) => t as LocalBuyTable;

// Exactly one message mentions the problem (a bad entry can raise a second, unrelated message).
const one = (errs: string[], re: RegExp, what: string) => {
  const hits = errs.filter((m) => re.test(m));
  assert.equal(hits.length, 1, `${what}: expected one message matching ${re}, got ${JSON.stringify(errs)}`);
};

// --- warranty ---

const wEntry = (terms: unknown[], patch: Record<string, unknown> = {}) =>
  ({ url: "https://www.samsung.com/eg/support/warranty/", checked: "2026-01-01", terms, ...patch }) as never;
const phone = { months: 12, part: "phone" };
const wcheck = (table: object, brands = ["Samsung"]) => checkWarranty(wt(table), brands, TODAY);

test("a valid warranty table passes", () => {
  assert.deepEqual(
    wcheck({
      Samsung: {
        eg: wEntry([phone]),
        sa: wEntry([{ months: 24, part: "phone", condition: "brand-online-store" }, { months: 12, part: "battery" }]),
      },
    }),
    [],
  );
});

test("warranty rejects each kind of bad data", () => {
  one(wcheck({ Nope: { eg: wEntry([phone]) } }), /no published phone has this brand/, "unknown brand");
  one(wcheck({ Samsung: { ae: wEntry([phone]) } }), /unknown country/, "country ae");
  one(wcheck({ Samsung: { eg: wEntry([phone], { url: "http://www.samsung.com/eg/support/warranty/" }) } }), /https URL/, "http url");
  one(wcheck({ Samsung: { eg: wEntry([phone], { url: "https://example.com/samsung-warranty/" }) } }), /official domain/, "not the brand's domain");
  one(wcheck({ Samsung: { eg: wEntry([phone], { url: "https://www.apple.com/eg/support/" }) } }), /official domain/, "another brand's domain");
  one(wcheck({ Samsung: { eg: wEntry([phone], { url: "https://samsung.com.example.net/eg/" }) } }), /official domain/, "look-alike host");
  one(wcheck({ Samsung: { eg: wEntry([phone], { checked: "2999-01-01" }) } }), /past YYYY-MM-DD/, "future check date");
  one(wcheck({ Samsung: { eg: wEntry([phone], { checked: "01/01/2026" }) } }), /past YYYY-MM-DD/, "bad date format");
  one(wcheck({ Samsung: { eg: wEntry([]) } }), /at least one term/, "empty terms");
  for (const months of [0, 121, 12.5]) one(wcheck({ Samsung: { eg: wEntry([{ months, part: "phone" }]) } }), /bad months/, `months ${months}`);
  one(wcheck({ Samsung: { eg: wEntry([phone, { months: 12, part: "screen" }]) } }), /unknown part/, "unknown part");
  one(wcheck({ Samsung: { eg: wEntry([{ months: 12, part: "phone", condition: "refurbished" }]) } }), /unknown condition/, "unknown condition");
  one(wcheck({ Samsung: { eg: wEntry([{ months: 12, part: "battery" }]) } }), /term for the phone itself/, "no phone term");
});

// --- local buy ---

const fact = (value: unknown, patch: Record<string, unknown> = {}) =>
  ({ value, url: "https://www.samsung.com/eg/phones/x/", checked: "2026-01-01", ...patch }) as never;
const lb = (fields: Record<string, unknown>) => ({ "test-phone": { eg: fields } });
const lcheck = (table: object, brandOf: Record<string, string> = { "test-phone": "Samsung" }) => checkLocalBuy(lt(table), brandOf, TODAY);

test("a valid local-buy table passes", () => {
  assert.deepEqual(
    lcheck(
      lb({
        variants: fact(["256 GB / 12 GB", "512 GB / 12 GB"]),
        simSlots: fact(2),
        esim: fact(true),
        charger: fact({ included: true, watts: 45 }),
        cable: fact(true),
      }),
    ),
    [],
  );
});

test("local-buy rejects each kind of bad data", () => {
  one(lcheck({ "no-such-phone": { eg: { esim: fact(true) } } }), /not a published phone/, "unknown slug");
  one(lcheck({ "test-phone": { ae: { esim: fact(true) } } }), /unknown country/, "country ae");
  one(lcheck(lb({ variants: fact([]) })), /list of options/, "variants []");
  one(lcheck(lb({ variants: fact([""]) })), /list of options/, 'variants [""]');
  for (const simSlots of [3, -1, 1.5]) one(lcheck(lb({ simSlots: fact(simSlots) })), /physical SIM slots/, `simSlots ${simSlots}`);
  one(lcheck(lb({ esim: fact("yes") })), /true or false/, 'esim "yes"');
  one(lcheck(lb({ cable: fact(1) })), /true or false/, "cable 1");
  one(lcheck(lb({ charger: fact({ included: false, watts: 33 }) })), /watts only with an included charger/, "charger watts without inclusion");
  one(lcheck(lb({ charger: fact({ included: true, watts: 0 }) })), /watts only with an included charger/, "charger watts 0");
  one(lcheck(lb({ charger: fact({ watts: 45 }) })), /needs included true or false/, "charger without included");
  one(lcheck(lb({ frobnicate: fact(1) })), /unknown field/, "unknown field");
  one(lcheck(lb({ esim: { value: true, checked: "2026-01-01" } })), /https URL/, "fact with no url");
  one(lcheck(lb({ esim: fact(true, { url: "https://example.com/x" }) })), /official domain/, "fact not on the brand's domain");
});

// --- lookups on the real tables ---

test("warrantyOf and localBuyOf return the right entries", () => {
  const eg = warrantyOf("Samsung", "EG");
  assert.ok(eg);
  assert.ok(eg.terms.some((t) => t.part === "phone" && t.months === 12 && t.condition === undefined), "12-month phone term");
  assert.ok(eg.terms.some((t) => t.part === "phone" && t.months === 24 && t.condition === "brand-online-store"), "24-month conditional phone term");
  assert.equal(warrantyOf("Samsung", "SA", {}), null);
  assert.deepEqual(localBuyOf("x", "SA", {}), {});
});

test("the real warranty and local-buy tables pass", () => {
  const brands = [...new Set(phones.map((p) => p.identity.brand))];
  const brandOf = Object.fromEntries(phones.map((p) => [p.identity.slug, p.identity.brand]));
  assert.deepEqual(checkWarranty(WARRANTY, brands, TODAY), []);
  assert.deepEqual(checkLocalBuy(LOCAL_BUY, brandOf, TODAY), []);
});

console.log(`✓ Local buying card: ${n} tests passed`);
