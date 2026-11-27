// Makes a copy of ./out that works from any sub-path or simple file host:
// every absolute URL becomes page-relative, the asset folder loses its leading
// underscore, and in-site links do full page loads instead of client routing.
// Usage: node scripts/make-portable.mjs [outDir] [targetDir]
import { cpSync, readdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";

const src = process.argv[2] || "out";
const dst = process.argv[3] || "out-portable";
rmSync(dst, { recursive: true, force: true });
cpSync(src, dst, { recursive: true });
rmSync(join(dst, "_not-found"), { recursive: true, force: true });
renameSync(join(dst, "_next"), join(dst, "nx"));

const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
for (const file of walk(dst)) {
  if (file.endsWith(".txt")) { rmSync(file); continue; }
  if (!/\.(html|js|css)$/.test(file)) continue;
  let s = readFileSync(file, "utf8").replaceAll("/_next/", "/nx/").replaceAll('"_next/', '"nx/').replaceAll("�", "\\uFFFD");
  if (file.endsWith(".html")) {
    const depth = relative(dst, file).split(sep).length - 1;
    const p = depth ? "../".repeat(depth) : "./";
    // Assets, including the escaped references inside the inline hydration data.
    s = s.replaceAll("/nx/", `${p}nx/`);
    // In-site links: "/phones/iphone-17-pro/#battery" -> "<p>phones/iphone-17-pro/index.html#battery"
    s = s.replace(/href="\/((?:[a-z0-9-]+\/)*)(#[^"]*)?"/g, (_m, path, hash = "") => `href="${p}${path}index.html${hash}"`);
    // The same links inside the inline hydration data (escaped JSON), so a client re-render keeps them relative.
    s = s.replace(/\\"href\\":\\"\/((?:[a-z0-9-]+\/)*)(#[^\\"]*)?\\"/g, (_m, path, hash = "") => `\\"href\\":\\"${p}${path}index.html${hash}\\"`);
    // Boot: chunk base path, and full-page navigation for in-site links. Links rendered in the browser
    // (matcher results, filtered cards) still carry absolute paths, so translate those at click time.
    const boot = `<script>window.TURBOPACK_CHUNK_BASE_PATH="${p}nx/";addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a[href]");if(!a||a.target)return;var h=a.getAttribute("href");if(/^[a-z]+:/i.test(h)||h.charAt(0)==="#")return;e.stopImmediatePropagation();if(/^\\/(?!\\/)/.test(h)){e.preventDefault();var m=h.match(/^\\/([^#]*)(#.*)?$/),q=m[1];if(q===""||q.slice(-1)==="/")q+="index.html";location.href="${p}"+q+(m[2]||"")}},true);</script>`;
    // The page's Content-Security-Policy lists hashes of the original inline scripts, which this rewrites.
    s = s.replace(/<meta http-equiv="Content-Security-Policy" content="[^"]*"\/>/, "");
    s = s.replace("<head>", `<head>${boot}`);
  }
  writeFileSync(file, s);
}
console.log(`Portable copy written to ${dst}`);
