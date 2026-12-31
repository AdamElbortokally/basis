// The daily price run (supabase/functions/prices/_lib/run.ts), with a made-up clock: no network, no database.
import assert from "node:assert/strict";
import { START_UNTIL_MS, readAll, type Source } from "../supabase/functions/prices/_lib/run.ts";
import { PRICE_SOURCES } from "../data/price-sources.ts";

const src = (host: string, slug: string): Source => ({ slug, market: "SA", store: host, url: `https://${host}/${slug}`, match: slug });

/** Runs `sources` on a clock where each read takes `cost(s)` seconds; returns what happened and when. */
async function run(sources: Source[], cost: (s: Source) => number, opts: { bad?: string; unsaved?: string } = {}) {
  let t = 0;
  const due: { at: number; go: () => void }[] = [];
  const wait = (ms: number) => new Promise<void>((go) => due.push({ at: t + ms, go }));
  const busy = new Map<string, number>();
  let most = 0;
  const saved: string[] = [];
  const started: Record<string, number> = {};
  let finished = false;
  const job = readAll(
    sources,
    async (s) => {
      const host = new URL(s.url).host;
      busy.set(host, (busy.get(host) ?? 0) + 1);
      assert.equal(busy.get(host), 1, `${host} got two requests at once`);
      most = Math.max(most, [...busy.values()].reduce((a, b) => a + b, 0));
      started[s.slug] = t;
      await wait(cost(s) * 1000);
      busy.set(host, busy.get(host)! - 1);
      if (s.slug === opts.bad) throw new Error("HTTP 503");
      return [1, 2];
    },
    async (s, found) => {
      if (s.slug === opts.unsaved) throw new Error("rejected");
      saved.push(s.slug);
      return found.length;
    },
    () => t,
  ).finally(() => (finished = true));
  while (!finished) {
    await new Promise((r) => setImmediate(r));
    if (finished || !due.length) continue;
    due.sort((a, b) => a.at - b.at);
    const next = due.shift()!;
    t = next.at;
    next.go();
  }
  return { ...(await job), t, saved, most, started };
}

// Stores side by side, one page at a time in each, and the report in the order of the list.
{
  const list = [src("a.com", "a1"), src("b.com", "b1"), src("a.com", "a2"), src("b.com", "b2")];
  const r = await run(list, () => 10);
  assert.equal(r.t, 20_000, "two stores with two pages each take as long as one store");
  assert.equal(r.most, 2);
  assert.equal(r.recorded, 8);
  assert.deepEqual(r.report, ["a1 SA: 2 configurations", "b1 SA: 2 configurations", "a2 SA: 2 configurations", "b2 SA: 2 configurations"]);
}
// Two stores saving at the same moment: neither count is lost.
{
  const r = await readAll(
    [src("a.com", "a1"), src("b.com", "b1"), src("c.com", "c1")],
    async () => [1, 2],
    async (_, found) => {
      await new Promise((r) => setTimeout(r, 5));
      return found.length;
    },
  );
  assert.equal(r.recorded, 6, "every saved row is counted");
}
// One store failing stops neither its own next page nor the others; it is not a save failure.
{
  const r = await run([src("a.com", "a1"), src("a.com", "a2"), src("b.com", "b1")], () => 5, { bad: "a1" });
  assert.deepEqual(r.saved.sort(), ["a2", "b1"]);
  assert.equal(r.failed, 0);
  assert.match(r.report[0], /HTTP 503/);
}
// A reading that cannot be saved is counted, and the rest is kept.
{
  const r = await run([src("a.com", "a1"), src("a.com", "a2")], () => 5, { unsaved: "a1" });
  assert.equal(r.failed, 1);
  assert.deepEqual(r.saved, ["a2"]);
}
// A slow store runs out of time on its own: what it read is saved, the rest is named, the others are untouched.
{
  const slow = Array.from({ length: 8 }, (_, i) => src("slow.com", `s${i}`));
  const r = await run([...slow, src("fast.com", "f1")], (s) => (s.url.includes("slow") ? 30 : 2));
  assert.ok(Object.values(r.started).every((x) => x <= START_UNTIL_MS), "nothing starts after the cut-off");
  assert.ok(r.saved.includes("f1") && r.saved.includes("s0"));
  assert.ok(r.report.some((x) => /not read, out of time/.test(x)));
  assert.ok(r.t <= 150_000, "it ends before Supabase stops it");
}
// The real list on the slowest store's own rule: honor.com asks for 30 seconds between pages (robots.txt counts as one).
{
  const honor = (s: Source) => new URL(s.url).host === "www.honor.com";
  const r = await run(PRICE_SOURCES, (s) => (honor(s) ? 31 : 2));
  assert.ok(r.report.every((x) => !/out of time/.test(x)), "every tracked page is read in one run; a store with a long Crawl-delay has too many pages now");
  console.log(`✓ price run: ${PRICE_SOURCES.length} pages, stores side by side, about ${Math.round(r.t / 1000)} s at honor.com's pace`);
}
