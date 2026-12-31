// Plain-language scenarios, run end to end on the real catalogue: understand() -> matchPhones().
// Most checks are properties that must hold whatever data arrives next week (budgets, brands, size and weight
// limits are respected; the order follows the stated rule; "cheapest decent" is sorted by price above a floor;
// an ask nobody has evidence for says so). Only a handful of expectations name a phone, and those are written as
// "the result is near the top of the relevant ranking", not as exact lists, so a new phone or new evidence can
// never turn this file into a trap.
import assert from "node:assert/strict";
import { phones } from "../data/phones/index.ts";
import { DEFAULT_CONTEXT, budgetCheck, cheapCeilingUSD, decentFloor, firstNumber, matchPhones, priceBasis } from "../lib/matcher.ts";
import type { MatchContext, MatchFilters, MatchResult } from "../lib/matcher.ts";
import { classStanding, rankScore, scoreFactor, scorePhone } from "../lib/scoring.ts";
import { understand } from "../lib/understand.ts";
import { answerText, reasonsFor } from "../lib/explain.ts";
import type { LocalPrice } from "../lib/prices.ts";
import type { PriorityId } from "../lib/types.ts";

type Run = ReturnType<typeof matchPhones> & { text: string; selection: ReturnType<typeof understand>["selection"]; filters: MatchFilters; notes: ReturnType<typeof understand>["notes"] };

function run(text: string, locale: "en" | "ar" = "en", ctx: MatchContext = DEFAULT_CONTEXT): Run {
  const u = understand(text, locale);
  const res = matchPhones(phones, u.selection, u.filters, locale, ctx);
  return { ...res, text, selection: u.selection, filters: u.filters, notes: u.notes };
}

/** Properties every answer must have, whatever the question. */
function universal(r: Run, ctx: MatchContext = DEFAULT_CONTEXT) {
  const where = `“${r.text}”`;
  const slugs = [...r.ranked.map((x) => x.phone.identity.slug), ...r.filteredOut.map((x) => x.phone.identity.slug)];
  assert.equal(new Set(slugs).size, phones.length, `${where}: every phone is either ranked or left out with a reason`);
  assert.equal(slugs.length, phones.length, `${where}: no phone is both`);
  for (const f of r.filteredOut) assert.ok(f.reason.length > 3, `${where}: ${f.phone.identity.slug} is left out without a reason`);
  const f = r.filters;
  for (const x of r.ranked) {
    const slug = x.phone.identity.slug;
    const brand = x.phone.identity.brand.toLowerCase();
    if (f.brands?.length) assert.ok(f.brands.includes(brand), `${where}: ${slug} is not a requested brand`);
    if (f.excludeBrands?.length) assert.ok(!f.excludeBrands.includes(brand), `${where}: ${slug} is an excluded brand`);
    if (f.maxDisplayIn != null) assert.ok((firstNumber(x.phone.identity.displaySize) ?? 0) <= f.maxDisplayIn, `${where}: ${slug} screen too big`);
    if (f.minDisplayIn != null) assert.ok((firstNumber(x.phone.identity.displaySize) ?? 99) >= f.minDisplayIn, `${where}: ${slug} screen too small`);
    if (f.waterproof) assert.ok(scoreFactor(x.phone, "ip-rating", 1).counted && ["ip67", "ip68", "ip69"].includes(String(x.phone.factors["ip-rating"]?.measure)), `${where}: ${slug} is not confirmed IP67 or better`);
    if (f.maxWeightG != null) assert.ok((firstNumber(x.phone.identity.weight) ?? 0) <= f.maxWeightG, `${where}: ${slug} too heavy`);
    if (f.maxPriceUSD != null) {
      const local = f.budgetLocal && ctx.prices.filter((p: LocalPrice) => p.slug === slug && p.currency === f.budgetLocal!.currency && p.inStock).sort((a, b) => a.price - b.price)[0];
      if (local) assert.ok(local.price <= f.budgetLocal!.amount, `${where}: ${slug} costs ${local.price} ${local.currency}, over the budget`);
      else {
        assert.ok(x.price, `${where}: ${slug} has no price Basis can check, but it is ranked under a budget`);
        assert.ok(x.price!.usd <= f.maxPriceUSD, `${where}: ${slug} is about $${Math.round(x.price!.usd)}, over $${f.maxPriceUSD}`);
      }
    }
    if (f.cheap) assert.ok(x.price && x.price.usd <= (r.cheapCeilingUSD as number) + 1e-9, `${where}: ${slug} is not in the cheapest third`);
    if (f.cheapest) assert.ok((scorePhone(x.phone).overall ?? -1) >= (r.decentFloor as number), `${where}: ${slug} is below the quality floor`);
  }
  // The order follows the stated rule.
  for (let i = 1; i < r.ranked.length; i++) {
    const a = r.ranked[i - 1], b = r.ranked[i];
    if (f.cheapest) assert.ok((a.price as { usd: number }).usd <= (b.price as { usd: number }).usd + 1e-9, `${where}: cheapest-decent results must be in price order`);
    else assert.ok(a.exactFit >= b.exactFit - 1e-9, `${where}: results must be in order of fit`);
  }
  // Deterministic and independent of the order of the data files.
  const again = matchPhones([...phones].reverse(), r.selection, r.filters, "en", ctx).ranked.map((x) => x.phone.identity.slug);
  const here = matchPhones(phones, r.selection, r.filters, "en", ctx).ranked.map((x) => x.phone.identity.slug);
  assert.deepEqual(again, here, `${where}: order depends on the order of the phone files`);
  // The ask nobody can be scored on says so, and ranks nothing.
  if (r.noEvidence) for (const x of r.ranked) assert.equal(x.fit, 0, `${where}: nothing is scored, so nothing may show a fit`);
  // Ties are flagged, not hidden.
  for (let i = 1; i < r.ranked.length; i++) if (r.ranked[i - 1].fit === r.ranked[i].fit) assert.ok(r.ranked[i].tied && r.ranked[i - 1].tied, `${where}: equal fits must be marked tied`);
}

/**
 * The top results must sit near the top of the area's own ranking among the phones that were allowed.
 * Phones whose area is thin are left out of the yardstick (thin areas never decide anything on the site,
 * and rankScore parks them near the market median, so a phone with almost no evidence could outrank one
 * that is measured). A top result that is itself thin is still placed and checked.
 * The phone the answer names first (`top`) is always checked. With n = 1 it is the only one: a phone held back above it
 * is listed with the reason, not recommended (the hold-back rules have their own test below).
 */
function nearTop(r: Run, area: PriorityId, n = 3, within = 10) {
  const pool = r.ranked.map((x) => x.phone);
  const rs = (p: (typeof pool)[number]) => rankScore(scorePhone(p).groups[area]);
  for (const x of new Set([r.top!, ...(n > 1 ? r.ranked.slice(0, n) : [])])) {
    const order = pool.filter((p) => p === x.phone || !scorePhone(p).groups[area].thin).sort((a, b) => rs(b) - rs(a)).map((p) => p.identity.slug);
    const pos = order.indexOf(x.phone.identity.slug);
    assert.ok(pos < within, `“${r.text}”: ${x.phone.identity.slug} is #${pos + 1} for ${area} among the allowed phones, expected within the top ${within}`);
  }
}

const scenarios: { text: string; locale?: "en" | "ar"; check?: (r: Run) => void }[] = [
  { text: "best camera under 30,000 EGP", check: (r) => (r.ranked.length ? nearTop(r, "photography") : assert.ok(r.filteredOut.length > 0)) },
  { text: "student under $400", check: (r) => assert.equal(r.filters.maxPriceUSD, 400) },
  {
    text: "cheapest decent phone",
    check: (r) => {
      assert.equal(r.filters.cheapest, true);
      assert.ok(r.ranked.length >= 1, "something qualifies");
      const floor = decentFloor(phones) as number;
      // The first result is the cheapest phone that clears the floor: nothing priced lower clears it.
      const first = r.ranked[0].price!.usd;
      for (const p of phones) {
        const price = priceBasis(p);
        if (price && price.usd < first - 1e-9) assert.ok((scorePhone(p).overall ?? -1) < floor, `${p.identity.slug} is cheaper than the answer and decent`);
      }
      // It is not simply the flagship the old weighting returned.
      assert.ok(first < 800, "the cheapest decent phone is not a flagship");
    },
  },
  { text: "under 10,000 EGP", check: (r) => (assert.ok(r.filters.budgetLocal?.amount === 10000), assert.equal(r.noEvidence, false, "an empty result because of a budget is not a lack of evidence")) },
  { text: "gaming under 15,000 EGP", check: (r) => (r.ranked.length ? nearTop(r, "gaming", 1, 12) : assert.ok(r.filteredOut.length > 0)) },
  {
    text: "I need AI features",
    check: (r) => {
      assert.ok(r.notes.some((n) => /on-device AI/.test(n.text)), "the answer says Basis does not measure AI instead of staying silent");
      assert.equal((r.selection as Record<string, unknown>).ai, undefined, "AI is not a priority");
      assert.equal(r.noEvidence, false, "the all-rounder ranking still answers");
    },
  },
  { text: "battery first, cheap", check: (r) => (assert.equal(r.filters.cheap, true), nearTop(r, "battery", 3, 12)) },
  { text: "something like a Pixel", check: (r) => assert.equal(r.filters.brands, undefined) },
  { text: "iPhone only, great video", check: (r) => (assert.ok(r.ranked.every((x) => x.phone.identity.brand === "Apple")), nearTop(r, "video", 3, 6)) },
  { text: "no Samsung or Xiaomi please, best camera", check: (r) => nearTop(r, "photography") },
  { text: "compact phone for my mom" },
  { text: "light phone under 190g, good camera", check: (r) => (assert.equal(r.filters.maxPriceUSD, undefined), assert.equal(r.filters.maxWeightG, 190)) },
  {
    text: "best phone money can buy",
    check: (r) => assert.ok((scorePhone(r.top!.phone).overall ?? 0) >= 6.5, "with no limit the answer is a top phone"),
  },
  { text: "gaming, Android, under $600", check: (r) => (assert.ok(r.ranked.every((x) => x.phone.identity.brand !== "Apple")), r.ranked.length ? nearTop(r, "gaming", 1, 10) : null) },
  { text: "my battery dies by 3pm", check: (r) => nearTop(r, "battery", 3, 8) },
  { text: "I travel a lot and need an eSIM", check: (r) => nearTop(r, "travel", 3, 12) },
  {
    text: "cheapest phone with a great camera",
    check: (r) => {
      assert.equal(r.filters.cheapest, true);
      assert.ok(r.selection.photography === 3 && !r.selection.value);
    },
  },
  { text: "affordable phone for work", check: (r) => assert.equal(r.filters.cheap, true) },
  { text: "best value for money", check: (r) => assert.equal(r.selection.value, 3) },
  { text: "I'm a content creator and vlogger", check: (r) => nearTop(r, "video", 3, 8) },
  { text: "phone for my dad, he can't read small text, under 15000 pounds", check: (r) => assert.ok(r.filters.minDisplayIn! >= 6.7) },
  { text: "best phone under $1000", check: (r) => assert.ok(r.ranked.length > 5) },
  { text: "Samsung with the best battery", check: (r) => (assert.ok(r.ranked.every((x) => x.phone.identity.brand === "Samsung")), nearTop(r, "battery", 1, 6)) },
  { text: "عايز موبايل كاميرا ممتازة وبطارية تحت ٢٠ ألف جنيه", locale: "ar" },
  { text: "ألعاب، أندرويد، تحت 600 دولار", locale: "ar", check: (r) => assert.ok(r.ranked.every((x) => x.phone.identity.brand !== "Apple")) },
  { text: "cheapest decent phone under 60,000 EGP", check: (r) => assert.equal(r.filters.cheapest, true) },
  { text: "cheapest under $500", check: (r) => (assert.equal(r.filters.cheapest, true), assert.ok(r.ranked.every((x) => x.price!.usd <= 500))) },
  { text: "gaming and battery, no budget limit, Xiaomi or OnePlus", check: (r) => assert.ok(r.ranked.every((x) => ["Xiaomi", "OnePlus"].includes(x.phone.identity.brand))) },
  { text: "phone under $200", check: (r) => assert.ok(r.ranked.every((x) => x.price!.usd <= 200)) },
  { text: "cheap phone under 3,000 riyals", check: (r) => assert.equal(r.filters.cheap, true) },
  { text: "I work outdoors on construction sites, it needs to be waterproof and survive dust and rain", check: (r) => (assert.equal(r.filters.waterproof, true), assert.ok(r.filteredOut.some((f) => f.kind === "water"))) },
  { text: "ابي جوال كاميرته قوية وبطاريته تطول، ميزانيتي 2000 ريال", locale: "ar", check: (r) => (assert.equal(r.selection.photography, 3), r.ranked.length ? nearTop(r, "photography", 1, 10) : null) },
];
assert.equal(scenarios.length, 32);

for (const s of scenarios) {
  const r = run(s.text, s.locale ?? "en");
  universal(r);
  s.check?.(r);
}

// Price-less phones are priced from their official store listing (converted with the dated rate) when one is tracked.
// Today none of the eight priceless phones has one, so this is tested with a listing injected for one of them.
{
  const priceless = phones.find((p) => p.pricing.launchPriceUSD === null)!;
  const slug = priceless.identity.slug;
  assert.equal(priceBasis(priceless), null, "today a priceless phone has no price");
  const rate = 50;
  const ctx: MatchContext = {
    prices: [
      ...DEFAULT_CONTEXT.prices,
      { slug, market: "EG", store: "Test store", url: "https://example.com", price: 20_000, currency: "EGP", variant: "256 GB", inStock: true, checked: "2026-11-01" },
      { slug, market: "EG", store: "Test store", url: "https://example.com", price: 9_000, currency: "EGP", variant: "128 GB", inStock: false, checked: "2026-11-01" },
    ],
    perUSD: (c) => (c === "EGP" ? rate : DEFAULT_CONTEXT.perUSD(c)),
  };
  const p = priceBasis(priceless, ctx)!;
  assert.equal(p.source, "official-store");
  assert.equal(p.usd, 20_000 / rate, "converted with the rate in the context, using the in-stock listing only");
  const inBudget = matchPhones(phones, { photography: 2 }, { maxPriceUSD: 500 }, "en", ctx);
  assert.ok(inBudget.ranked.some((x) => x.phone.identity.slug === slug), "a priceless phone with a store price is included under a $500 budget");
  const tooSmall = matchPhones(phones, { photography: 2 }, { maxPriceUSD: 300 }, "en", ctx);
  assert.ok(tooSmall.filteredOut.some((x) => x.phone.identity.slug === slug && /official store/.test(x.reason)), "and left out, with the reason, when it is over");
  universal({ ...inBudget, text: "injected price", selection: { photography: 2 }, filters: { maxPriceUSD: 500 }, notes: [] }, ctx);
  // A budget typed in pounds checks the real store price in pounds.
  const egp = matchPhones(phones, { photography: 2 }, { maxPriceUSD: 400, budgetLocal: { amount: 25_000, currency: "EGP" } }, "en", ctx);
  assert.ok(egp.ranked.some((x) => x.phone.identity.slug === slug) || egp.filteredOut.some((x) => x.phone.identity.slug === slug));
  // An out-of-stock listing is not a price.
  const oos: MatchContext = { ...ctx, prices: [{ ...ctx.prices[ctx.prices.length - 1] }] };
  assert.equal(priceBasis(priceless, oos), null);
}

// Asking only for something nobody has evidence for: no phone is ranked above another, and the flag is set.
{
  const bare = phones.map((p) => ({ ...p, factors: {} }));
  const r = matchPhones(bare, { video: 3 });
  assert.equal(r.noEvidence, true);
  assert.ok(r.ranked.every((x) => x.fit === 0));
  assert.equal(matchPhones(phones, { video: 3, battery: 2 }).noEvidence, false, "one measurable priority is enough to rank");
}

// The answer says what a budget in pounds or riyals was checked against, and never contradicts the fit.
{
  const egp = run("good camera under 25,000 EGP");
  const text = answerText(egp, egp.selection, egp.filters, {}, "en")!;
  // The phone the answer names (`top`), which is not ranked[0] when a provisional phone is held back.
  const best = egp.top!;
  if (best.budget?.against === "launch") assert.ok(text.notes.some((n) => n.kind === "budget" && /US launch price/.test(n.text) && /EGP/.test(n.text)), "the converted launch price is named");
  if (egp.filteredOut.some((f) => f.kind === "no-price")) assert.ok(text.notes.some((n) => n.kind === "unpriced"), "phones with no price are named in the answer");
  for (const f of egp.filteredOut.filter((f) => f.kind === "over-budget" && f.reason.startsWith("US launch price"))) assert.match(f.reason, /EGP/, "an EGP budget is answered in EGP");
  for (const r of egp.ranked) assert.ok(r.budget, `${r.phone.identity.slug}: a ranked phone under a budget says what it was checked against`);
  const ar = run("كاميرا كويسة تحت 25 ألف جنيه", "ar");
  for (const f of ar.filteredOut.filter((f) => f.kind === "over-budget")) assert.doesNotMatch(f.reason, /EGP/, "Arabic reasons use جنيه");
  // A local store price decides: injected listing for the best match.
  const slug = best.phone.identity.slug;
  const ctx: MatchContext = { ...DEFAULT_CONTEXT, prices: [...DEFAULT_CONTEXT.prices, { slug, market: "EG", store: "Test store", url: "https://example.com", price: 20_000, currency: "EGP", variant: "128 GB", inStock: true, checked: "2026-11-01" }] };
  const withStore = run("good camera under 25,000 EGP", "en", ctx);
  const hit = withStore.ranked.find((r) => r.phone.identity.slug === slug)!;
  assert.equal(hit.budget?.against, "local-store");
  const t2 = answerText({ ...withStore, top: hit, heldBack: [], ranked: [hit, ...withStore.ranked.filter((r) => r !== hit)] }, withStore.selection, withStore.filters, {}, "en")!;
  assert.ok(t2.notes.some((n) => n.kind === "budget" && /Test store/.test(n.text) && /20,000 EGP/.test(n.text)));
  // Provisional and thin reasons say how they are counted.
  for (const p of phones)
    for (const r of reasonsFor(p, { photography: 3, video: 3, battery: 2 })) {
      assert.doesNotMatch(r.detail, /isn't counted/, `${p.identity.slug} ${r.id}: a provisional area is counted, pulled towards the typical phone`);
      if (r.thin && !r.scoreText.startsWith("provisional")) assert.match(r.scoreText, /based on \d of \d factors/);
    }
}

// Review round 1: an official launch price from another country, converted, is never called a "US launch price",
// and the budget split counts each kind of price on its own.
{
  for (const p of phones) {
    const b = budgetCheck(p, { maxPriceUSD: 5000, budgetLocal: { amount: 1_000_000, currency: "SAR" } });
    if (p.pricing.converted && b && b.against !== "local-store") assert.equal(b.against, "converted-launch", `${p.identity.slug}: a converted launch price has its own kind`);
    if (!p.pricing.converted && b?.against === "converted-launch") assert.fail(`${p.identity.slug}: only pricing.converted is a converted launch`);
  }
  for (const [text, locale] of [["ابي جوال كاميرته قوية وبطاريته تطول، ميزانيتي 2000 ريال", "ar"], ["camera under 20000 EGP", "en"], ["camera under 20000 EGP", "ar"], ["camera under $400", "en"]] as const) {
    const r = run(text, locale);
    const t = answerText(r, r.selection, r.filters, {}, locale)!;
    const best = r.top!;
    if (best.budget?.against === "converted-launch") {
      const line = t.notes.find((n) => n.kind === "budget");
      if (r.filters.budgetLocal) {
        assert.ok(line, `${text}: the converted price is explained`);
        assert.doesNotMatch(line!.text, /US launch price|الإطلاق الأمريكي/, `${text}: a converted launch price is not a US launch price`);
        assert.ok(line!.text.includes(best.phone.pricing.converted!.currency), `${text}: the original currency is named`);
      }
    }
    for (const f of r.filteredOut.filter((f) => f.kind === "over-budget" && f.phone.pricing.converted))
      assert.doesNotMatch(f.reason, /US launch price|launched at|الإطلاق الأمريكي|طُرح بسعر/, `${text}: ${f.phone.identity.slug} reason calls a converted price a US launch price`);
    const mix = t.notes.find((n) => n.kind === "budget-mix");
    if (mix) {
      const counted = [...mix.text.matchAll(/(?:^|[:;؛،]\s*)(\d+) /g)].map((m) => Number(m[1])).reduce((a, b) => a + b, 0);
      assert.equal(counted, r.ranked.length, `${text}: every ranked phone is counted under exactly one kind of price`);
    }
  }
  const gulf = run("ابي جوال كاميرته قوية وبطاريته تطول، ميزانيتي 2000 ريال", "ar");
  const redmi = gulf.ranked.find((r) => r.phone.identity.slug === "redmi-note-17-pro-max");
  assert.ok(redmi, "the reviewer's case is within a 2,000 SAR budget");
  assert.equal(redmi!.budget?.against, "converted-launch", "the reviewer's case: RM1,999 converted, not a US launch price");
}

// Round 3 (Adam: "never #1"): the best match is never decided by a provisional score. The list keeps its fit order;
// the phones above the best match are exactly the ones leaning on a provisional area, and the answer says so.
{
  const texts = [...scenarios.map((x) => [x.text, x.locale ?? "en"] as const), ["great camera and a long-lasting battery under 2000 riyals", "en"] as const, ["backup phone, cheap", "en"] as const];
  let held = 0;
  for (const [text, locale] of texts) {
    const r = run(text, locale);
    if (!r.top) continue;
    const i = r.ranked.indexOf(r.top);
    assert.deepEqual(r.heldBack, r.ranked.slice(0, i), `${text}: heldBack is what ranks above the best match`);
    for (const h of r.heldBack) assert.ok(h.leansOnProvisional || h.weakIn.length > 0, `${text}: only a provisional phone, or one weak in a most important area, is held back`);
    if (r.ranked.some((x) => !x.leansOnProvisional) && !r.filters.cheapest) assert.equal(r.top.leansOnProvisional, false, `${text}: #1 rests on a provisional score`);
    const t = answerText(r, r.selection, r.filters, {}, locale)!;
    if (r.heldBack.length) {
      held++;
      assert.ok(t.notes.some((n) => n.kind === "held-back"), `${text}: the answer says why the higher fit is not first`);
    }
  }
  const sar = run("great camera and a long-lasting battery under 2000 riyals");
  assert.notEqual(sar.top!.phone.identity.slug, "nothing-phone-4a-pro", "the reviewer\x27s case: a provisional camera score never wins");
  assert.ok(sar.heldBack.some((h) => h.phone.identity.slug === "nothing-phone-4a-pro"), "and it is still listed, labelled");
  assert.ok(held >= 1, "the rule is exercised on the real catalogue");
}

// Adam, 31 December 2026: the first phone must also be good at what matters most. In every area given the highest weight it
// reaches 60% of the best counted score among the allowed phones. Worked out here from rankScore, not from weakIn.
{
  const areas = ["photography", "video", "gaming", "battery", "productivity", "travel"] as const;
  const budgets = [300, 400, 533, 700, 900, 1200, undefined];
  let moved = 0;
  let none = 0;
  const check = (r: ReturnType<typeof matchPhones>, selection: Partial<Record<PriorityId, number>>, where: string) => {
    if (!r.top) return;
    const most = Math.max(...Object.values(selection));
    const ids = (Object.keys(selection) as PriorityId[]).filter((id) => selection[id] === most && !r.unscored.includes(id));
    const counted = (x: MatchResult, id: PriorityId) => rankScore(scorePhone(x.phone).groups[id]);
    const strong = (x: MatchResult) => ids.every((id) => counted(x, id) >= 0.6 * Math.max(...r.ranked.map((y) => counted(y, id))));
    for (const x of r.ranked) assert.equal(x.weakIn.length === 0, strong(x), `${where}: ${x.phone.identity.slug} weak or not`);
    // The list itself keeps its fit order.
    for (let i = 1; i < r.ranked.length; i++) assert.ok(r.ranked[i - 1].exactFit >= r.ranked[i].exactFit, `${where}: the list left its fit order`);
    const first = r.ranked.find((x) => !x.leansOnProvisional && strong(x));
    if (!first) return void none++;
    assert.equal(r.top, first, `${where}: the answer is the best fit that is solid and strong where it matters`);
    if (r.heldBack.some((h) => !h.leansOnProvisional)) moved++;
  };
  for (let i = 0; i < areas.length; i++)
    for (let j = i + 1; j < areas.length; j++)
      for (const maxPriceUSD of budgets) {
        const selection = { [areas[i]]: 3, [areas[j]]: 3 };
        check(matchPhones(phones, selection, { maxPriceUSD }), selection, `${areas[i]} + ${areas[j]} under ${maxPriceUSD ?? "any"}`);
      }
  assert.ok(moved > 0, "the rule is exercised on the real catalogue");
  const ask = run("ابي جوال كاميرته قوية وبطاريته تطول، ميزانيتي 2000 ريال", "ar");
  const redmi = ask.ranked.find((x) => x.phone.identity.slug === "redmi-note-17-pro-max")!;
  assert.deepEqual(redmi.weakIn.map((l) => l.id), ["photography"], "the case that led to the rule: a great battery does not hide a poor camera");
  assert.notEqual(ask.top, redmi);
  assert.ok(ask.heldBack.includes(redmi), "and it is still listed");
  // A lower-weight area never holds a phone back, and "cheapest" goes by price.
  const low = matchPhones(phones, { battery: 3, photography: 1 }, { maxPriceUSD: 533 });
  assert.ok(low.ranked.every((x) => x.weakIn.every((l) => l.id === "battery")), "only the most important areas count");
  const cheap = matchPhones(phones, { photography: 3 }, { cheapest: true });
  assert.equal(cheap.top, cheap.ranked[0], "cheapest goes by price");
  console.log(`✓ first match is strong in what matters most: ${moved} of ${(areas.length * (areas.length - 1) * budgets.length) / 2} pairs name another phone; ${none} have no phone strong in both`);
}

// Round 3 (Adam: add it): the answer shows the phone page's "Among phones at its price" line, from classStanding, as a
// labelled second line; the headline fit is unchanged and stays on the whole-market scale.
{
  const r = run("best phone under 15,000 EGP");
  const t = answerText(r, r.selection, r.filters, {}, "en", phones)!;
  const st = classStanding(r.top!.phone, phones);
  if (st) assert.equal(t.atItsPrice, `Among phones at its price: ${st.score.toFixed(1)}/10, rank ${st.rank} of ${st.of}`);
  assert.equal(answerText(r, r.selection, r.filters, {}, "en")!.atItsPrice, null, "no catalogue, no class line");
  const ar = answerText(r, r.selection, r.filters, {}, "ar", phones)!;
  if (st) assert.ok(ar.atItsPrice && !/Among phones/.test(ar.atItsPrice), "Arabic has its own wording");
  const shown = run("great camera, battery");
  assert.equal(answerText(shown, shown.selection, shown.filters, {}, "en", phones)!.label, answerText(shown, shown.selection, shown.filters, {}, "en")!.label, "the class line changes nothing else");
}

const ceiling = cheapCeilingUSD(phones) as number;
console.log(`✓ ${scenarios.length} scenarios: budgets, brands, size, weight, order and ties hold for every answer; cheap = up to about $${Math.round(ceiling)}, decent = overall ${(decentFloor(phones) as number).toFixed(1)} or more`);
