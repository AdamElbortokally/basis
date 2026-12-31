// What search engines actually receive: checks the built site in out/ (run by `npm run build` after
// `next build`, or on its own with `npm run check:out`). scripts/check-seo.ts covers the strings;
// this covers the HTML around them.
//   - exactly one <title>, one meta description and one <h1> per page; <html lang> and dir match the language;
//   - the canonical is absolute, on the site's own origin and equals the page's address;
//   - hreflang en, ar and x-default are absolute and reciprocal (each target links back);
//   - every JSON-LD block parses and every url/item/@id in it is absolute on the same origin;
//   - the structured data each page type must carry is there (breadcrumbs, home entities, item lists);
//   - titles and descriptions are unique per language across the built pages;
//   - sitemap.xml lists exactly the indexable pages, with real lastmod dates and hreflang alternates, and
//     robots.txt points at it.
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const OUT = fileURLToPath(new URL("../out/", import.meta.url));
if (!existsSync(join(OUT, "sitemap.xml"))) {
  console.error("✗ out/ has no sitemap.xml: run `npm run build` first.");
  process.exit(1);
}

const problems: string[] = [];
const fail = (where: string, msg: string) => problems.push(`${where}: ${msg}`);

const robots = readFileSync(join(OUT, "robots.txt"), "utf8");
const sitemapLine = robots.match(/^Sitemap:\s*(\S+)/im)?.[1];
if (!sitemapLine) fail("robots.txt", "no Sitemap line");
if (/^Disallow:\s*\/\s*$/im.test(robots)) fail("robots.txt", "disallows the whole site");
const ORIGIN = sitemapLine ? new URL(sitemapLine).origin : "";

function htmlFiles(dir: string, base = ""): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) return f === "_next" || f.startsWith("_") ? [] : htmlFiles(p, `${base}/${f}`);
    return f === "index.html" ? [base || "/"] : [];
  });
}

const attrs = (tag: string) => Object.fromEntries([...tag.matchAll(/([\w:-]+)="([^"]*)"/g)].map((m) => [m[1].toLowerCase(), m[2].replace(/&amp;/g, "&")]));
const tags = (html: string, name: string) => [...html.matchAll(new RegExp(`<${name}\\b[^>]*>`, "gi"))].map((m) => attrs(m[0]));
const absolute = (u: string) => u.startsWith(`${ORIGIN}/`);
const hasArabic = (s: string) => /[؀-ۿ]/.test(s);

interface Page {
  path: string;
  html: string;
  title: string;
  description: string;
  canonical: string;
  alternates: Record<string, string>;
  noindex: boolean;
  types: Set<string>;
}
const pages = new Map<string, Page>();

function walk(node: unknown, where: string, types: Set<string>) {
  if (Array.isArray(node)) return node.forEach((n) => walk(n, where, types));
  if (!node || typeof node !== "object") return;
  for (const [k, v] of Object.entries(node)) {
    if (k === "@type" && typeof v === "string") types.add(v);
    if ((k === "url" || k === "item" || k === "@id") && typeof v === "string" && !absolute(v)) fail(where, `JSON-LD ${k} is not an absolute address on ${ORIGIN}: ${v}`);
    walk(v, where, types);
  }
}

for (const path of htmlFiles(OUT)) {
  if (path === "/404" || path.startsWith("/404/") || path.includes("_not-found")) continue;
  const file = join(OUT, path === "/" ? "" : path, "index.html");
  const html = readFileSync(file, "utf8");
  const at = path.endsWith("/") ? path : `${path}/`;
  const ar = at === "/ar/" || at.startsWith("/ar/");
  const titles = [...html.matchAll(/<title>([^<]*)<\/title>/g)].map((m) => m[1]);
  // The invisible marks that keep figures readable in Arabic (lib/bidi.ts) are for page text only.
  if (/[\u2066\u2069]/.test([...html.matchAll(/<title>[\s\S]*?<\/title>|<meta [^>]*>|<script type="application\/ld\+json">[\s\S]*?<\/script>/g)].join())) fail(at, "direction marks in the title, description or JSON-LD: use tPlain or withoutMarks");
  if (titles.length !== 1 || !titles[0].trim()) fail(at, `expected one non-empty <title>, found ${titles.length}`);
  const description = tags(html, "meta").find((m) => m.name === "description")?.content ?? "";
  if (!description.trim()) fail(at, "no meta description");
  const h1 = (html.match(/<h1[\s>]/g) ?? []).length;
  if (h1 !== 1) fail(at, `expected exactly one <h1>, found ${h1}`);
  const lang = html.match(/<html\b[^>]*>/)?.[0] ?? "";
  const a = attrs(lang);
  if (a.lang !== (ar ? "ar" : "en") || a.dir !== (ar ? "rtl" : "ltr")) fail(at, `<html lang="${a.lang}" dir="${a.dir}"> does not match the page's language`);
  const canonicals = tags(html, "link").filter((l) => l.rel === "canonical");
  if (canonicals.length !== 1) fail(at, `expected one canonical link, found ${canonicals.length}`);
  const canonical = canonicals[0]?.href ?? "";
  if (!absolute(canonical)) fail(at, `canonical is not absolute on ${ORIGIN}: ${canonical}`);
  else if (canonical !== `${ORIGIN}${at}`) fail(at, `canonical ${canonical} is not the page's own address`);
  const alternates: Record<string, string> = {};
  for (const l of tags(html, "link")) if (l.rel === "alternate" && l.hreflang) alternates[l.hreflang] = l.href;
  for (const k of ["en", "ar", "x-default"]) if (!alternates[k] || !absolute(alternates[k])) fail(at, `hreflang ${k} missing or not absolute: ${alternates[k]}`);
  const noindex = tags(html, "meta").some((m) => m.name === "robots" && /noindex/.test(m.content ?? ""));
  // Share previews: one og:image and one twitter:image, absolute on the site's origin, and the file is built
  // (phone and /vs/ pages each have their own card.png, in the page's language).
  for (const [attr, key] of [["property", "og:image"], ["name", "twitter:image"]] as const) {
    const imgs = tags(html, "meta").filter((m) => m[attr] === key).map((m) => m.content ?? "");
    if (imgs.length !== 1) fail(at, `expected one ${key}, found ${imgs.length}`);
    else if (!absolute(imgs[0])) fail(at, `${key} is not absolute on ${ORIGIN}: ${imgs[0]}`);
    else if (!existsSync(join(OUT, new URL(imgs[0]).pathname))) fail(at, `${key} ${imgs[0]} is not in the built site`);
    else if (/^\/(ar\/)?(phones|vs)\/[^/]+\/$/.test(at) && new URL(imgs[0]).pathname !== `${at}card.png`) fail(at, `${key} should be the page's own card (${at}card.png), not ${imgs[0]}`);
  }

  const types = new Set<string>();
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      walk(JSON.parse(m[1]), at, types);
    } catch (e) {
      fail(at, `JSON-LD does not parse: ${(e as Error).message}`);
    }
  }
  if (!noindex) {
    if (hasArabic(titles[0] ?? "") !== ar) fail(at, `title language does not match the page: ${titles[0]}`);
    if (hasArabic(description) !== ar && !at.startsWith("/ar/phones/") && !at.startsWith("/ar/vs/") && !at.startsWith("/ar/learn/")) fail(at, "description language does not match the page");
  }
  pages.set(at, { path: at, html, title: titles[0] ?? "", description, canonical, alternates, noindex, types });
}

// Reciprocal hreflang, and the structured data each kind of page owes.
const unique = { title: new Map<string, string>(), description: new Map<string, string>() };
for (const p of pages.values()) {
  for (const [k, target] of Object.entries(p.alternates)) {
    if (k === "x-default") continue;
    const other = pages.get(new URL(target).pathname);
    if (!other) fail(p.path, `hreflang ${k} points at ${target}, which is not a built page`);
    else if (other.alternates[k === "en" ? "ar" : "en"] !== p.alternates[k === "en" ? "ar" : "en"] || other.alternates[k] !== target) fail(p.path, `hreflang ${k} (${target}) does not link back reciprocally`);
  }
  const bare = p.path.replace(/^\/ar(?=\/)/, "");
  if (bare === "/") for (const t of ["Organization", "WebSite"]) p.types.has(t) || fail(p.path, `home page has no ${t} markup`);
  else if (!p.types.has("BreadcrumbList") && !p.noindex) fail(p.path, "no BreadcrumbList markup");
  if (["/phones/", "/best/", "/learn/"].includes(bare) && !p.types.has("ItemList")) fail(p.path, "no ItemList markup");
  if (bare.startsWith("/phones/") && bare !== "/phones/" && !p.types.has("Product")) fail(p.path, "phone page has no Product markup");
  for (const bad of ["Review", "AggregateRating", "Rating", "SearchAction"]) if (p.types.has(bad)) fail(p.path, `must not carry ${bad} markup`);
  if (p.noindex) continue;
  const lang = p.path.startsWith("/ar/") ? "ar" : "en";
  for (const kind of ["title", "description"] as const) {
    const key = `${lang}|${p[kind]}`;
    const prev = unique[kind].get(key);
    if (prev) fail(p.path, `same ${kind} as ${prev}`);
    else unique[kind].set(key, p.path);
  }
}

// sitemap.xml
const xml = readFileSync(join(OUT, "sitemap.xml"), "utf8");
const urls = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => m[1]);
const listed = new Set<string>();
const today = new Date().toISOString().slice(0, 10);
const dates = new Set<string>();
for (const u of urls) {
  const loc = u.match(/<loc>([^<]+)<\/loc>/)?.[1] ?? "";
  if (!absolute(loc)) {
    fail("sitemap.xml", `<loc> is not absolute on ${ORIGIN}: ${loc}`);
    continue;
  }
  const path = new URL(loc).pathname;
  listed.add(path);
  const page = pages.get(path);
  if (!page) fail("sitemap.xml", `${loc} is not a built page`);
  else {
    if (page.canonical !== loc) fail("sitemap.xml", `${loc} is not the page's canonical (${page.canonical})`);
    if (page.noindex) fail("sitemap.xml", `${loc} is noindex but listed`);
  }
  const mod = u.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1];
  if (mod) {
    if (!/^\d{4}-\d{2}(-\d{2})?(T[\d:.]+Z)?$/.test(mod) || mod.slice(0, 10) > today) fail("sitemap.xml", `${loc} has an invalid or future lastmod: ${mod}`);
    dates.add(mod);
  }
  const hl = Object.fromEntries([...u.matchAll(/<xhtml:link\b[^>]*>/g)].map((m) => attrs(m[0])).map((a) => [a.hreflang, a.href]));
  for (const k of ["en", "ar", "x-default"]) if (!hl[k] || !absolute(hl[k])) fail("sitemap.xml", `${loc} has no absolute ${k} alternate`);
}
for (const p of pages.values()) if (!p.noindex && !listed.has(p.path)) fail("sitemap.xml", `indexable page ${p.path} is not listed`);
if (dates.size < 2) fail("sitemap.xml", "lastmod dates are all the same or missing");

// Change feeds: the whole log's and one per phone, each valid RSS, advertised by the page they belong to.
let feeds = 0;
for (const p of pages.values()) {
  const bare = p.path.replace(/^\/ar(?=\/)/, "");
  const slug = bare.match(/^\/phones\/([^/]+)\/$/)?.[1];
  const feedPath = slug ? `${p.path.startsWith("/ar/") ? "/ar" : ""}/changes/${slug}/feed.xml` : bare === "/changes/" ? `${p.path}feed.xml` : null;
  if (!feedPath) continue;
  const file = join(OUT, feedPath);
  if (!existsSync(file)) {
    fail(p.path, `change feed ${feedPath} was not built`);
    continue;
  }
  feeds++;
  const rss = readFileSync(file, "utf8");
  if (!/^<\?xml[^>]*\?>\s*(<\?xml-stylesheet[^>]*\?>\s*)?<rss\b/.test(rss) || !/<\/rss>\s*$/.test(rss) || !/<title>[^<]+<\/title>/.test(rss)) fail(feedPath, "not a valid RSS document");
  if (hasArabic(rss.match(/<title>([^<]*)<\/title>/)?.[1] ?? "") !== p.path.startsWith("/ar/")) fail(feedPath, "feed title language does not match the page");
  const advertised = tags(p.html, "link").some((l) => l.rel === "alternate" && l.type === "application/rss+xml" && l.href === `${ORIGIN}${feedPath}`);
  if (!advertised) fail(p.path, `does not advertise ${feedPath} with <link rel="alternate" type="application/rss+xml">`);
}
if (feeds < 4) fail("change feeds", `only ${feeds} found`);

// Feature registry (data/features.ts): every address in the Explore panel and on /features/ must exist in
// the built site, in both languages, and a #fragment must be an id on that page. A renamed or removed page
// therefore fails the build instead of leaving a dead link in the panel on every page.
const { resolveFeatures } = await import("../data/features.ts");
let featureLinks = 0;
for (const locale of ["en", "ar"] as const) {
  const items = resolveFeatures(locale);
  const index = pages.get(locale === "ar" ? "/ar/features/" : "/features/");
  if (!index) fail(`features (${locale})`, "the /features/ page was not built");
  for (const f of items) {
    featureLinks++;
    const [path, frag] = f.href.split("#");
    const file = join(OUT, path.endsWith("/") ? `${path}index.html` : path);
    if (!existsSync(file)) {
      fail(`features (${locale})`, `${f.id} links to ${f.href}, which is not in the built site`);
      continue;
    }
    if (frag && path.endsWith("/")) {
      const html = readFileSync(file, "utf8");
      if (!new RegExp(`\\bid="${frag.replace(/[^\w-]/g, "")}"`).test(html)) fail(`features (${locale})`, `${f.id} links to #${frag}, which is not an id on ${path}`);
    }
    if (index && !index.html.includes(`href="${f.href}"`)) fail(`features (${locale})`, `${f.id} is missing from the /features/ page`);
  }
}

// Figures Basis has not verified (data/reported.ts): each one is on its own phone's page, labelled, in both
// languages, and its spec-database address is in no other built file: no other page, no data file, no script.
// (Test articles are left out of that last part: a review site's page may also be cited as an ordinary source.)
const { reported } = await import("../data/reported.ts");
const { reportedText } = await import("../lib/reported.ts");
const escaped = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#x27;");
let unproven = 0;
for (const [slug, figures] of Object.entries(reported))
  for (const prefix of ["", "/ar"]) {
    const at = `${prefix}/phones/${slug}/`;
    const lines = [...(pages.get(at)?.html ?? "").matchAll(/<span class="unproven">([\s\S]*?)<\/a>([\s\S]*?)<\/span>/g)];
    for (const [key, figure] of Object.entries(figures)) {
      // By value as well as link: one database page is the source of several figures on a phone.
      const value = reportedText(prefix ? "ar" : "en", key as Parameters<typeof reportedText>[1], figure.value);
      const line = lines.find((m) => m[1].includes(`href="${escaped(figure.url)}"`) && m[1].includes(`<b><bdi>${escaped(value)}</bdi></b>`));
      if (!line) fail(at, `the unverified ${key} figure from ${figure.by} is not shown`);
      else if (!line[0].includes(prefix ? (figure.kind === "test" ? "لم\u00a0يتحقق\u00a0منه Basis" : "غير\u00a0مؤكد") : "not\u00a0verified")) fail(at, `the ${key} figure from ${figure.by} has no "not verified" label`);
      else unproven++;
    }
  }
const allowed = Object.keys(reported).flatMap((slug) => [`phones/${slug}/`, `ar/phones/${slug}/`]);
const databaseUrls = Object.values(reported).flatMap((figures) => Object.values(figures).filter((x) => x.kind === "database").map((x) => x.url));
const databaseUrl = new RegExp(`(?:${[...new Set(databaseUrls)].map((u) => u.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&")).join("|")})(?![\\w-])`);
(function scan(dir: string, base: string) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    const rel = base + f;
    if (statSync(p).isDirectory()) scan(p, `${rel}/`);
    else if (/\.(html|txt|js|json|xml|css)$/.test(f) && !allowed.some((a) => rel.startsWith(a) || rel.startsWith(`${a.slice(0, -1)}.`))) {
      const text = readFileSync(p, "utf8");
      if (databaseUrl.test(text) || text.includes('class="unproven"')) fail(rel, "carries a figure Basis has not verified");
    }
  }
})(OUT, "");

if (problems.length) {
  console.error(`✗ Built site SEO: ${problems.length} problem(s)`);
  for (const p of problems.slice(0, 60)) console.error(`  - ${p}`);
  if (problems.length > 60) console.error(`  … and ${problems.length - 60} more`);
  process.exit(1);
}
console.log(`✓ Built site SEO: ${pages.size} pages (one h1, canonical, hreflang pairs, JSON-LD) and ${urls.length} sitemap URLs on ${ORIGIN}; ${featureLinks} feature links resolve; ${unproven} unverified figures shown with their label, none elsewhere`);
