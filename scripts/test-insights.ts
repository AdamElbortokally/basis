// Tests for the spec translator and the derived reads (support, same for less, upgrade, evidence ledger).
import assert from "node:assert/strict";
import { phones } from "../data/phones/index.ts";
import { counted, factorChanges, giveUps, MARGIN, MIN_SAVING, sameForLess, supportOf, unlocks, upgrade } from "../lib/insights.ts";
import { scorePhone } from "../lib/scoring.ts";
import { findChips, translate } from "../lib/translate.ts";
import { CATEGORY_IDS } from "../lib/types.ts";
import { PRICES } from "../data/prices.ts";
import { DROP_MAX_GAP_DAYS, DROP_SHOW_DAYS, priceDrop, priceVerdict, VERDICT_DAYS } from "../lib/prices.ts";

// 1. Translator reads only what is there.
const get = (text: string) => Object.fromEntries(translate(text).map((f) => [f.key, f.measure]));
const t = get(
  '6.78" AMOLED, 1–120Hz. 200MP main 1/1.3-inch, 1/1.56" telephoto with 3x optical zoom, 50MP ultra-wide. 4K 120fps, 10-bit Log. 12GB + 512GB. 7,000mAh, 80W wired, 50W wireless. Nano-SIM + eSIM. 5 years of OS updates.',
);
assert.equal(t["main-sensor-size"], 0.769, "largest sensor is the main one");
assert.equal(t["telephoto-optical-zoom"], 3);
assert.equal(t["ultrawide-resolution"], 50);
assert.equal(t["max-4k-framerate"], 120);
assert.equal(t["pro-video-formats"], "log");
assert.equal(t["display-refresh-rate"], 120);
assert.equal(t["display-size"], 6.78);
assert.equal(t.ram, 12);
assert.equal(t["base-storage"], 512);
assert.equal(t["battery-capacity"], 7000);
assert.equal(t["wired-charging"], 80, "wireless wattage is not read as wired");
assert.equal(t["wireless-charging"], 50);
assert.equal(t["esim-support"], "physical-and-esim");
assert.equal(t["software-support-years"], 5);
assert.deepEqual(translate("hello there, nice phone"), [], "nothing invented from plain text");
assert.deepEqual(translate(""), []);
assert.equal(get("200MP 3x telephoto, 50MP ultra-wide")["ultrawide-resolution"], 50, "a telephoto MP is not read as the ultra-wide");
assert.equal(get("rated 4,755mAh, typical 4,900mAh")["battery-capacity"], 4900, "typical capacity is used");
assert.equal(get("100x Space Zoom, 10x optical quality zoom, 5x optical zoom")["telephoto-optical-zoom"], 5, "optical-quality crops are not optical zoom");
assert.equal(get("10x optical zoom periscope")["telephoto-optical-zoom"], 10);
assert.equal(get("1-inch type main sensor")["main-sensor-size"], 1);
assert.deepEqual(findChips("Snapdragon® 8 Elite Gen 5 for Galaxy"), ["snapdragon 8 elite gen 5"]);
assert.deepEqual(findChips("MediaTek Dimensity 9500 (3nm)"), ["dimensity 9500"]);
assert.ok(translate("x".repeat(20000)).length === 0, "long junk is safe");
{
  // Arabic spec sheets read the same way, and units can't match inside words ("وات" in "سنوات").
  const ar = get("شاشة 6.7 بوصة 120 هرتز، بطارية ٥٠٠٠ مللي أمبير، شحن سلكي 45 واط، شحن لاسلكي 15 واط، 12 جيجابايت رام، 256 جيجابايت تخزين، 7 سنوات من التحديثات، عدسة تقريب 5x");
  assert.deepEqual(ar, {
    "display-size": 6.7,
    "display-refresh-rate": 120,
    "battery-capacity": 5000,
    "wired-charging": 45,
    "wireless-charging": 15,
    ram: 12,
    "base-storage": 256,
    "software-support-years": 7,
    "telephoto-optical-zoom": 5,
  });
}
console.log("✓ spec translator: reads listed figures, invents none");

// 2. Support: only from a counted written promise.
for (const p of phones) {
  const s = supportOf(p);
  const years = counted(p, "software-support-years");
  if (years === null) assert.equal(s, null, `${p.identity.slug}: no support without a counted promise`);
  else assert.equal(s!.untilYear, Number(p.identity.released.slice(0, 4)) + (years as number));
}

// 3. Same for less: always cheaper, never more than the margin below, and never on provisional or thin scores.
for (const p of phones)
  for (const x of sameForLess(p, phones)) {
    assert.ok(x.saving >= MIN_SAVING, `${p.identity.slug}: match must be meaningfully cheaper`);
    assert.ok(Math.round((x.ownScore - x.score) * 10) < Math.round(MARGIN * 10), `${p.identity.slug} ${x.area}: match must score within the margin`);
    assert.equal(scorePhone(x.phone).groups[x.area].solid, x.score, "never on provisional or thin scores");
    assert.notEqual(scorePhone(p).groups[x.area].solid, null, "the phone's own area must be solid too");
    // What you'd give up: only losses, only counted factors, at most three, and the same in both languages.
    const en = giveUps(p, x.phone), ar = giveUps(p, x.phone, "ar");
    assert.ok(en.length <= 3 && en.every((c) => c.tone === "loss" && c.key !== "price" && counted(p, c.key as never) !== null && counted(x.phone, c.key as never) !== null));
    assert.deepEqual(en.map((c) => c.key), ar.map((c) => c.key));
  }

// 4. Upgrade: symmetric and evidence-only.
const [a, b] = [phones[0], phones[1]];
const ab = upgrade(a, b);
const ba = upgrade(b, a);
for (const id of CATEGORY_IDS) {
  const x = ab.areas.find((r) => r.id === id)!;
  const y = ba.areas.find((r) => r.id === id)!;
  const flip = { gain: "loss", loss: "gain", same: "same", unknown: "unknown" } as const;
  assert.equal(y.tone, flip[x.tone], `upgrade ${id} must be symmetric`);
}
assert.equal(factorChanges(a, b).length, factorChanges(b, a).length, "factor changes are symmetric");
assert.equal(upgrade(a, a).gains.length + upgrade(a, a).losses.length, 0, "a phone vs itself changes nothing");
console.log("✓ upgrade check, support and same-for-less use counted evidence only");

// 5. Evidence ledger: unlocking never claims a phone that already has an overall score.
for (const u of unlocks(phones))
  for (const name of u.overall) assert.equal(scorePhone(phones.find((p) => p.identity.model === name)!).overall, null);
console.log("✓ evidence ledger: unlock maths only counts phones still missing an overall score");

// 6. Price drops: same configuration at the same store only, recent only, rises never flagged.
{
  const latest = PRICES.reduce((m, p) => (p.checked > m ? p.checked : m), "");
  const day = (n: number) => new Date(new Date(`${latest}T00:00:00Z`).getTime() - n * 86_400_000).toISOString().slice(0, 10);
  const base = { slug: "galaxy-s26-ultra", market: "EG" as const, store: "Samsung Egypt", url: "https://www.samsung.com/eg/x/", currency: "EGP" as const, inStock: true };
  const now = { ...base, variant: "256 GB | 12 GB", price: 72490, checked: latest };
  const hist = [
    { ...base, variant: "256 GB | 12 GB", price: 76490, checked: day(9) },
    { ...base, variant: "256 GB | 12 GB", price: 76490, checked: day(4) },
    { ...base, variant: "256 GB | 12 GB", price: 72490, checked: day(3) },
    { ...base, variant: "512 GB | 12 GB", price: 60000, checked: day(3) },
  ];
  assert.deepEqual(priceDrop(now, hist), { was: 76490, now: 72490, since: day(3), lowest: true }, "drop measured from the previous different price");
  assert.equal(priceDrop({ ...now, price: 80000 }, hist), null, "a rise is not a drop");
  assert.equal(priceDrop({ ...now, variant: "1 TB | 16 GB" }, hist), null, "another configuration is never compared");
  assert.equal(priceDrop(now, hist.map((h) => ({ ...h, checked: h.price === 72490 ? day(DROP_SHOW_DAYS + 2) : day(DROP_SHOW_DAYS + 5) }))), null, "old drops stop being flagged");
  assert.equal(priceDrop(now, []), null, "no history, no drop");
  const gap = [{ ...base, variant: "256 GB | 12 GB", price: 76490, checked: day(DROP_MAX_GAP_DAYS + 2) }];
  assert.equal(priceDrop(now, gap), null, "a gap in the readings is never called a drop since today");
  // Good-price verdict: only with readings back VERDICT_DAYS and no gap over DROP_MAX_GAP_DAYS in that window.
  const steady = Array.from({ length: VERDICT_DAYS + 1 }, (_, i) => ({ ...base, variant: "256 GB | 12 GB", price: i < 10 ? 72490 : 76490, checked: day(VERDICT_DAYS + 1 - i) }));
  assert.deepEqual(priceVerdict(now, steady), { kind: "judged", low: 72490, high: 76490, lowest: true, days: VERDICT_DAYS + 1 }, "30 days back plus today");
  assert.equal((priceVerdict({ ...now, price: 74000 }, steady) as { lowest: boolean }).lowest, false, "above the low is not the lowest");
  const holed = steady.filter((h) => h.checked < day(20) || h.checked > day(10));
  const v = priceVerdict(now, holed);
  assert.equal(v.kind, "too-soon", "a gap inside the window means no verdict");
  assert.deepEqual(v.kind === "too-soon" && v.gap, { from: day(21), to: day(9) }, "the gap is named");
  assert.equal(priceVerdict(now, steady.slice(-10)).kind, "too-soon", "ten days is too soon");
  assert.equal(priceVerdict(now, []).kind, "too-soon");
  // Today's real data: every verdict is honest about its gap.
  for (const x of PRICES) {
    const r = priceVerdict(x);
    if (r.kind === "judged") assert.ok(r.low <= x.price && x.price <= r.high + 1e9);
  }
  console.log("✓ price drops: same configuration and store only, recent only, never on a rise");
}

// 7. Shop checklist: only figures Basis holds, the same lines in both languages, product codes only from store addresses.
{
  const { codeFromUrl, shopChecklist } = await import("../lib/checklist.ts");
  const { PRICE_SOURCES } = await import("../data/price-sources.ts");
  assert.equal(codeFromUrl("https://www.samsung.com/eg/smartphones/galaxy-a/galaxy-a17-5g-gray-256gb-sm-a176bzagmea/buy/"), "SM-A176BZAGMEA");
  assert.equal(codeFromUrl("https://www.samsung.com/eg/smartphones/galaxy-s26/buy/"), null, "a buy page carries no code");
  assert.equal(codeFromUrl("https://www.apple.com/sa-en/shop/buy-iphone/iphone-18-pro"), null);
  for (const p of phones) {
    const en = shopChecklist(p), ar = shopChecklist(p, "ar");
    assert.equal(en.data.length, ar.data.length, `${p.identity.slug}: checklist lines match across languages`);
    const codes = en.data.filter((l) => /product page/.test(l.text));
    assert.equal(codes.length, PRICE_SOURCES.filter((s) => s.slug === p.identity.slug && codeFromUrl(s.url)).length);
    for (const l of en.data.filter((l) => l.text.startsWith("Official price"))) assert.ok(l.url && /^https:\/\//.test(l.url), "every price line links its store page");
    if (supportOf(p) === null) assert.ok(!en.data.some((l) => /updates promised/.test(l.text)), `${p.identity.slug}: no update line without a counted promise`);
    assert.ok(!en.data.some((l) => /not confirmed|pending/i.test(l.text)), `${p.identity.slug}: unconfirmed SIM notes stay out`);
  }
  console.log("✓ shop checklist: evidenced lines only, product codes only from store addresses");
}

// 8. Follow a phone: only changes after the one the visitor saw, and the same lines in both languages.
{
  const { followFile, newSince, FOLLOW_KEEP } = await import("../lib/follow-file.ts");
  const file = followFile();
  for (const [slug, row] of Object.entries(file.phones)) {
    assert.ok(row.items.length >= 1 && row.items.length <= FOLLOW_KEEP, `${slug}: kept entries`);
    assert.ok(row.items.every((x) => x.en && x.ar), `${slug}: every line in both languages`);
    for (let i = 1; i < row.items.length; i++) assert.ok(row.items[i - 1].date >= row.items[i].date, `${slug}: newest first`);
    assert.deepEqual(newSince([{ slug, seen: row.items[0].id, since: "2000-01-01" }], file), [], "nothing new after the newest");
    if (row.items.length > 1) {
      const got = newSince([{ slug, seen: row.items[1].id, since: "2000-01-01" }], file);
      assert.deepEqual(got[0].items.map((x) => x.id), [row.items[0].id], "only what came after the seen entry");
    }
    assert.deepEqual(newSince([{ slug, seen: null, since: "9999-12-31" }], file), [], "nothing before following");
  }
  assert.deepEqual(newSince([{ slug: "no-such-phone", seen: null, since: "2000-01-01" }], file), []);
  console.log("✓ follow a phone: only changes after the last one seen");
}

// 9. A maker that promises only security updates is told apart from one that promises nothing, the same in both languages.
{
  const { securityOnly } = await import("../lib/insights.ts");
  const { localizePhone } = await import("../lib/localize.ts");
  let n = 0;
  for (const p of phones) {
    const en = securityOnly(p);
    assert.equal(securityOnly(localizePhone(p, "ar")), en, `${p.identity.slug}: security-only promise reads the same in Arabic`);
    if (en) { n++; assert.equal(supportOf(p), null, `${p.identity.slug}: a security-only promise gives no support date`); }
  }
  assert.ok(n > 0, "some phones have a security-only promise");
  console.log(`✓ security-only update promises: ${n} phones, same in both languages`);
}
