// Tests for the plain-language "describe what you need" parser.
import assert from "node:assert/strict";
import { rateFor } from "../lib/prices.ts";
import { EXAMPLES, EXAMPLES_AR, parseBudget, understand } from "../lib/understand.ts";

// Budgets are converted with the dated rate in data/fx.ts (which `npm run prices` refreshes), never a number written here.
const perUSD = (c: "EGP" | "SAR" | "AED") => rateFor(c)!.perUSD;
const usd = (amount: number, c: "EGP" | "SAR" | "AED") => Math.round(amount / perUSD(c));

type Case = [string, Record<string, number> | null, Record<string, unknown>?, ("use" | "budget")[]?];
const cases: Case[] = [
  ["I take a lot of photos of my kids and need the battery to last all day", { photography: 3, battery: 3 }],
  ["Mostly gaming, budget under $900, Android", { gaming: 3 }, { maxPriceUSD: 900, excludeBrands: ["apple"] }, []],
  // a budget or brand alone means "best all-rounder within that", never "cheapest"
  ["best phone under $600", { photography: 2, video: 2, gaming: 2, battery: 2, productivity: 2 }, { maxPriceUSD: 600 }, ["use"]],
  ["best iPhone", { photography: 2, video: 2, gaming: 2, battery: 2, productivity: 2 }, { brands: ["apple"] }],
  ["Pixel or iPhone for photos", { photography: 2 }, { brands: ["apple", "google"] }],
  ["I have an Apple Watch and need a good camera", { photography: 3 }, { brands: undefined }],
  ["best camera in low light but I don't care about games", { photography: 3 }],
  ["I film YouTube videos and sometimes play games, no iPhone", { video: 2, gaming: 1 }, { excludeBrands: ["apple"] }],
  ["iPhone only, great video", { video: 3 }, { brands: ["apple"] }],
  ["a Redmi or realme with a big battery", null, { brands: ["xiaomi", "realme"] }],
  ["no Infinix or Tecno please", null, { excludeBrands: ["infinix", "tecno"] }],
  ["no Samsung or Xiaomi please", null, { brands: undefined, excludeBrands: ["samsung", "xiaomi"] }],
  ["no games, but a Samsung", null, { brands: ["samsung"] }],
  // problems, not keywords
  ["My battery dies by 3pm", { battery: 3 }, {}, ["budget"]],
  ["my current phone is laggy and the storage is always full", { productivity: 3 }],
  ["I play PUBG every day and my phone overheats when gaming", { gaming: 3 }],
  // who it's for
  ["Compact phone for my mom", { battery: 2, productivity: 1, value: 1 }, { maxDisplayIn: 6.4 }],
  ["phone for my dad, he can't read small text, under 15000 pounds", { battery: 2, productivity: 1, value: 1 }, { minDisplayIn: 6.7, maxPriceUSD: usd(15000, "EGP") }],
  ["student, budget 8k EGP", { productivity: 2, battery: 2, value: 2 }, { maxPriceUSD: usd(8000, "EGP") }],
  // currencies and Arabic
  ["Best camera under 30,000 EGP", { photography: 3 }, { maxPriceUSD: usd(30000, "EGP") }],
  ["under 2000 riyals for photos", { photography: 2 }, { maxPriceUSD: usd(2000, "SAR") }],
  ["عايز موبايل كاميرا ممتازة وبطارية تحت ٢٠ ألف جنيه", { photography: 3, battery: 3 }, { maxPriceUSD: usd(20000, "EGP") }],
  // intent
  ["Switching from iPhone, I film a lot of TikToks", { video: 3 }, { excludeBrands: ["apple"] }],
  ["best phone money can buy", { photography: 2, video: 2, gaming: 2, battery: 2, productivity: 2 }, {}, ["use"]],
  ["something light and small, I don't care about games", { photography: 2, video: 2, battery: 2, productivity: 2 }, { maxDisplayIn: 6.4, maxWeightG: 195 }, ["use", "budget"]],
];
for (const [text, sel, filters, ask] of cases) {
  const u = understand(text);
  if (sel) assert.deepEqual(u.selection, sel, `selection for: ${text}`);
  if (filters) for (const [k, v] of Object.entries(filters)) assert.deepEqual((u.filters as Record<string, unknown>)[k], v, `${k} for: ${text}`);
  if (ask) assert.deepEqual(u.ask, ask, `follow-up for: ${text}`);
  assert.ok(u.notes.length > 0, `explains itself for: ${text}`);
}
// Spec figures with units are never prices (audit 2026-11): "under 190g" once became a $190 budget and hid every phone.
for (const s of ["light phone under 190g", "under 200 grams", "around 120hz screen", "up to 108MP camera", "max 100W charging", "under 250 g", "at least 5000mAh", "about 6.7 inch screen"])
  assert.equal(parseBudget(s), null, `no budget from a spec figure: ${s}`);
assert.equal(parseBudget("under 300 dollars")?.usd, 300);
assert.equal(parseBudget("budget 25000 in Egypt")?.currency, "EGP", "'in' after a price is not a unit");
{
  const w = understand("light phone under 190g, good camera");
  assert.equal(w.filters.maxPriceUSD, undefined, "grams are not dollars");
  assert.equal(w.filters.maxWeightG, 190, "the stated weight is the limit");
  assert.equal(understand("lightweight, under $500").filters.maxWeightG, 195, "'light' alone keeps the default limit");
  assert.equal(understand("lightweight, under $500").filters.maxPriceUSD, 500);
  const like = understand("iPhone-like experience but Android");
  assert.equal(like.filters.brands, undefined, "'iPhone-like' is not 'only iPhones'");
  assert.deepEqual(like.filters.excludeBrands, ["apple"], "an explicit Android ask leaves iPhones out");
  assert.equal(understand("similar to an iPhone but Android").filters.brands, undefined);
  assert.deepEqual(understand("I want an iPhone").filters.brands, ["apple"], "a plain brand ask still filters");
}
assert.equal(parseBudget("I have a Pro Max"), null, "no budget invented from model names");
// Cheap is price, not a priority weight (audit 2026-11): "cheapest" orders by price above a quality floor, "cheap" keeps the cheapest third.
{
  const c = understand("cheapest decent phone");
  assert.equal(c.filters.cheapest, true);
  assert.equal(c.selection.value, undefined, "price is an ordering, not one weight among five");
  assert.deepEqual(c.selection, { photography: 2, video: 2, gaming: 2, battery: 2, productivity: 2 }, "no use named: the all-rounder");
  assert.ok(!c.empty && !c.ask.includes("budget"));
  const k = understand("battery first, cheap");
  assert.equal(k.filters.cheap, true);
  assert.equal(k.selection.battery, 2);
  assert.equal(k.selection.value, undefined, "cheap does not become a Value weight");
  assert.equal(understand("my budget is 8000 EGP").filters.cheap, undefined, "a plain 'budget' with a number is a budget, not a wish for cheap");
  assert.equal(understand("budget phone with a good camera").filters.cheap, true);
  assert.equal(understand("I don't want a cheap phone, great camera").filters.cheap, undefined, "a negated 'cheap' is not cheap");
  assert.equal(understand("best value for money").selection.value, 3, "value (relative to the price) is still a priority");
  assert.equal(understand("cheapest phone under $500").filters.maxPriceUSD, 500);
  assert.equal(understand("الأرخص").filters.cheapest, true, "Arabic 'cheapest'");
}
// A look-alike wish is not a brand filter; a plain ask still is.
{
  assert.equal(understand("something like a Pixel").filters.brands, undefined);
  assert.ok(understand("something like a Pixel, good camera").notes.some((n) => /look-alike/.test(n.text)), "the note says what happened");
  assert.equal(understand("anything like an iPhone but Android").filters.brands, undefined);
  assert.deepEqual(understand("anything like an iPhone but Android").filters.excludeBrands, ["apple"]);
  assert.deepEqual(understand("I'd like a Pixel").filters.brands, ["google"], "'I'd like a Pixel' is a real brand ask");
  assert.deepEqual(understand("I would like an iPhone").filters.brands, ["apple"]);
  assert.deepEqual(understand("a Pixel please").filters.brands, ["google"]);
}
assert.equal(understand("").empty, true);
assert.equal(understand("hello there").empty, true);
assert.equal(understand("x".repeat(5000)).empty, true, "long junk input is safe");
assert.equal(understand("I have a Pro Max").filters.minDisplayIn, undefined, "'Pro Max' is not a big-screen request");
for (const ex of EXAMPLES) assert.equal(understand(ex).empty, false, `example must be understood: ${ex}`);

// Arabic (Egyptian and standard), on the Arabic site.
const arCases: Case[] = [
  ["البطارية بتخلص قبل العصر", { battery: 3 }, {}, ["budget"]],
  ["أحسن كاميرا تحت 30 ألف جنيه", { photography: 3 }, { maxPriceUSD: usd(30000, "EGP"), budgetLocal: { amount: 30000, currency: "EGP" } }],
  ["موبايل صغير لأمي", { battery: 2, productivity: 1, value: 1 }, { maxDisplayIn: 6.4 }],
  ["ألعاب، أندرويد، تحت 600 دولار", { gaming: 2 }, { maxPriceUSD: 600, excludeBrands: ["apple"] }],
  ["جاي من آيفون وبصور تيك توك كتير", { video: 3 }, { excludeBrands: ["apple"], brands: undefined }],
  ["مش عايز سامسونج، بلعب ببجي كل يوم", { gaming: 3 }, { excludeBrands: ["samsung"], brands: undefined }],
  ["عايز آيفون للتصوير", { photography: 2 }, { brands: ["apple"] }],
  ["تصوير بس مش مهم الألعاب، في حدود 2000 ريال", { photography: 2 }, { maxPriceUSD: usd(2000, "SAR"), budgetLocal: { amount: 2000, currency: "SAR" } }],
  ["أحسن موبايل مهما كان السعر", { photography: 2, video: 2, gaming: 2, battery: 2, productivity: 2 }, {}, ["use"]],
  ["طالب، ميزانيتي 8 آلاف جنيه", { productivity: 2, battery: 2, value: 2 }, { maxPriceUSD: usd(8000, "EGP") }],
];
for (const [text, sel, filters, ask] of arCases) {
  const u = understand(text, "ar");
  if (sel) assert.deepEqual(u.selection, sel, `selection for: ${text}`);
  if (filters) for (const [k, v] of Object.entries(filters)) assert.deepEqual((u.filters as Record<string, unknown>)[k], v, `${k} for: ${text}`);
  if (ask) assert.deepEqual(u.ask, ask, `follow-up for: ${text}`);
  assert.ok(u.notes.length > 0, `explains itself for: ${text}`);
}
for (const ex of EXAMPLES_AR) assert.equal(understand(ex, "ar").empty, false, `Arabic example must be understood: ${ex}`);

// Gaps found by the synthetic customers (scripts/personas.ts, November 2026).
{
  // Gulf possessives and MSA tanween: the same words.
  const gulf = understand("ابي جوال كاميرته قوية وبطاريته تطول، ميزانيتي 2000 ريال", "ar");
  assert.equal(gulf.selection.photography, 3, "كاميرته = its camera");
  assert.equal(gulf.selection.battery, 3, "بطاريته = its battery");
  assert.equal(understand("أسافر كثيرًا وأحتاج شريحتين", "ar").selection.travel, 3, "كثيرًا with tanween is كثيرا (a lot)");
  assert.equal(understand("العب ببجي وايد", "ar").selection.gaming, 3, "Gulf وايد = a lot");
  assert.equal(understand("موبايل لجدتي", "ar").selection.photography, undefined, "جدا (very) never matches جدتي (my grandmother)");
  assert.deepEqual(understand("موبايل لماما", "ar").selection, { battery: 2, productivity: 1, value: 1 }, "Egyptian 'for mum'");
  // A bare "price" beside a typed budget is the budget, not a Value wish; "good price" still is.
  assert.equal(understand("أريد هاتفًا بكاميرا ممتازة بسعر أقل من 2000 ريال", "ar").selection.value, undefined);
  assert.equal(understand("camera at a price under $500").selection.value, undefined);
  assert.equal(understand("good price and a good camera").selection.value, 2);
  // Lag and heat are gaming complaints when a game is named.
  assert.equal(understand("I play PUBG, it must not lag or overheat").selection.gaming, 3);
  assert.equal(understand("بلعب ببجي ومحتاج موبايل ميهنجش", "ar").selection.gaming, 3);
  assert.deepEqual(understand("I play PUBG every day, I need a phone that doesn't lag").selection, { gaming: 3 }, "lag in another clause of a gaming request is not office work");
  assert.equal(understand("ابغى جوال للألعاب ما يعلق ولا يسخن", "ar").selection.gaming, 3);
  // "I work outdoors" is a job, not office productivity; water and dust are a hard IP67+ limit.
  const outdoor = understand("I work outdoors on construction sites, it needs to be waterproof and survive dust and rain");
  assert.equal(outdoor.selection.productivity, 2, "no office-work weight from 'work outdoors' (the all-rounder sets 2 like every area)");
  assert.ok(outdoor.notes.some((n) => /No single use named/.test(n.text)), "no use named: the all-rounder, within the water limit");
  assert.equal(outdoor.filters.waterproof, true);
  assert.equal(understand("بشتغل في الموقع وعايزه ضد المية والتراب", "ar").filters.waterproof, true);
  assert.equal(understand("good camera for work").selection.productivity !== undefined, true, "'for work' still is work");
  // "flagship" means no limit only without a budget.
  const fl = understand("flagship camera under $300");
  assert.equal(fl.filters.maxPriceUSD, 300);
  assert.ok(!fl.notes.some((n) => /Price is no object/.test(n.text)), "no contradictory 'price is no object' beside a $300 budget");
  assert.ok(understand("flagship camera").notes.some((n) => /Price is no object/.test(n.text)));
  // Spec figures point to their area instead of "tell me more".
  const spec = understand("120Hz and 5000mAh");
  assert.equal(spec.empty, false);
  assert.equal(spec.selection.battery, 2);
  assert.equal(spec.selection.gaming, 1);
  assert.equal(understand("at least 8GB RAM").selection.productivity, 2);
  assert.equal(understand("5000mah").filters.maxPriceUSD, undefined, "a capacity is not a budget");
  // One size note, never two that disagree.
  const gran = understand("A simple phone for my grandmother with a big screen and big text");
  assert.equal(gran.filters.minDisplayIn, 6.7);
  assert.equal(gran.notes.filter((n) => n.tag === "bigger").length, 1);
  // Review round 1: negation and everyday words never set the hard IP67 limit; heat and lag need a game that is really asked about.
  for (const [s, loc] of [["I don't need waterproof, just a great camera", "en"], ["waterproof doesn't matter", "en"], ["مش محتاج ضد المية", "ar"]] as const)
    assert.equal(understand(s, loc).filters.waterproof, undefined, `negated: ${s}`);
  for (const [s, loc] of [["photos of my kids at the pool", "en"], ["beach holidays", "en"], ["rain", "en"], ["dust", "en"], ["swimming", "en"], ["التراب", "ar"], ["الغبار", "ar"], ["المطر", "ar"], ["على البحر", "ar"]] as const)
    assert.equal(understand(s, loc).filters.waterproof, undefined, `an everyday word is not a hard filter: ${s}`);
  assert.ok(understand("photos of my kids at the pool").notes.some((n) => n.kind === "info" && /IP67/.test(n.text)), "a place gets a hint instead");
  for (const s of ["waterproof", "water-resistant", "IP68 please", "rugged phone"]) assert.equal(understand(s).filters.waterproof, true, `explicit: ${s}`);
  assert.equal(understand("ضد الغبار", "ar").filters.waterproof, true);
  assert.equal(understand("my old phone overheats when charging, need good battery").selection.gaming, undefined);
  assert.equal(understand("my phone heats up in the sun").selection.gaming, undefined);
  assert.equal(understand("البطارية بتسخن", "ar").selection.gaming, undefined);
  assert.equal(understand("mostly reading, no games, and it must not lag").selection.gaming, undefined, "a negated game does not make lag a gaming complaint");
  assert.equal(understand("I sometimes play games, it must not lag").selection.gaming, 1, "a played-down game stays Nice to have");
  assert.equal(understand("I play PUBG every day and my phone overheats").selection.gaming, 3, "heat with a real game still counts");
  // Negations after the word count like negations before it, for priorities and the IP67 limit alike.
  for (const s of ["camera isn't important to me", "a great camera is not needed", "not bothered about the camera"])
    assert.equal(understand(s).selection.photography, undefined, `trailing negation: ${s}`);
  for (const s of ["water resistance isn't important to me", "not bothered about water resistance", "waterproof is not needed"])
    assert.equal(understand(s).filters.waterproof, undefined, `trailing negation: ${s}`);
  assert.equal(understand("الكاميرا مش ضرورية", "ar").selection.photography, undefined);
  assert.equal(understand("battery matters most, camera isn't important").selection.battery, 3, "the other clause still counts");
  assert.equal(understand("occasional games, but the main thing is it shouldn't lag").selection.gaming, 1, "occasional games stay Nice to have");
  // Review round 3. (1) A hedge is a low priority, not a refusal: weight 1 (chosen over "left off").
  assert.deepEqual(understand("the camera is not that important").selection, { photography: 1 });
  assert.equal(understand("the camera is not very important, battery is").selection.photography, 1);
  // (2) A soft wish keeps water as a note, never the hard IP67 filter.
  for (const s of ["waterproof would be nice but not essential", "waterproof is nice to have", "IP68 if possible"]) {
    const u = understand(s);
    assert.equal(u.filters.waterproof, undefined, `a wish is not a filter: ${s}`);
    assert.ok(u.notes.some((n) => n.kind === "info" && /IP67/.test(n.text)), `the wish is noted: ${s}`);
  }
  assert.equal(understand("it must be waterproof").filters.waterproof, true, "a must still is");
  // (3) "now and then" is one weak phrase, not two clauses: a played-down game, so lag is not a gaming complaint.
  const nt = understand("I play games now and then but it shouldn't lag");
  assert.equal(nt.selection.gaming, 1);
  assert.notEqual(nt.selection.gaming, 3);
  assert.equal(understand("I play games now and again").selection.gaming, 1);
  // (4) Arabic trailing negation with مهم/مهمة; "المهم" (the important thing) is not a negation.
  assert.equal(understand("مقاومة الماء ليست مهمة", "ar").filters.waterproof, undefined);
  const ar = understand("الألعاب مش مهمة، المهم الكاميرا", "ar");
  assert.equal(ar.selection.gaming, undefined, "مش مهمة negates the games");
  assert.equal(ar.selection.photography, 3, "المهم strengthens the camera");
  assert.equal(understand("الفيديو ليس مهما", "ar").selection.video, undefined);
  assert.equal(understand("المهم البطارية", "ar").selection.battery, 3);
  // (5) "don't mind about X" is not a priority; "don't mind paying more" still leaves the rest alone.
  assert.equal(understand("I don't mind about the battery").selection.battery, undefined);
  assert.equal(understand("I don't mind paying more for a great camera").selection.photography, 3);
  // A dirham budget says it is compared with US launch prices only.
  assert.ok(understand("under 2000 AED").notes.some((n) => /tracks no store prices/.test(n.text)));
}
console.log(`✓ plain-language parser: ${cases.length} sentences + ${EXAMPLES.length} examples, ${arCases.length} Arabic sentences + ${EXAMPLES_AR.length} Arabic examples`);
