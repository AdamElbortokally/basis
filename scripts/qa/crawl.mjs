// Link crawl: every page in a site's sitemap, then every internal link and asset those pages reference.
// Reports broken targets (4xx/5xx), redirects, duplicate <title>s and slow pages. Read-only.
//
// Usage: node scripts/qa/crawl.mjs https://basis-phones.vercel.app
//        node scripts/qa/crawl.mjs http://localhost:4173   (a served `out/`; its sitemap lists the build's
//        NEXT_PUBLIC_SITE_URL, so only the paths are used and every request goes to the given host)
// Exit code is 1 when anything is broken, else 0.
const BASE = (process.argv[2] ?? "https://basis-phones.vercel.app").replace(/\/$/, "");
const sitemap = await (await fetch(`${BASE}/sitemap.xml`)).text();
const pages = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
console.log("sitemap URLs:", pages.length);

const status = new Map();
const linkedFrom = new Map();
const titles = new Map();
const slow = [];
async function get(path, method = "GET") {
  const t0 = Date.now();
  try {
    const r = await fetch(BASE + path, { method, redirect: "manual" });
    const html = method === "GET" && (r.headers.get("content-type") ?? "").includes("html");
    return { code: r.status, body: html ? await r.text() : "", ms: Date.now() - t0, loc: r.headers.get("location") };
  } catch (e) {
    return { code: `ERR ${e.message}`, body: "", ms: Date.now() - t0 };
  }
}
async function pool(items, n, fn) {
  let i = 0;
  await Promise.all(Array.from({ length: n }, async () => { while (i < items.length) await fn(items[i++]); }));
}
await pool(pages, 8, async (p) => {
  const r = await get(p);
  status.set(p, String(r.code));
  if (r.ms > 2500) slow.push(`${p} ${r.ms}ms`);
  const title = r.body.match(/<title>([^<]*)<\/title>/)?.[1];
  if (title) titles.set(title, [...(titles.get(title) ?? []), p]);
  for (const m of r.body.matchAll(/(?:href|src)="(\/[^"#?]*)(?:[?#][^"]*)?"/g)) if (!m[1].startsWith("//") && !linkedFrom.has(m[1])) linkedFrom.set(m[1], p);
});
await pool([...linkedFrom.keys()].filter((t) => !status.has(t)), 8, async (t) => {
  const r = await get(t, /\.(png|svg|js|css|woff2?|xml|json|txt|ico|webmanifest)$/.test(t) ? "HEAD" : "GET");
  status.set(t, String(r.code) + (r.loc ? ` -> ${r.loc}` : ""));
});
const bad = [...status].filter(([, c]) => !/^(2|3)\d\d/.test(c));
const redirects = [...status].filter(([, c]) => /^3\d\d/.test(c));
console.log("checked:", status.size, "| broken:", bad.length, "| redirects:", redirects.length);
for (const [p, c] of bad.slice(0, 40)) console.log("  BROKEN", c, p, "(linked from", linkedFrom.get(p) ?? "sitemap", ")");
for (const [p, c] of redirects.slice(0, 15)) console.log("  REDIRECT", c, p, "(from", linkedFrom.get(p) ?? "sitemap", ")");
const dup = [...titles].filter(([, ps]) => ps.length > 1);
console.log("duplicate <title>s:", dup.length);
for (const [t, ps] of dup.slice(0, 10)) console.log("  ", JSON.stringify(t), ps.slice(0, 3).join(" "));
console.log("slow pages (>2.5s):", slow.length, slow.slice(0, 5).join(" | "));
process.exit(bad.length ? 1 : 0);
