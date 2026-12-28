// Puts the home page's stylesheets inside the page (/, /ar/). Runs by itself after `npm run build` (postbuild).
//
// The browser shows nothing until every <link rel="stylesheet"> has arrived. On a slow phone that was a second trip
// after the page itself, and it held the first view back (figures in PROGRESS.md). With the rules in the page, the first
// view needs only the page. React still fetches the same files afterwards, so they are cached for the next page.
//
// Home only, on purpose: it is where most visits start. On the other pages the cached file is cheaper than sending
// the rules again with every page. Order is kept: each <style> stands where its <link> stood.
// The security policy (scripts/add-csp.mjs) lists scripts only and already allows inline styles.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, posix } from "node:path";
import { fileURLToPath } from "node:url";

const OUT = fileURLToPath(new URL("../out/", import.meta.url));
const LINK = /<link rel="stylesheet" href="(\/_next\/static\/[^"]+\.css)"[^>]*\/>/g;

for (const page of ["index.html", join("ar", "index.html")]) {
  const file = join(OUT, page);
  const html = readFileSync(file, "utf8");
  let n = 0;
  const done = html.replace(LINK, (_, href) => {
    const css = readFileSync(join(OUT, href), "utf8");
    if (/<\/style/i.test(css)) throw new Error(`${href}: "</style" in a stylesheet would end the inline block early`);
    n++;
    // Addresses in the file are relative to the file; in the page they must start from the site root.
    const rooted = css.replace(/url\((["']?)(?!["']?(?:data:|https?:|\/|#))([^"')]+)\1\)/g, (_m, q, u) => `url(${q}${posix.join(dirname(href), u)}${q})`);
    return `<style data-from="${href}">${rooted}</style>`;
  });
  if (!n && !html.includes("<style data-from=")) throw new Error(`${page}: no stylesheet found to put in the page (did Next change its <link> markup?)`);
  if (n) writeFileSync(file, done);
  console.log(`✓ Home styles: ${n ? `${n} stylesheets now inside` : "already inside"} /${page}`);
}
