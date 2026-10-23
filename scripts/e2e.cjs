// Headless test of the static export: every page × 4 widths.
const http = require("http");
const fs = require("fs");
const path = require("path");
const { chromium: pw } = require("playwright");
const sparticuz = require("@sparticuz/chromium");

const OUT = path.join(__dirname, "..", "out");
const SHOTS = path.join(__dirname, "shots");
fs.mkdirSync(SHOTS, { recursive: true });
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".xml": "application/xml", ".txt": "text/plain", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".json": "application/json", ".ico": "image/x-icon" };

const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split("?")[0]);
  let f = path.join(OUT, p);
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html");
  if (!fs.existsSync(f)) { res.writeHead(404, { "content-type": "text/html" }); return res.end(fs.readFileSync(path.join(OUT, "404.html"))); }
  res.writeHead(200, { "content-type": TYPES[path.extname(f)] || "application/octet-stream" });
  res.end(fs.readFileSync(f));
});

(async () => {
  await new Promise((r) => server.listen(4173, r));
  const base = "http://localhost:4173";
  const sitemap = fs.readFileSync(path.join(OUT, "sitemap.xml"), "utf8");
  const paths = [...sitemap.matchAll(/<loc>[^<]*?(\/[^<]*)<\/loc>/g)].map((m) => m[1].replace(/^\/\/[^/]+/, ""));
  const pages = paths.map((p) => p.replace(/^https?:\/\/[^/]+/, ""));
  const browser = await pw.launch({ executablePath: await sparticuz.executablePath(), args: ['--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--no-zygote','--use-angle=swiftshader'], headless: true });
  const widths = [375, 768, 1024, 1440];
  const problems = [];
  const titles = new Map();
  const descs = new Map();
  let checks = 0;
  for (const w of widths) {
    const ctx = await browser.newContext({ viewport: { width: w, height: 900 } });
    for (const p of pages) {
      const page = await ctx.newPage();
      const errs = [];
      page.on("console", (m) => m.type() === "error" && !/fonts\.(googleapis|gstatic)/.test(m.text()) && !/ERR_TUNNEL|net::ERR/.test(m.text()) && errs.push(m.text()));
      page.on("pageerror", (e) => errs.push("pageerror: " + e.message));
      page.on("requestfailed", (r) => r.url().startsWith(base) && !/ERR_ABORTED/.test(r.failure()?.errorText || "") && errs.push("failed: " + r.url() + " " + r.failure()?.errorText));
      page.on("response", (r) => r.url().startsWith(base) && r.status() >= 400 && errs.push(`${r.status()}: ${r.url()}`));
      await page.goto(base + p, { waitUntil: "networkidle" }).catch((e) => errs.push("goto " + e.message));
      const info = await page.evaluate(() => ({
        overflow: document.documentElement.scrollWidth - window.innerWidth,
        h1: document.querySelectorAll("h1").length,
        title: document.title,
        desc: document.querySelector('meta[name="description"]')?.content || "",
        og: !!document.querySelector('meta[property="og:title"]'),
        canonical: document.querySelector('link[rel="canonical"]')?.href || "",
        wide: [...document.querySelectorAll("body *")].filter((el) => {
          const r = el.getBoundingClientRect();
          if (r.right <= window.innerWidth + 1 || r.width === 0) return false;
          let a = el.parentElement; while (a) { const s = getComputedStyle(a); if (s.overflowX === "auto" || s.overflowX === "scroll" || s.overflowX === "hidden") return false; a = a.parentElement; }
          return true;
        }).slice(0, 3).map((el) => el.tagName + "." + el.className),
        jsonld: document.querySelectorAll('script[type="application/ld+json"]').length,
      }));
      checks++;
      if (info.overflow > 0) problems.push(`[${w}] ${p} horizontal overflow ${info.overflow}px: ${info.wide.join(", ")}`);
      if (info.h1 !== 1) problems.push(`[${w}] ${p} has ${info.h1} h1`);
      if (!info.og) problems.push(`[${w}] ${p} missing og:title`);
      if (!info.canonical) problems.push(`[${w}] ${p} missing canonical`);
      if (p.startsWith("/phones/") && p !== "/phones/" && info.jsonld !== 1) problems.push(`${p} missing JSON-LD`);
      for (const e of errs) problems.push(`[${w}] ${p} ${e}`);
      if (w === 1440) {
        if (titles.has(info.title)) problems.push(`duplicate title "${info.title}" on ${p} and ${titles.get(info.title)}`);
        titles.set(info.title, p);
        if (descs.has(info.desc)) problems.push(`duplicate description on ${p} and ${descs.get(info.desc)}`);
        descs.set(info.desc, p);
      }
      const shoot = ["/", "/phones/", "/phones/iphone-17-pro/", "/compare/iphone-17-pro-vs-galaxy-s26-ultra/", "/find-my-phone/", "/methodology/"];
      if (shoot.includes(p) && (w === 375 || w === 1440)) await page.screenshot({ path: path.join(SHOTS, `${w}${p.replace(/\//g, "_") || "_home"}.png`), fullPage: true });
      await page.close();
    }
    await ctx.close();
  }

  // Interaction tests
  const ctx = await browser.newContext({ viewport: { width: 1024, height: 900 } });
  const page = await ctx.newPage();
  const ierrs = [];
  page.on("pageerror", (e) => ierrs.push(e.message));
  const t = async (name, fn) => { try { await fn(); console.log("✓", name); } catch (e) { problems.push(`interaction "${name}": ${e.message.split("\n")[0]}`); } };

  await page.goto(base + "/phones/iphone-17-pro/", { waitUntil: "networkidle" });
  await t("score tooltip opens by keyboard and closes on Escape", async () => {
    const btn = page.locator(".score-grid .tip-trigger").first();
    await btn.focus(); await page.keyboard.press("Enter");
    const pop = page.locator(".score-grid .tip-pop").first();
    if (!(await pop.isVisible())) throw new Error("tooltip not visible");
    const txt = await pop.innerText(); if (!/weighted average|not scored/.test(txt)) throw new Error("unexpected text " + txt);
    await page.keyboard.press("Escape"); if (await pop.isVisible()) throw new Error("did not close");
  });
  await t("glossary term tooltip opens on tap", async () => {
    const term = page.locator(".use-body .reasoning .tip-trigger:not(.plain)").first();
    await term.click(); const pop = term.locator("xpath=following-sibling::span[contains(@class,'tip-pop')]");
    if (!(await pop.isVisible())) throw new Error("term pop hidden");
    await page.keyboard.press("Escape");
  });
  await t("evidence table opens and shows calc panel", async () => {
    await page.locator("#photography summary").click();
    if (!(await page.locator("#photography .calc code").isVisible())) throw new Error("calc not visible");
  });
  await t("fit picker computes a % with keyboard", async () => {
    const radio = page.locator('#fit [role="radiogroup"]').first().locator('[role="radio"]').first();
    await radio.focus(); await page.keyboard.press("ArrowRight"); await page.keyboard.press("ArrowRight"); await page.keyboard.press("ArrowRight");
    const txt = await page.locator("#fit .match-result").innerText();
    if (!/\d+% fit/.test(txt)) throw new Error("no fit shown: " + txt.slice(0, 80));
  });

  await page.goto(base + "/", { waitUntil: "networkidle" });
  await t("homepage matcher ranks phones and flags AI as unscored", async () => {
    const groups = page.locator('#matcher [role="radiogroup"]');
    await groups.nth(0).locator('[role="radio"]').nth(3).click(); // photography most
    await groups.nth(6).locator('[role="radio"]').nth(2).click(); // AI important
    const txt = await page.locator("#matcher .match-result").innerText();
    if (!/Best match/i.test(txt) || !/% fit/.test(txt)) throw new Error("no best match");
    if (!/AI/.test(txt) || !/left out of the fit/.test(txt)) throw new Error("AI unscored notice missing");
    if ((await page.locator("#matcher .runners a").count()) !== 3) throw new Error("expected 3 next matches");
  });
  await t("consequence card toggles", async () => {
    const b = page.locator(".cq button").nth(1); await b.click();
    if ((await b.getAttribute("aria-expanded")) !== "true") throw new Error("not expanded");
  });

  await page.goto(base + "/phones/", { waitUntil: "networkidle" });
  await t("library search + filters", async () => {
    await page.fill('input[type="search"]', "pixel");
    const n = await page.locator(".card").count(); if (n !== 2) throw new Error(`expected 2 pixels, got ${n}`);
    await page.fill('input[type="search"]', "");
    await page.selectOption("select >> nth=0", "Apple");
    const m = await page.locator(".card").count(); if (m !== 2) throw new Error(`expected 2 Apple, got ${m}`);
    await page.selectOption("select >> nth=1", "varies");
    if ((await page.locator(".empty").count()) !== 1) throw new Error("expected empty state");
  });

  await page.goto(base + "/compare/", { waitUntil: "networkidle" });
  await t("compare picker navigates", async () => {
    await page.selectOption("select >> nth=0", "oneplus-15");
    await page.selectOption("select >> nth=1", "iphone-17-pro");
    await page.click("button.btn");
    await page.waitForURL(/\/compare\/iphone-17-pro-vs-oneplus-15\//);
  });

  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto(base + "/methodology/", { waitUntil: "networkidle" });
  await t("mobile menu opens", async () => {
    await page.click(".menu-button");
    if (!(await page.locator("#main-nav").isVisible())) throw new Error("nav hidden");
  });
  for (const e of ierrs) problems.push("interaction pageerror: " + e);

  await browser.close();
  server.close();
  console.log(`\nPages: ${pages.length} × ${widths.length} widths = ${checks} loads`);
  if (problems.length) { console.log(`\n${problems.length} problem(s):`); for (const p of [...new Set(problems)]) console.log(" - " + p); process.exit(1); }
  console.log("No problems found.");
})();
