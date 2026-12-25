// Content-Security-Policy for the static site. Run by `npm run build` right after `next build`; with
// `--check` it only verifies (run by `npm run check:csp`, also part of the build) and fails the build.
//
// Every page is static HTML, so each page gets its own <meta http-equiv="Content-Security-Policy"> listing
// the SHA-256 of exactly the inline scripts it carries (Next's hydration data, and the theme, page-transition
// and install scripts in <head>). No 'unsafe-inline' and no 'unsafe-eval' for scripts: an injected script
// that is not byte-for-byte one of those does not run. Script files load only from the site itself.
//
// The rest of the policy:
//  - connect-src: the site itself and the Supabase project (Ask Basis, price-drop notifications), read from
//    NEXT_PUBLIC_SUPABASE_URL like lib/backend.ts.
//  - style-src keeps 'unsafe-inline': React writes style="" attributes (score bars, drawings) and next/font
//    adds an inline <style>. Styles cannot run code.
//  - img-src allows data: and blob: (inline SVG icons, canvas textures in the home tour).
//  - frame-ancestors, and the other headers, cannot be set from a <meta>; they are in vercel.json. Its CSP
//    header must never carry default-src or script-src: both policies apply and it would block these hashes.
//
// The portable copy (scripts/make-portable.mjs) rewrites inline scripts, so it drops this tag.
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const OUT = fileURLToPath(new URL("../out/", import.meta.url));
const CHECK = process.argv.includes("--check");
const SUPABASE = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL || "https://kyerqqlwkusedouyhkex.supabase.co").origin;

const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : f.endsWith(".html") ? [join(d, f)] : []));

/** Inline scripts the browser runs: no src, and no type or a JavaScript type (JSON-LD and data blocks don't run). */
function inlineScripts(html) {
  return [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
    .filter(([, attrs]) => !/\bsrc\s*=/i.test(attrs))
    .filter(([, attrs]) => {
      const type = attrs.match(/\btype\s*=\s*"([^"]*)"/i)?.[1]?.trim().toLowerCase();
      return !type || type === "module" || type === "text/javascript" || type === "application/javascript";
    })
    .map(([, , body]) => body);
}
const hash = (s) => `'sha256-${createHash("sha256").update(s, "utf8").digest("base64")}'`;

function policy(hashes) {
  return [
    "default-src 'self'",
    `script-src 'self' ${[...new Set(hashes)].join(" ")}`.trim(),
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    `connect-src 'self' ${SUPABASE}`,
    "worker-src 'self'",
    "manifest-src 'self'",
    "media-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join("; ");
}

const META = /<meta http-equiv="Content-Security-Policy" content="([^"]*)"\/>/;
const problems = [];
let pages = 0;
for (const file of walk(OUT)) {
  let html = readFileSync(file, "utf8");
  const where = file.slice(OUT.length - 1);
  const hashes = inlineScripts(html).map(hash);
  pages++;
  if (CHECK) {
    const m = html.match(META);
    if (!m) { problems.push(`${where}: no Content-Security-Policy meta tag`); continue; }
    const listed = new Set(m[1].match(/'sha256-[^']+'/g) ?? []);
    const missing = hashes.filter((h) => !listed.has(h));
    if (missing.length) problems.push(`${where}: ${missing.length} inline script(s) not in the policy (they would be blocked)`);
    if (/unsafe-inline|unsafe-eval|strict-dynamic/.test(m[1].match(/script-src[^;]*/)?.[0] ?? "")) problems.push(`${where}: script-src must not allow unsafe-inline, unsafe-eval or strict-dynamic`);
    const before = html.slice(0, m.index);
    if (/<script\b/i.test(before)) problems.push(`${where}: a script comes before the policy tag`);
    continue;
  }
  html = html.replace(META, "");
  const tag = `<meta http-equiv="Content-Security-Policy" content="${policy(hashes)}"/>`;
  const at = html.search(/<meta charSet="utf-8"\/>/i);
  if (at < 0) { problems.push(`${where}: no <meta charSet> to place the policy after`); continue; }
  const end = at + '<meta charSet="utf-8"/>'.length;
  writeFileSync(file, html.slice(0, end) + tag + html.slice(end));
}

if (problems.length) {
  for (const p of problems.slice(0, 40)) console.error(`✗ ${p}`);
  console.error(`Content-Security-Policy: ${problems.length} problem(s).`);
  process.exit(1);
}
console.log(`✓ Content-Security-Policy ${CHECK ? "checked on" : "added to"} ${pages} page(s)`);
