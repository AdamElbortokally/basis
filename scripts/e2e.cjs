// Headless test of the static export: every page × 4 widths.
const http = require("http");
const fs = require("fs");
const path = require("path");
const { chromium: pw } = require("playwright");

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
  // Uses Playwright's own Chromium; set CHROMIUM_PATH to use another install.
  const browser = await pw.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--no-sandbox', '--disable-dev-shm-usage'], headless: true });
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
      const shoot = ["/", "/phones/", "/phones/iphone-17-pro/", "/compare/?a=galaxy-s26-ultra&b=iphone-17-pro", "/find-my-phone/", "/methodology/"];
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
  await t("homepage: sliders and text drive ONE answer, and it changes with priorities", async () => {
    if ((await page.locator("#matcher .match-result").count()) !== 0) throw new Error("second, separate result panel still present");
    await page.click("#matcher .fine-tune summary");
    const groups = page.locator('#matcher [role="radiogroup"]');
    const best = () => page.locator("#matcher .need-best h3 a").innerText();
    await groups.nth(0).locator('[role="radio"]').nth(3).click(); // photography: most important
    const photoPick = await best();
    await groups.nth(0).locator('[role="radio"]').nth(0).click(); // photography off
    await groups.nth(2).locator('[role="radio"]').nth(3).click(); // gaming: most important
    const gamePick = await best();
    if (photoPick === gamePick) throw new Error(`answer stuck on ${photoPick} after changing priorities`);
    await groups.nth(6).locator('[role="radio"]').nth(2).click(); // AI important
    const txt = await page.locator("#matcher .need-best").innerText();
    if (!/% fit/.test(txt)) throw new Error("no fit shown");
    if (!/AI isn’t measured for any phone yet/.test(txt)) throw new Error("AI unscored notice missing: " + txt.slice(0, 300));
    if ((await page.locator("#matcher .need-runners a").count()) !== 2) throw new Error("expected 2 next-best phones");
  });
  await t("typing then changing a slider updates the same answer", async () => {
    await page.fill("#matcher #need-input", "best camera phone");
    await page.press("#matcher #need-input", "Enter");
    await page.waitForTimeout(200);
    const before = await page.locator("#matcher .need-best h3 a").innerText();
    const groups = page.locator('#matcher [role="radiogroup"]');
    await groups.nth(0).locator('[role="radio"]').nth(0).click(); // photography off
    await groups.nth(3).locator('[role="radio"]').nth(3).click(); // battery most important
    const after = await page.locator("#matcher .need-best h3 a").innerText();
    if (before === after) throw new Error(`answer didn't follow the sliders (${before})`);
  });
  await t("consequence card toggles", async () => {
    const b = page.locator(".cq button").nth(1); await b.click();
    if ((await b.getAttribute("aria-expanded")) !== "true") throw new Error("not expanded");
  });

  await page.goto(base + "/phones/", { waitUntil: "networkidle" });
  await t("library search + filters", async () => {
    await page.fill('input[type="search"]', "pixel");
    const n = await page.locator(".card").count(); if (n !== 4) throw new Error(`expected 4 pixels, got ${n}`);
    await page.fill('input[type="search"]', "");
    await page.selectOption("select >> nth=0", "Apple");
    const m = await page.locator(".card").count(); if (m !== 4) throw new Error(`expected 4 Apple, got ${m}`);
    await page.selectOption("select >> nth=1", "varies");
    if ((await page.locator(".empty").count()) !== 1) throw new Error("expected empty state");
  });

  await page.goto(base + "/compare/", { waitUntil: "networkidle" });
  await t("live compare: any two phones, instantly, with shareable address", async () => {
    await page.selectOption(".compare-picker.live select >> nth=0", "oneplus-15");
    await page.selectOption(".compare-picker.live select >> nth=1", "pixel-10-pro");
    const h = await page.locator(".live-compare .cmp-title").innerText();
    if (!/OnePlus 15/.test(h) || !/Pixel 10 Pro/.test(h)) throw new Error("live comparison did not update: " + h);
    if (!/a=oneplus-15/.test(page.url()) || !/b=pixel-10-pro/.test(page.url())) throw new Error("address not updated: " + page.url());
    if ((await page.locator(".live-compare article.q").count()) < 8) throw new Error("questions missing");
    await page.click(".compare-picker.live .swap");
    const h2 = await page.locator(".live-compare .cmp-title").innerText();
    if (!/^Pixel 10 Pro/.test(h2.trim())) throw new Error("swap failed: " + h2);
    await page.selectOption(".compare-picker.live select >> nth=1", "pixel-10-pro");
    if (!(await page.locator("text=Choose two different phones").isVisible())) throw new Error("same-phone message missing");
  });
  await page.goto(base + "/compare/?a=xiaomi-17-ultra&b=galaxy-s26", { waitUntil: "networkidle" });
  await t("live compare reads a shared address", async () => {
    const h = await page.locator(".live-compare .cmp-title").innerText();
    if (!/Xiaomi 17 Ultra/.test(h) || !/Galaxy S26/.test(h)) throw new Error("shared address ignored: " + h);
    await page.click(".permalink a");
    await page.waitForURL(/\/compare\/galaxy-s26-vs-xiaomi-17-ultra\//);
  });
  await t("picker on a comparison page goes to the right page (not a broken nested address)", async () => {
    await page.selectOption("form.compare-picker select >> nth=0", "oneplus-15");
    await page.selectOption("form.compare-picker select >> nth=1", "iphone-17-pro");
    await page.click("form.compare-picker button.btn");
    await page.waitForURL(/\/compare\/iphone-17-pro-vs-oneplus-15\/$/);
    if (/404|not found/i.test(await page.title())) throw new Error("landed on 404");
  });

  await page.goto(base + "/find-my-phone/", { waitUntil: "networkidle" });
  await t("describe box answers inline, in the visitor's words, as they type", async () => {
    await page.fill("#need-input", "Mostly gaming, budget under $900, Android");
    await page.waitForSelector(".need-best h3 a", { timeout: 4000 });
    const card = await page.locator(".need-best").innerText();
    if (!/% fit/.test(card)) throw new Error("no fit in answer: " + card.slice(0, 120));
    if (/iPhone/.test(card)) throw new Error("iPhone suggested despite Android");
    if (!/You said “[^”]*gaming[^”]*”/.test(card)) throw new Error("answer doesn't use the visitor's words: " + card.slice(0, 200));
    await page.evaluate(() => document.querySelectorAll(".need-how, .need-formula").forEach((d) => d.setAttribute("open", "")));
    const how = await page.locator(".need-how").innerText();
    if (!/\$900/.test(how)) throw new Error("reading not shown: " + how.slice(0, 200));
    const formula = await page.locator(".need-formula").innerText();
    if (!/Left out/.test(formula)) throw new Error("left-out list not shown: " + formula.slice(0, 200));
  });
  await t("describe box asks a follow-up and understands EGP", async () => {
    await page.fill("#need-input", "my battery dies by 3pm");
    await page.waitForSelector(".need-followup .chip", { timeout: 4000 });
    if (!/budget/i.test(await page.locator(".need-followup").innerText())) throw new Error("no budget follow-up");
    await page.click(".need-followup .chip >> text=Under 30,000 EGP");
    await page.waitForTimeout(300);
    await page.evaluate(() => document.querySelector(".need-how")?.setAttribute("open", ""));
    const how = await page.locator(".need-how").innerText();
    if (!/Egyptian pounds/.test(how)) throw new Error("EGP not converted: " + how.slice(0, 200));
  });
  await t("describe box handles nonsense politely", async () => {
    await page.fill("#need-input", "hello");
    await page.press("#need-input", "Enter");
    if (!(await page.locator("text=Tell me a bit more").isVisible())) throw new Error("no follow-up for nonsense");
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
