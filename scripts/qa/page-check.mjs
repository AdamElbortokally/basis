// Page checker: real viewport emulation in headless Chrome over the DevTools protocol, with no dependencies
// (Node 22+ has fetch and WebSocket; Chrome is the installed Google Chrome). For every path × width it reports
// horizontal overflow (with the elements that cause it), console errors, uncaught exceptions and failed requests,
// and can save a screenshot.
//
// Why not `chrome --headless --screenshot --window-size=390,…`: Chrome keeps a minimum window width of about
// 500px, so a "390px" screenshot is really a 500px layout cropped, which looks like overflow and isn't.
//
// Usage:
//   node scripts/qa/page-check.mjs --base http://localhost:4173 --widths 390,820,1440 --theme light|dark|navy \
//     [--shots out-dir] [--locale-country EG] [--max-height 3200] [--probe "<js expression>"] /path/ /other/path/ ...
// Serve a build first, e.g. `npx --yes serve out -l 4173` (pick a free port), or point --base at the live site.
// Exit code is 1 when any page does not load, overflows, logs an error or a request fails (4xx/5xx), else 0.
import { spawn } from "node:child_process";
import { mkdtempSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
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
const base = opt("base", "http://localhost:4173").replace(/\/$/, "");
const widths = opt("widths", "390,820,1440").split(",").map(Number);
const theme = opt("theme", "light");
const shotsDir = opt("shots", null);
const country = opt("locale-country", null);
const maxHeight = Number(opt("max-height", "3200"));
const extraProbe = opt("probe", null); // a JS expression run on every page; its JSON result is printed
const paths = args.length ? args : ["/"];
if (!["light", "dark", "navy"].includes(theme)) throw new Error("--theme must be light, dark or navy");
if (shotsDir) mkdirSync(shotsDir, { recursive: true });

const CHROME = process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const port = 9300 + Math.floor(Math.random() * 600);
const profile = mkdtempSync(join(tmpdir(), "basis-qa-"));
const proc = spawn(CHROME, ["--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, "--no-first-run", "--no-default-browser-check", "--hide-scrollbars", "about:blank"], { stdio: "ignore" });
// However this ends, crash included, close Chrome and delete its profile (tens of MB a run). Chrome needs a moment to let go of its files.
process.on("exit", () => {
  proc.kill();
  try {
    rmSync(profile, { recursive: true, force: true, maxRetries: 20, retryDelay: 250 });
  } catch (e) {
    console.error(`Could not delete ${profile}: ${e.message}`);
  }
});
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => process.exit(130));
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
for (const domain of ["Page", "Runtime", "Log", "Network"]) await send(`${domain}.enable`);
// The device setting decides Paper vs Dark when nothing is saved; Navy has to be saved like a visitor would.
await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: theme === "light" ? "light" : "dark" }] });
const seed = [`localStorage.setItem("basis-theme", ${JSON.stringify(theme)})`, country ? `localStorage.setItem("basis-country", ${JSON.stringify(country)})` : ""].filter(Boolean).join(";");
await send("Page.addScriptToEvaluateOnNewDocument", { source: `try{${seed}}catch(e){}` });

const PROBE = `(() => {
  const W = innerWidth, sw = document.documentElement.scrollWidth, out = [];
  if (sw > W + 1) for (const el of document.querySelectorAll("body *")) {
    const r = el.getBoundingClientRect();
    if (!(r.width > 0 && r.height > 0 && (r.right > W + 1 || r.left < -1))) continue;
    let contained = false;
    for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) if (/(hidden|clip|auto|scroll)/.test(getComputedStyle(p).overflowX)) { contained = true; break; }
    if (contained) continue;
    out.push(el.tagName.toLowerCase() + (el.id ? "#" + el.id : "") + (typeof el.className === "string" && el.className.trim() ? "." + el.className.trim().split(/\\s+/).slice(0, 2).join(".") : "") + " [" + Math.round(r.left) + "→" + Math.round(r.right) + "]");
    if (out.length >= 6) break;
  }
  return JSON.stringify({ W, sw, h: document.documentElement.scrollHeight, out, theme: document.documentElement.dataset.theme || "", mode: document.querySelector("[data-mode]")?.getAttribute("data-mode") || "" });
})()`;

let failures = 0;
for (const path of paths) {
  for (const w of widths) {
    const h = w < 600 ? 844 : w < 1000 ? 1180 : 900;
    await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: w < 1000 });
    events = [];
    const { errorText } = await send("Page.navigate", { url: base + path });
    for (let i = 0; i < 75 && !events.some((e) => e.method === "Page.loadEventFired"); i++) await sleep(200);
    await sleep(2500);
    const probe = JSON.parse((await send("Runtime.evaluate", { expression: PROBE, returnByValue: true })).result.value);
    const problems = [
      // Without this a page that never opened (server down, bad address) is Chrome's own error page, which looks "ok".
      ...(errorText ? [`DID NOT LOAD ${base + path}: ${errorText}`] : []),
      ...events.filter((e) => e.method === "Runtime.exceptionThrown").map((e) => "exception: " + (e.params.exceptionDetails.exception?.description || e.params.exceptionDetails.text || "")),
      ...events.filter((e) => e.method === "Runtime.consoleAPICalled" && e.params.type === "error").map((e) => "console.error: " + e.params.args.map((a) => a.value ?? a.description).join(" ")),
      ...events.filter((e) => e.method === "Network.responseReceived" && e.params.response.status >= 400).map((e) => `HTTP ${e.params.response.status} ${e.params.response.url}`),
    ].map((s) => s.split("\n")[0].slice(0, 200));
    const overflow = probe.sw > probe.W + 1;
    if (overflow || problems.length) failures++;
    console.log(
      `${String(w).padStart(4)} ${theme.padEnd(5)} ${path.padEnd(46)} ${overflow ? `OVERFLOW ${probe.sw}>${probe.W} ${probe.out.join(" | ")}` : errorText ? "FAILED" : "ok"}` +
        (problems.length ? `  PROBLEMS: ${[...new Set(problems)].join(" || ")}` : "") +
        (probe.theme !== theme ? `  (page theme: ${probe.theme})` : "") +
        (probe.mode ? `  tour=${probe.mode}` : ""),
    );
    if (extraProbe) {
      const r = await send("Runtime.evaluate", { expression: extraProbe, returnByValue: true });
      console.log(`     probe: ${JSON.stringify(r.result.value ?? r.exceptionDetails?.text ?? null)}`);
    }
    if (shotsDir) {
      const shot = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: true, clip: { x: 0, y: 0, width: w, height: Math.min(probe.h, maxHeight), scale: 1 } });
      writeFileSync(join(shotsDir, `${path.replace(/[/\\?*:"<>|&=]+/g, "_").replace(/^_|_$/g, "") || "home"}-${w}-${theme}.png`), Buffer.from(shot.data, "base64"));
    }
  }
}
ws.close();
process.exit(failures ? 1 : 0);
