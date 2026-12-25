// Tells Bing, Yandex and other IndexNow search engines which pages exist or changed, so they crawl them
// without waiting. Google does not support IndexNow; it learns from the sitemap in Search Console.
//
// Opt-in: not part of `npm run build`. Run it by hand after a deploy (`npm run indexnow`) or from the
// manual "IndexNow ping" workflow. It sends only public page addresses, taken from the live sitemap, and
// never fails: any problem is printed and the exit code stays 0, so it can't break a pipeline.
//
// The key is public by design (the engines fetch public/<key>.txt to confirm we own the site), like the
// Google Search Console token in app/(en)/layout.tsx. It is not a secret.
import { readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

const SITE = (process.env.INDEXNOW_SITE || "https://basis-phones.vercel.app").replace(/\/$/, "");
const ENDPOINT = "https://api.indexnow.org/indexnow";
const PUBLIC_DIR = fileURLToPath(new URL("../public/", import.meta.url));

async function main() {
  const key = readdirSync(PUBLIC_DIR)
    .map((f) => f.match(/^([0-9a-f]{32})\.txt$/)?.[1])
    .find(Boolean);
  if (!key) return console.log("No IndexNow key file in public/ (<32 hex characters>.txt); nothing sent.");

  const host = new URL(SITE).host;
  const keyLocation = `${SITE}/${key}.txt`;
  // The key file must be live before engines will accept the list.
  const keyCheck = await fetch(keyLocation);
  if (!keyCheck.ok || (await keyCheck.text()).trim() !== key) return console.log(`${keyLocation} is not live yet (HTTP ${keyCheck.status}); deploy first. Nothing sent.`);

  const sitemap = await fetch(`${SITE}/sitemap.xml`);
  if (!sitemap.ok) return console.log(`Could not read ${SITE}/sitemap.xml (HTTP ${sitemap.status}). Nothing sent.`);
  const urlList = [...(await sitemap.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim()).filter((u) => new URL(u).host === host);
  if (!urlList.length) return console.log("The sitemap lists no URLs on this host. Nothing sent.");

  // IndexNow accepts up to 10,000 URLs per request.
  for (let i = 0; i < urlList.length; i += 10000) {
    const batch = urlList.slice(i, i + 10000);
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({ host, key, keyLocation, urlList: batch }),
    });
    // 200 and 202 both mean accepted (202: key validation still pending).
    console.log(`${res.status === 200 || res.status === 202 ? "✓" : "✗"} IndexNow: ${batch.length} URLs, HTTP ${res.status} ${res.statusText}`);
  }
}

main().catch((e) => console.log(`IndexNow skipped: ${(e as Error).message}`));
