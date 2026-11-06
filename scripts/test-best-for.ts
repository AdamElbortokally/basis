// Tests for the "best phone for X" pages: rankings only use solid scores, no thin pages exist, and every
// title and description fits a search result in both languages.
import assert from "node:assert/strict";
import { BEST_AREAS, BEST_PAGES, MIN_RANKED, ranksOf } from "../lib/best-for.ts";
import { bestForMeta } from "../lib/best-for-meta.ts";
import { phones } from "../lib/phones.ts";
import { scorePhone, trust } from "../lib/scoring.ts";

assert.ok(BEST_PAGES.length >= BEST_AREAS.length, "every area has an all-prices page");
for (const area of BEST_AREAS) assert.ok(BEST_PAGES.some((p) => p.area.slug === area.slug && !p.tier), `${area.slug}: all-prices page exists`);

const paths = new Set<string>();
for (const page of BEST_PAGES) {
  const { ranked, unranked, total } = page.ranking;
  assert.ok(!paths.has(page.path), `${page.path}: duplicate page`);
  paths.add(page.path);
  assert.ok(ranked.length >= MIN_RANKED, `${page.path}: thin page`);
  assert.equal(ranked.length + unranked.length, total, `${page.path}: every phone in scope is ranked or listed as unranked`);
  // Ranked phones carry a solid (non-provisional) score and are in descending order.
  for (const [i, r] of ranked.entries()) {
    const g = scorePhone(r.phone, "market").groups[page.area.group];
    assert.equal(g.provisional, false, `${page.path}: ${r.phone.identity.slug} is provisional`);
    assert.equal(r.score, g.confident, `${page.path}: score comes from lib/scoring.ts`);
    // Sorted by the adjusted score (thin evidence pulled towards the median); first place never goes to a thin score.
    if (i > 1) assert.ok(ranked[i - 1].adjusted >= r.adjusted - 1e-9, `${page.path}: not sorted`);
    if (trust(r.group) === 1) assert.equal(r.adjusted, r.score, `${page.path}: a fully trusted score ranks as shown`);
    if (page.tier) assert.ok(page.tier.test(r.phone.pricing.launchPriceUSD), `${page.path}: ${r.phone.identity.slug} is outside the price range`);
  }
  if (ranked.some((r) => !r.group.thin)) assert.equal(ranked[0].group.thin, false, `${page.path}: #1 must not be a thin score`);
  for (const u of unranked) assert.equal(scorePhone(u.phone, "market").groups[page.area.group].confident, null, `${page.path}: ${u.phone.identity.slug} should rank`);

  for (const locale of ["en", "ar"] as const) {
    const m = bestForMeta(locale, page.area.slug, page.tier?.id ?? null);
    const title = (m.title as { absolute: string }).absolute;
    assert.ok(title.endsWith(" | Basis Phones"), `${page.path} ${locale}: title suffix`);
    assert.ok(title.length <= 60, `${page.path} ${locale}: title is ${title.length} characters: ${title}`);
    assert.ok(m.description && m.description.length <= 160, `${page.path} ${locale}: description is ${m.description?.length} characters`);
    if (locale === "ar") assert.ok(/[؀-ۿ]/.test(title), `${page.path}: Arabic title`);
  }
}
// Titles and descriptions are unique.
for (const locale of ["en", "ar"] as const) {
  const metas = BEST_PAGES.map((p) => bestForMeta(locale, p.area.slug, p.tier?.id ?? null));
  assert.equal(new Set(metas.map((m) => (m.title as { absolute: string }).absolute)).size, metas.length, `${locale}: titles are unique`);
  assert.equal(new Set(metas.map((m) => m.description)).size, metas.length, `${locale}: descriptions are unique`);
}
// A phone's "ranks" are the same positions the pages show.
for (const p of phones) for (const r of ranksOf(p.identity.slug)) assert.equal(r.page.ranking.ranked[r.rank - 1].phone, p);

console.log(`✓ best-for: ${BEST_PAGES.length} pages per language (${BEST_PAGES.filter((p) => !p.tier).length} all-prices, ${BEST_PAGES.filter((p) => p.tier).length} by price range)`);
