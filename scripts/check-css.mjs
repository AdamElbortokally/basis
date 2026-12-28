// After `next build`: every page must load the theme rules AFTER the reference rules they override, in one file.
// (Guards against the stylesheet-order bug that made sections pale blue or beige in Navy; see scripts/build-css.mjs.)
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const out = fileURLToPath(new URL("../out/", import.meta.url));
const css = (href) => readFileSync(join(out, href), "utf8");
// A linked file, or one that scripts/inline-home-css.mjs put inside the page (data-from names the file it came from).
const links = (html) => [...html.matchAll(/(?:href|data-from)="(\/_next\/static\/[^"]+\.css)"/g)].map((m) => m[1]);
// A marker from reference.css (the page chrome) and one from themes.css (the theme tokens). If both live in ONE
// stylesheet, build-css.mjs's concatenation order decides the cascade and it can never vary between builds.
const REF = ".site-header";
const THEME = /data-theme="?navy/; // the minifier drops the quotes
const problems = [];
let pages = 0;
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    if (name === "_next" || name === "data") continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (name === "index.html") {
      const files = links(readFileSync(p, "utf8"));
      if (!files.length) continue;
      pages++;
      const themed = files.filter((f) => THEME.test(css(f)));
      if (themed.length !== 1) problems.push(`${p.replace(out, "")}: theme rules are in ${themed.length} stylesheets (want 1)`);
      else if (!css(themed[0]).includes(REF)) problems.push(`${p.replace(out, "")}: the theme stylesheet does not also hold the reference rules`);
    }
  }
};
walk(out);
if (problems.length) {
  console.error(`✗ CSS order: ${problems.length} problem(s)\n  ${problems.slice(0, 8).join("\n  ")}`);
  process.exit(1);
}
console.log(`✓ CSS order: reference and theme rules share one stylesheet on ${pages} pages`);
