// Accessibility check: runs axe-core in headless Chrome over the DevTools protocol at a real viewport, in a
// chosen theme, and lists the violations per page (rule, impact, how many elements, a few examples).
// Same connection code as scripts/qa/page-check.mjs; no dependencies.
//
// axe-core is a dev tool only and is never shipped or committed: download it once into the git-ignored
// scripts/shots/ folder, e.g.
//   curl -sSfL -o scripts/shots/axe.min.js https://cdn.jsdelivr.net/npm/axe-core@4.10.2/axe.min.js
//
// Usage:
//   node scripts/qa/axe-check.mjs --base http://localhost:4173 --width 1440 --theme light|dark|navy \
//     [--axe scripts/shots/axe.min.js] [--open-details] [--fail-on serious] [--json out.json] /path/ /other/path/ ...
// --open-details opens every <details> first, so the evidence tables inside them are checked too.
// Exit code is 1 when a page has a violation at or above --fail-on (default: serious), else 0.
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  if (i < 0) return fallback;
  const v = args[i + 1];
  args.splice(i, 2);
  return v;
};
const flag = (name) => {
  const i = args.indexOf(`--${name}`);
  if (i < 0) return false;
  args.splice(i, 1);
  return true;
};
const base = opt("base", "http://localhost:4173").replace(/\/$/, "");
const width = Number(opt("width", "1440"));
const theme = opt("theme", "light");
const axePath = opt("axe", "scripts/shots/axe.min.js");
const failOn = opt("fail-on", "serious");
const jsonOut = opt("json", null);
const openDetails = flag("open-details");
const paths = args.length ? args : ["/"];
const IMPACTS = ["minor", "moderate", "serious", "critical"];
if (!["light", "dark", "navy"].includes(theme)) throw new Error("--theme must be light, dark or navy");
if (!IMPACTS.includes(failOn)) throw new Error(`--fail-on must be one of ${IMPACTS.join(", ")}`);
if (!existsSync(axePath)) {
  console.error(`axe-core not found at ${axePath}. Download it first:\n  curl -sSfL -o ${axePath} https://cdn.jsdelivr.net/npm/axe-core@4.10.2/axe.min.js`);
  process.exit(2);
}
const AXE = readFileSync(axePath, "utf8");

const CHROME = process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const port = 9300 + Math.floor(Math.random() * 600);
const proc = spawn(CHROME, ["--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), "basis-axe-"))}`, "--no-first-run", "--no-default-browser-check", "--hide-scrollbars", "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function json(path) {
  for (let i = 0; i < 75; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${port}${path}`);
      if (r.ok) return r.json();
    } catch {}
    await sleep(200);
  }
  throw new Error("Chrome did not start (set CHROME_PATH if it is not in /Applications)");
}
await json("/json/version");
const target = (await json("/json/list")).find((t) => t.type === "page");
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener("open", r, { once: true }));
let seq = 0;
const pending = new Map();
let events = [];
ws.addEventListener("message", (m) => {
  const d = JSON.parse(m.data);
  if (d.id && pending.has(d.id)) {
    const { res, rej } = pending.get(d.id);
    pending.delete(d.id);
    d.error ? rej(new Error(d.error.message)) : res(d.result);
  } else events.push(d);
});
const send = (method, params = {}) =>
  new Promise((res, rej) => {
    const i = ++seq;
    pending.set(i, { res, rej });
    ws.send(JSON.stringify({ id: i, method, params }));
  });
for (const domain of ["Page", "Runtime"]) await send(`${domain}.enable`);
// The device setting decides Paper vs Dark when nothing is saved; Navy has to be saved like a visitor would.
await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: theme === "light" ? "light" : "dark" }] });
await send("Page.addScriptToEvaluateOnNewDocument", { source: `try{localStorage.setItem("basis-theme", ${JSON.stringify(theme)})}catch(e){}` });
await send("Emulation.setDeviceMetricsOverride", { width, height: width < 600 ? 844 : width < 1000 ? 1180 : 900, deviceScaleFactor: 1, mobile: width < 1000 });

const evaluate = async (expression) => {
  const r = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
  return r.result.value;
};

const RUN = `(async () => {
  ${openDetails ? 'document.querySelectorAll("details").forEach((d) => (d.open = true));' : ""}
  await document.fonts.ready;
  const r = await axe.run(document, { resultTypes: ["violations"], runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"] } });
  return JSON.stringify(r.violations.map((v) => ({ id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.length, examples: v.nodes.slice(0, 3).map((n) => ({ target: n.target.join(" "), html: n.html.slice(0, 160), why: (n.failureSummary || "").split("\\n").slice(1, 2).join(" ").trim().slice(0, 200) })) })));
})()`;

const report = [];
let failures = 0;
for (const path of paths) {
  events = [];
  await send("Page.navigate", { url: base + path });
  for (let i = 0; i < 75 && !events.some((e) => e.method === "Page.loadEventFired"); i++) await sleep(200);
  await sleep(2000);
  await evaluate(AXE + ";true");
  const violations = JSON.parse(await evaluate(RUN));
  violations.sort((a, b) => IMPACTS.indexOf(b.impact) - IMPACTS.indexOf(a.impact));
  const bad = violations.filter((v) => IMPACTS.indexOf(v.impact) >= IMPACTS.indexOf(failOn));
  if (bad.length) failures++;
  const tally = IMPACTS.slice()
    .reverse()
    .map((i) => `${i} ${violations.filter((v) => v.impact === i).length}`)
    .join(", ");
  console.log(`${String(width).padStart(4)} ${theme.padEnd(5)} ${path.padEnd(46)} ${violations.length ? tally : "no violations"}`);
  for (const v of violations) {
    console.log(`     [${v.impact}] ${v.id} × ${v.nodes}: ${v.help}`);
    for (const e of v.examples) console.log(`        ${e.target}  ${e.why ? `— ${e.why}` : ""}\n          ${e.html}`);
  }
  report.push({ path, width, theme, violations });
}
if (jsonOut) writeFileSync(jsonOut, JSON.stringify(report, null, 2));
ws.close();
proc.kill();
process.exit(failures ? 1 : 0);
