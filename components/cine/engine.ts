// @ts-nocheck — a port of Adam's standalone WebGL prototype (Basis (1).html), kept close to the original and
// loosely typed on purpose. It runs inside the sticky stage of the home page's .cine section:
//   - scroll progress is measured through that section (0 at the top of the stage, 1 at the end);
//   - the stage is a sticky box, so it sizes itself from the stage element, not the window;
//   - it only renders while the section is on screen, and cleans up everything when it stops;
//   - text drawn on canvases follows the page direction, so Arabic reads right to left.
// three.js is pinned at 0.128.0 (what the prototype was built on) and bundled, never loaded from a CDN.
//
// Performance (measured on a 10-core Mac at 1710x981, retina: 23 fps before, a steady 60 after):
//   - no multisampled render targets. A 4x half-float target at retina size was the whole problem; edges are smoothed
//     by an FXAA pass at the end instead, and the screen buffer itself is not multisampled when the composer is used;
//   - the pixel ratio is capped at 2 (1.75 on touch screens), the far plane sits just past where the fog is solid,
//     and particles near the lens are clamped so a speck cannot grow into a huge additive quad;
//   - shaders and textures are warmed up once at start instead of stuttering when each scene first appears;
//   - easing is in milliseconds, not per frame, so motion feels the same at any frame rate; drawing is capped (~60/s on a 120 Hz screen);
//   - scroll geometry is measured on resize, not on every scroll event;
//   - on a device that can't keep up it steps down: resolution first, then bloom, then particles and grid, then 30 fps.
//
// Themes: the stage has three palettes (light = Paper, dark, navy; PAL below, the one place they are defined). The active one
// follows <html data-theme>, which the early script in <head> sets before paint and the theme dots / system scheme change later.
// A change is tweened over ~400 ms by swapping uniforms (fog, lights, particles, grid, bloom, grade) on the existing scene; only
// the few themed canvas textures (cards, lock screen, labels) are redrawn, one per frame. The CSS side is the block at the end of app/themes.css.
// Light has no bloom, no additive glow (soft contact shadows instead), and the grade's filmic curve is bypassed (uTone 0) so the
// stage background equals the page's paper exactly.
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { FXAAShader } from "three/examples/jsm/shaders/FXAAShader.js";

export interface StageConfig {
  rtl: boolean;
  layers: { n: string; k: string; v: string }[];
  steps: { n: string; d: string }[];
  /** The phones whose bars grow in the matcher scene. */
  demo: { name: string }[];
  /** Phone names shown in the final ring. */
  ring: string[];
  /** Updated by the page as the visitor picks priorities; read every frame. */
  shared: { scores: number[]; best: number };
  text: { question: string; lock: string; swipe: string };
}

/** Starts the stage. Resolves to a function that stops it, or null if WebGL is unavailable (the page then stays static).
 *  The scene is built in a few pieces with a pause between them (see breathe), so building it never holds the page
 *  in one long task. */
export async function startStage(root: HTMLElement, cfg: StageConfig): Promise<(() => void) | null> {
  const $ = (s: string) => root.querySelector(s) as HTMLElement;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const sm = (a: number, b: number, x: number) => {
    const t = clamp((x - a) / (b - a));
    return t * t * (3 - 2 * t);
  };
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
  const win = (p: number, a: number, b: number, f = 0.025) => clamp(Math.min((p - a) / f, (b - p) / f));
  const dir = cfg.rtl ? -1 : 1;
  const cleanups: (() => void)[] = [];
  let stopped = false;
  /* Lets the browser handle input and paint between pieces of the build. Only listeners that use what is already
     built are added before a pause; the ones that need the whole scene (resize, theme) come after the last one. */
  const breathe = () => {
    const s = (window as any).scheduler;
    return s && typeof s.yield === "function" ? s.yield() : new Promise((r) => setTimeout(r, 0));
  };
  let markBuilt: () => void = () => {};
  const built = new Promise<void>((r) => (markBuilt = r));
  const on = (target: any, type: string, fn: any, opts?: any) => {
    target.addEventListener(type, fn, opts);
    cleanups.push(() => target.removeEventListener(type, fn, opts));
  };

  const stageEl = $('[data-cn="stage"]');
  const canvas = $('[data-cn="gl"]') as unknown as HTMLCanvasElement;
  const LAYERS = cfg.layers;
  const STEPS = cfg.steps;
  const DEMO = cfg.demo;
  const PHONES = cfg.ring;
  const shared = cfg.shared;

  /* fonts: the canvases use the same faces as the page (CSS custom properties resolve to next/font's names) */
  const cs = getComputedStyle(root);
  const FD = cs.getPropertyValue("--f-display").trim() || "sans-serif";
  const FM = cs.getPropertyValue("--f-mono").trim() || "monospace";
  const FB = cs.getPropertyValue("--f-body").trim() || "sans-serif";

  /* scroll map: fraction of the stage where each moment happens */
  const T = {
    explodeIn: [0.11, 0.19],
    explodeOut: [0.31, 0.36],
    layerStart: 0.19,
    layerStep: 0.028,
    win: { layers: [0.16, 0.35], chain: [0.38, 0.52], match: [0.59, 0.77] },
    heroFade: 0.13,
    goFrom: 0.84,
  };
  const GO = { hero: 0, layers: 0.26, chain: 0.45, match: 0.68, go: 0.96 };

  /* ---------- scroll through the section ---------- */
  /* these only change when the page is resized, so they are measured then, not on every scroll event */
  let headCache = 0,
    rangeCache = 1;
  function measure() {
    headCache = parseFloat(getComputedStyle(stageEl).top) || 0;
    rangeCache = Math.max(1, root.offsetHeight - stageEl.offsetHeight);
  }
  const headPx = () => headCache;
  const range = () => rangeCache;
  measure();
  on(window, "resize", measure, { passive: true });
  function progress() {
    return clamp((headCache - root.getBoundingClientRect().top) / rangeCache);
  }
  function goTo(p: number) {
    const delta = root.getBoundingClientRect().top - headCache + p * rangeCache;
    window.scrollTo({ top: window.scrollY + delta, behavior: reduce ? "auto" : "smooth" });
  }
  on(root, "click", (e: any) => {
    const b = e.target.closest("[data-go]");
    if (b && GO[b.dataset.go] !== undefined) goTo(GO[b.dataset.go]);
  });
  if (coarse) $('[data-cn="hint"]').textContent = cfg.text.swipe;

  const scenes = {
    hero: $('[data-scene="hero"]'),
    layers: $('[data-scene="layers"]'),
    chain: $('[data-scene="chain"]'),
    match: $('[data-scene="match"]'),
    go: $('[data-scene="go"]'),
  };
  const layerBtns = Array.prototype.slice.call(root.querySelectorAll("[data-layer]"));
  layerBtns.forEach((b: HTMLElement, i: number) => on(b, "click", () => goTo(T.layerStart + (i + 0.5) * T.layerStep)));
  const stepLis = Array.prototype.slice.call(root.querySelectorAll("[data-step]"));
  const navBtns = Array.prototype.slice.call(root.querySelectorAll("[data-nav] button"));

  const barEl = $('[data-cn="bar"]');
  const blsEl = $('[data-cn="bls"]');
  const bls = DEMO.map(() => {
    const el = document.createElement("div");
    el.className = "cn-bl";
    el.appendChild(document.createTextNode(""));
    el.appendChild(document.createElement("b"));
    blsEl.appendChild(el);
    return el;
  });
  cleanups.push(() => bls.forEach((el) => el.remove()));
  const blText = DEMO.map(() => "");
  function syncLabels() {
    bls.forEach((el, i) => {
      const s = shared.scores[i] || 0;
      const key = s.toFixed(1);
      if (blText[i] === key) return;
      blText[i] = key;
      el.firstChild.nodeValue = DEMO[i].name;
      el.lastChild.textContent = key;
    });
  }

  let capIdx = -1;
  function setCap(i: number) {
    if (i === capIdx) return;
    capIdx = i;
    const l = LAYERS[i];
    $('[data-cn="capN"]').textContent = l.n;
    $('[data-cn="capK"]').textContent = l.k;
    $('[data-cn="capV"]').textContent = l.v;
    layerBtns.forEach((b: HTMLElement, j: number) => b.classList.toggle("on", j === i));
  }
  let stepIdx = -1;
  function setStep(i: number) {
    if (i === stepIdx) return;
    stepIdx = i;
    $('[data-cn="stepDesc"]').textContent = STEPS[i].d;
    stepLis.forEach((li: HTMLElement, j: number) => li.classList.toggle("on", j === i));
  }
  setCap(0);
  setStep(0);
  let navIdx = -1;
  function setNav(i: number) {
    if (i === navIdx) return;
    navIdx = i;
    navBtns.forEach((b: HTMLElement, j: number) => b.classList.toggle("on", j === i));
  }

  let P = progress(),
    PS = P,
    mx = 0,
    my = 0,
    smx = 0,
    smy = 0,
    lastMove = 0;
  const readScroll = () => {
    P = progress();
    lastMove = performance.now();
  };
  on(window, "scroll", readScroll, { passive: true });
  on(
    window,
    "pointermove",
    (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const r = stageEl.getBoundingClientRect();
      mx = ((e.clientX - r.left) / r.width) * 2 - 1;
      my = ((e.clientY - r.top) / r.height) * 2 - 1;
      lastMove = performance.now();
    },
    { passive: true },
  );

  const ovCache: Record<string, string> = {};
  function setStyle(el: HTMLElement, k: string, op: number) {
    const key = k + (op > 0.01 ? op.toFixed(3) : "0");
    if (ovCache[k] === key) return;
    ovCache[k] = key;
    el.style.opacity = op.toFixed(3);
    el.style.visibility = op > 0.01 ? "visible" : "hidden";
    el.style.transform = "translateY(" + ((1 - op) * 18).toFixed(1) + "px)";
  }
  function updateOverlay(p: number) {
    const W = T.win;
    setStyle(scenes.hero, "hero", clamp((T.heroFade - p) / 0.03));
    setStyle(scenes.layers, "layers", win(p, W.layers[0], W.layers[1]));
    setStyle(scenes.chain, "chain", win(p, W.chain[0], W.chain[1]));
    setStyle(scenes.match, "match", win(p, W.match[0], W.match[1]));
    setStyle(scenes.go, "go", clamp((p - T.goFrom) / 0.03));
    setNav(p < 0.14 ? 0 : p < 0.37 ? 1 : p < 0.55 ? 2 : p < 0.8 ? 3 : 4);
    barEl.style.transform = "scaleX(" + p.toFixed(4) + ")";
    setCap(clamp(Math.floor((p - T.layerStart) / T.layerStep), 0, 4));
  }

  /* ---------- quality ----------
     One tour for everyone: the same scene, effects and frame rate on every device. What adapts is only the resolution
     it is drawn at (see downgrade and upgrade), so a slow device gets a slightly softer picture instead of stutter,
     and the picture sharpens again once the device is idle. There is no Lite switch and nothing is stored. */
  const nav: any = navigator;
  const lowEnd =
    (nav.deviceMemory && nav.deviceMemory <= 4) ||
    (nav.hardwareConcurrency && nav.hardwareConcurrency <= 4) ||
    (nav.connection && nav.connection.saveData);
  const tier = 2;
  const FULL = { dpr: coarse ? 1.75 : 2, particles: coarse ? 900 : 1600, grid: true, tex: 1.5, seg: 24 };
  const QT = [null, null, FULL];
  /* Fewer particles only on devices that look low-powered; everything else is the same everywhere. */
  const Q = { ...FULL, particles: lowEnd ? Math.round(FULL.particles / 2) : FULL.particles };
  const HI = 2;
  /* The most pixels one frame may fill at the start. A retina desktop would otherwise draw about 6.7 million
     (twice the width, twice the height), which a laptop GPU cannot repeat sixty times a second with the post effects. */
  const PIXEL_BUDGET = lowEnd ? 1.8e6 : 4.2e6;
  const RES_STEPS = [1, 0.86, 0.74, 0.62, 0.52]; /* resolution ladder: each step draws fewer pixels */
  let resIdx = 0;
  const nativeDpr = () => {
    const w = stageEl.clientWidth || window.innerWidth,
      h = stageEl.clientHeight || window.innerHeight;
    const budget = Math.sqrt(PIXEL_BUDGET / Math.max(1, w * h));
    return Math.max(0.75, Math.min(window.devicePixelRatio || 1, FULL.dpr, budget) * RES_STEPS[resIdx]);
  };
  let dprNow = nativeDpr();
  const targetDpr = nativeDpr;

  /* ---------- 3D ---------- */
  let renderer = null;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
  } catch (err) {
    renderer = null;
  }
  if (!renderer) {
    cleanups.forEach((f) => f());
    return null;
  }
  renderer.setPixelRatio(dprNow);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputEncoding = THREE.sRGBEncoding;
  const SAGE = 0xa8c9a0,
    AMBER = 0xf2b36b;
  /* ---------- palettes (num = tweened numbers, col = tweened colours, ui = colours baked into canvas textures) ---------- */
  const NUM_DARK = { fogNear: 12, fogFar: 46, gridO: 0.13, keyI: 0.9, hemiI: 0.35, rimI: 0.5, fillI: 0.35, dustGlowO: 0.5, dustInkO: 0, dustAmberO: 0, halo: 1, poolGlow: 1, poolShadow: 0, bloom: 0.32, exp: 1, tone: 1, vig: 0.5, grain: 0.03, glassO: 0.12, streak: 0.16, lineK: 1 };
  const COL_DARK = { bg: 0x0a100e, sage: 0xa8c9a0, amber: 0xf2b36b, grid: 0xa8c9a0, key: 0xfff1dc, hemiSky: 0xcfe8d0, hemiGround: 0x0a100e, rim: 0xf2b36b, fill: 0xa8c9a0, dustGlow: 0xa8c9a0, dustInk: 0x2d5f4b, dustAmber: 0xb4690f, plate: 0x14201b, frame: 0x9fb4a6, glass: 0xd6eadb, shadow: 0x0a100e };
  const UI_DARK = { card: "rgba(12,22,18,.97)", edge1: "rgba(168,201,160,.6)", edge2: "rgba(242,179,107,.7)", mono: "#93a39a", head1: "#a8c9a0", head2: "#f2b36b", desc: "#c8d3ca", label: "#e8eee3", s0: "#1d3a31", s1: "#0f1f1a", s2: "#1a1610", glow: "rgba(242,179,107,.55)", lockSub: "#a8c9a0", ringEnd: "#0a100e" };
  const PAL = {
    dark: { light: false, env: "dark", num: NUM_DARK, col: COL_DARK, ui: UI_DARK },
    navy: {
      light: false,
      env: "navy",
      num: { ...NUM_DARK, dustGlowO: 0.55 },
      col: { ...COL_DARK, bg: 0x08111f, sage: 0x9ccbf0, amber: 0xf4b872, grid: 0x9ccbf0, key: 0xeaf2ff, hemiSky: 0xbcd8f5, hemiGround: 0x08111f, rim: 0xf4b872, fill: 0x9ccbf0, dustGlow: 0x9ccbf0, plate: 0x101d30, frame: 0x9fb0c4, glass: 0xcfe2f5, shadow: 0x08111f },
      ui: { ...UI_DARK, card: "rgba(9,19,36,.97)", edge1: "rgba(156,203,240,.6)", edge2: "rgba(244,184,114,.7)", mono: "#8fa3bb", head1: "#9ccbf0", head2: "#f4b872", desc: "#c3d0e0", label: "#e6edf6", s0: "#1b3556", s1: "#0d1b30", s2: "#1a1a22", glow: "rgba(244,184,114,.5)", lockSub: "#9ccbf0", ringEnd: "#08111f" },
    },
    /* Paper: pale fog equal to the page, deep green and amber edges, ink dust, contact shadows instead of glow, no bloom */
    light: {
      light: true,
      env: "light",
      num: { fogNear: 12, fogFar: 44, gridO: 0.3, keyI: 0.5, hemiI: 0.3, rimI: 0.2, fillI: 0.15, dustGlowO: 0, dustInkO: 0.5, dustAmberO: 0.55, halo: 0, poolGlow: 0, poolShadow: 1, bloom: 0, exp: 1, tone: 0, vig: 1, grain: 0.018, glassO: 0.2, streak: 0, lineK: 1.15 },
      col: { bg: 0xf5f3ed, sage: 0x184b3a, amber: 0xb4690f, grid: 0x7d8f84, key: 0xfff6ea, hemiSky: 0xffffff, hemiGround: 0xc7cfc3, rim: 0xf2b36b, fill: 0x9fb8a8, dustGlow: 0xa8c9a0, dustInk: 0x2d5f4b, dustAmber: 0xb4690f, plate: 0xdfe6dc, frame: 0x6f857a, glass: 0x9bb5a6, shadow: 0x184b3a },
      ui: { card: "rgba(253,252,248,.98)", edge1: "rgba(24,75,58,.55)", edge2: "rgba(154,82,0,.75)", mono: "#55645b", head1: "#184b3a", head2: "#9a5200", desc: "#2c3a33", label: "#14231d", s0: "#2e6b55", s1: "#184b3a", s2: "#3a2a14", glow: "rgba(242,179,107,.6)", lockSub: "#cfe8d0", ringEnd: "#0f2a21" },
    },
  };
  const themeOf = () => {
    const t = document.documentElement.dataset.theme;
    return PAL[t] ? t : "dark";
  };
  let themeName = themeOf();
  const UI = () => PAL[themeName].ui;
  const mkState = (p) => ({ num: { ...p.num }, col: Object.fromEntries(Object.keys(p.col).map((k) => [k, new THREE.Color(p.col[k])])) });
  const cur = mkState(PAL[themeName]);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(cur.col.bg);
  scene.fog = new THREE.Fog(cur.col.bg, cur.num.fogNear, cur.num.fogFar);
  const lineMats = [], /* every edge / outline: [material, base opacity, "sage" | "amber"], recoloured with the palette */
    frameMats = [],
    glowPools = [],
    shadowPools = [],
    halos = [],
    themedRedraws = [];
  const regLine = (m, base, kind) => (lineMats.push([m, base, kind]), m);
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 52); /* the fog is solid at 46, so nothing beyond is drawn */
  scene.add(camera);
  let lost = false;
  on(canvas, "webglcontextlost", (e: Event) => {
    e.preventDefault();
    lost = true;
  });
  on(canvas, "webglcontextrestored", () => {
    lost = false;
  });

  await breathe();
  /* reflections: a small studio built from a gradient dome and soft boxes */
  /* one baked studio per palette family; the others are built once the page is idle and swapped in mid-tween */
  const ENVS = {
    dark: { g: ["#3c5248", "#16221d", "#050907"], boxes: [[18, 6, -12, 10, 10, 0xffffff, 3], [4, 22, 16, 2, 6, 0xf2d9b4, 3], [10, 3, 0, -10, 8, 0xa8c9a0, 3], [5, 14, -18, 0, -8, 0xcfe8d0, 3]] },
    navy: { g: ["#34506e", "#142237", "#04070d"], boxes: [[18, 6, -12, 10, 10, 0xeaf2ff, 3], [4, 22, 16, 2, 6, 0xf4d9b4, 3], [10, 3, 0, -10, 8, 0x9ccbf0, 3], [5, 14, -18, 0, -8, 0xbcd8f5, 3]] },
    /* a bright room: soft white boxes on a pale dome, with dark flags so the metal edges keep definition */
    light: { g: ["#d4ddd3", "#8e9d92", "#39453e"], boxes: [[22, 8, -10, 10, 10, 0xffffff, 1.6], [6, 22, 16, 2, 6, 0xffffff, 1.4], [10, 3, 0, -10, 8, 0xdfe8dc, 1], [5, 16, -19, 0, -6, 0x0c1511, 1], [4, 14, 19, -2, -8, 0x0c1511, 1]] },
  };
  const envTex = {};
  function getEnv(kind) {
    if (envTex[kind]) return envTex[kind];
    const spec = ENVS[kind];
    const env = new THREE.Scene();
    const c = document.createElement("canvas");
    c.width = 4;
    c.height = 256;
    const x = c.getContext("2d");
    const g = x.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, spec.g[0]);
    g.addColorStop(0.5, spec.g[1]);
    g.addColorStop(1, spec.g[2]);
    x.fillStyle = g;
    x.fillRect(0, 0, 4, 256);
    const tex = new THREE.CanvasTexture(c);
    env.add(new THREE.Mesh(new THREE.SphereGeometry(40, 24, 12), new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide })));
    spec.boxes.forEach(function (b) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(b[0], b[1]), new THREE.MeshBasicMaterial({ color: new THREE.Color(b[5]).multiplyScalar(b[6]), side: THREE.DoubleSide }));
      m.position.set(b[2], b[3], b[4]);
      m.lookAt(0, 0, 0);
      env.add(m);
    });
    const pm = new THREE.PMREMGenerator(renderer);
    envTex[kind] = pm.fromScene(env, 0.03).texture;
    pm.dispose();
    env.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) o.material.dispose();
    });
    tex.dispose();
    return envTex[kind];
  }
  scene.environment = getEnv(PAL[themeName].env);
  await breathe();
  const key = new THREE.DirectionalLight(0xfff1dc, 0.9);
  key.position.set(3, 4, 3);
  key.target.position.set(0, 0, -10);
  camera.add(key);
  camera.add(key.target);
  const hemi = new THREE.HemisphereLight(0xcfe8d0, 0x0a100e, 0.35);
  scene.add(hemi);

  function rrShape(w, h, r) {
    const s = new THREE.Shape(),
      x = -w / 2,
      y = -h / 2;
    s.moveTo(x + r, y);
    s.lineTo(x + w - r, y);
    s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
    s.lineTo(x + w, y + h - r);
    s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
    s.lineTo(x + r, y + h);
    s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
    s.lineTo(x, y + r);
    s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
    return s;
  }
  function rrPath(c, x, y, w, h, r) {
    c.moveTo(x + r, y);
    c.lineTo(x + w - r, y);
    c.arcTo(x + w, y, x + w, y + r, r);
    c.lineTo(x + w, y + h - r);
    c.arcTo(x + w, y + h, x + w - r, y + h, r);
    c.lineTo(x + r, y + h);
    c.arcTo(x, y + h, x, y + h - r, r);
    c.lineTo(x, y + r);
    c.arcTo(x, y, x + r, y, r);
    c.closePath();
  }
  function slabGeo(w, h, r, d) {
    const g = new THREE.ExtrudeGeometry(rrShape(w, h, r), { depth: d, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2, curveSegments: Q.seg });
    g.translate(0, 0, -d / 2);
    return g;
  }
  function addEdges(mesh, op, kind) {
    const e = new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry, 28), regLine(new THREE.LineBasicMaterial({ color: SAGE, transparent: true, opacity: op }), op, kind || "sage"));
    mesh.add(e);
    return e;
  }
  const redraws = [];
  const maxAniso = renderer.capabilities.getMaxAnisotropy ? Math.min(4, renderer.capabilities.getMaxAnisotropy()) : 1;
  function canvasTex(w, h, draw, kk, themed) {
    const k = kk || Q.tex;
    const c = document.createElement("canvas");
    c.width = Math.round(w * k);
    c.height = Math.round(h * k);
    const t = new THREE.CanvasTexture(c);
    t.anisotropy = maxAniso;
    const fn = function () {
      const x = c.getContext("2d");
      x.setTransform(k, 0, 0, k, 0, 0);
      x.clearRect(0, 0, w, h);
      x.direction = cfg.rtl ? "rtl" : "ltr";
      draw(x, w, h);
      t.needsUpdate = true;
    };
    fn();
    redraws.push(fn);
    if (themed) themedRedraws.push(fn);
    return t;
  }
  /* The warm-up (see warmUp) runs in a task of its own so it never adds to the task that builds the scene. If the
     fonts were already loaded when the textures were drawn, they are right as they are and need no second draw. */
  const later = (f) => built.then(() => shadersReady).then(() => !stopped && f());
  if (document.fonts && document.fonts.ready && document.fonts.status !== "loaded")
    document.fonts.ready.then(function () {
      if (stopped) return;
      redraws.forEach(function (f) {
        f();
      });
      /* the redraw marks every canvas texture for upload again, so warm up after it, not before */
      later(warmUp);
    });
  else later(() => warmUp());
  const std = (o) => new THREE.MeshStandardMaterial(o);

  function stage(z) {
    const g = new THREE.Group();
    g.position.z = z;
    scene.add(g);
    return g;
  }
  const stPhone = stage(0),
    stTunnel = stage(-40),
    stBars = stage(-130),
    stRing = stage(-170);

  /* depth cues: dust (additive glow on the dark themes, fine ink and amber specks on Paper) and the floor grid */
  let particles = null,
    grid = null,
    dustGlow = null,
    dustInk = null,
    dustAmber = null;
  (function () {
    const n = QT[2].particles;
    const dc = document.createElement("canvas");
    dc.width = dc.height = 64;
    const dx = dc.getContext("2d");
    const dg = dx.createRadialGradient(32, 32, 0, 32, 32, 32);
    dg.addColorStop(0, "rgba(255,255,255,1)");
    dg.addColorStop(0.4, "rgba(255,255,255,.35)");
    dg.addColorStop(1, "rgba(255,255,255,0)");
    dx.fillStyle = dg;
    dx.fillRect(0, 0, 64, 64);
    const dmap = new THREE.CanvasTexture(dc);
    function mk(count, blending, size) {
      const pos = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        pos[i * 3] = (Math.random() - 0.5) * 34;
        pos[i * 3 + 1] = (Math.random() - 0.5) * 18;
        pos[i * 3 + 2] = 18 - Math.random() * 230;
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      g.setDrawRange(0, Math.min(count, Math.round((Q.particles * count) / Math.max(1, n))));
      const pmat = new THREE.PointsMaterial({ map: dmap, color: SAGE, size: size, transparent: true, opacity: 0.5, depthWrite: false, blending: blending, sizeAttenuation: true });
      /* the camera flies through the field, and a speck right at the lens would otherwise grow to cover a large part of the screen */
      pmat.onBeforeCompile = (sh) => {
        sh.vertexShader = sh.vertexShader.replace("#include <fog_vertex>", "#include <fog_vertex>\n  gl_PointSize = min(gl_PointSize, 40.0);");
      };
      return new THREE.Points(g, pmat);
    }
    dustGlow = mk(n, THREE.AdditiveBlending, 0.17);
    dustInk = mk(n, THREE.NormalBlending, 0.12);
    dustAmber = mk(Math.round(n * 0.18), THREE.NormalBlending, 0.14);
    particles = new THREE.Group();
    particles.add(dustGlow, dustInk, dustAmber);
    particles.visible = Q.particles > 0;
    scene.add(particles);
    grid = new THREE.GridHelper(400, 200, 0xffffff, 0xffffff);
    grid.position.set(0, -3.1, -110);
    grid.material.transparent = true;
    grid.material.opacity = 0.13;
    grid.visible = Q.grid;
    scene.add(grid);
  })();

  await breathe();
  /* ===== phone ===== */
  const PW = 1.7,
    PH = 3.5,
    PD = 0.36;
  const phone = new THREE.Group();
  stPhone.add(phone);
  const layerGroups = [];
  function mkLayer(i) {
    const g = new THREE.Group();
    g.userData = { i: i, mats: [], edges: [] };
    phone.add(g);
    layerGroups.push(g);
    return g;
  }
  const track = (g, mat) => (g.userData.mats.push(mat), mat);
  const trackEdge = (g, e) => (g.userData.edges.push(e), e);

  let glassMat = null;
  (function () {
    const g = mkLayer(0);
    const m = glassMat = track(g, new THREE.MeshPhysicalMaterial({ color: 0xd6eadb, metalness: 0, roughness: 0.04, transparent: true, opacity: 0.12, clearcoat: tier > 0 ? 0.6 : 0, clearcoatRoughness: 0.05, envMapIntensity: 0.3, depthWrite: false, side: THREE.DoubleSide, emissive: 0x000000 }));
    const mesh = new THREE.Mesh(slabGeo(PW, PH, 0.28, 0.02), m);
    g.add(mesh);
    trackEdge(g, addEdges(mesh, 0.6));
  })();
  (function () {
    const g = mkLayer(1);
    const m = track(g, std({ color: 0x0b1210, roughness: 0.35, metalness: 0.4, emissive: 0x000000 }));
    const mesh = new THREE.Mesh(slabGeo(PW - 0.1, PH - 0.1, 0.24, 0.03), m);
    g.add(mesh);
    trackEdge(g, addEdges(mesh, 0.4));
    const tex = canvasTex(
      512,
      1104,
      function (c, w, h) {
        c.save();
        c.beginPath();
        rrPath(c, 0, 0, w, h, 72);
        c.clip();
        const gr = c.createLinearGradient(0, 0, w, h);
        gr.addColorStop(0, UI().s0);
        gr.addColorStop(0.55, UI().s1);
        gr.addColorStop(1, UI().s2);
        c.fillStyle = gr;
        c.fillRect(0, 0, w, h);
        const rg = c.createRadialGradient(w * 0.72, h * 0.3, 10, w * 0.72, h * 0.3, w * 0.8);
        rg.addColorStop(0, UI().glow);
        rg.addColorStop(1, "rgba(242,179,107,0)");
        c.fillStyle = rg;
        c.fillRect(0, 0, w, h);
        c.fillStyle = "rgba(10,16,14,.9)";
        c.beginPath();
        rrPath(c, w / 2 - 62, 26, 124, 36, 18);
        c.fill();
        c.fillStyle = "#e8eee3";
        c.textAlign = "center";
        c.font = "300 210px " + FD;
        c.fillText("9:41", w / 2, 330);
        c.font = "400 30px " + FM;
        c.fillStyle = UI().lockSub;
        c.fillText(cfg.text.lock, w / 2, 386);
        const cols = ["#a8c9a0", "#f2b36b", "#cfe8d0", "#e8eee3"];
        for (let i = 0; i < 4; i++) {
          c.fillStyle = cols[i];
          c.globalAlpha = 0.9;
          c.beginPath();
          rrPath(c, 56 + i * 112, h - 150, 92, 92, 26);
          c.fill();
        }
        c.globalAlpha = 1;
        c.restore();
      },
      HI,
      true,
    );
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(PW - 0.14, PH - 0.14), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false }));
    pl.position.z = 0.034;
    g.add(pl);
  })();
  (function () {
    const g = mkLayer(2);
    const m = track(g, std({ color: 0x14291f, roughness: 0.5, metalness: 0.35, emissive: 0x000000 }));
    const bw = PW - 0.4,
      bh = PH * 0.62;
    const mesh = new THREE.Mesh(slabGeo(bw, bh, 0.12, 0.03), m);
    g.add(mesh);
    trackEdge(g, addEdges(mesh, 0.5));
    const tex = canvasTex(512, 1024, function (c, w, h) {
      c.strokeStyle = "rgba(168,201,160,.55)";
      c.lineWidth = 3;
      let seed = 7;
      const r = () => ((seed = (seed * 9301 + 49297) % 233280), seed / 233280);
      for (let i = 0; i < 26; i++) {
        c.beginPath();
        let x = r() * w,
          y = r() * h;
        c.moveTo(x, y);
        for (let k = 0; k < 4; k++) {
          if (k % 2) y += (r() - 0.5) * 260;
          else x += (r() - 0.5) * 260;
          c.lineTo(x, y);
        }
        c.stroke();
      }
    });
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(bw - 0.06, bh - 0.06), new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.7, depthWrite: false }));
    pl.position.z = 0.034;
    g.add(pl);
    function chip(w, h, x, y, col) {
      const cm = track(g, std({ color: col, roughness: 0.3, metalness: 0.8, emissive: 0x000000 }));
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.04), cm);
      b.position.set(x, y, 0.05);
      g.add(b);
      trackEdge(g, addEdges(b, 0.7, "amber"));
    }
    chip(0.62, 0.62, 0, 0.5, 0x1f2a26);
    chip(0.3, 0.26, -0.4, -0.4, 0x26332d);
    chip(0.34, 0.2, 0.35, -0.55, 0x26332d);
    chip(0.22, 0.22, 0.38, 0.05, 0x26332d);
  })();
  (function () {
    const g = mkLayer(3);
    const m = track(g, std({ color: 0xb9c4bb, roughness: 0.35, metalness: 0.85, emissive: 0x000000 }));
    const mesh = new THREE.Mesh(slabGeo(1.25, 1.8, 0.1, 0.05), m);
    mesh.position.y = -0.35;
    g.add(mesh);
    trackEdge(g, addEdges(mesh, 0.5));
    const tex = canvasTex(512, 740, function (c, w, h) {
      c.strokeStyle = "rgba(10,16,14,.5)";
      c.lineWidth = 5;
      for (let i = 1; i < 3; i++) {
        c.beginPath();
        c.moveTo((i * w) / 3, 40);
        c.lineTo((i * w) / 3, h - 40);
        c.stroke();
      }
      c.fillStyle = "rgba(10,16,14,.75)";
      c.beginPath();
      c.moveTo(w * 0.54, h * 0.3);
      c.lineTo(w * 0.34, h * 0.54);
      c.lineTo(w * 0.48, h * 0.54);
      c.lineTo(w * 0.44, h * 0.72);
      c.lineTo(w * 0.66, h * 0.46);
      c.lineTo(w * 0.52, h * 0.46);
      c.closePath();
      c.fill();
    });
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.7), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
    pl.position.set(0, -0.35, 0.045);
    g.add(pl);
  })();
  (function () {
    const g = mkLayer(4);
    const m = track(g, std({ color: 0x1c2a24, roughness: 0.55, metalness: 0.35, emissive: 0x000000 }));
    const mesh = new THREE.Mesh(slabGeo(PW, PH, 0.28, 0.03), m);
    g.add(mesh);
    trackEdge(g, addEdges(mesh, 0.4));
    const pm = track(g, std({ color: 0x1a2722, roughness: 0.3, metalness: 0.8, emissive: 0x000000 }));
    const plate = new THREE.Mesh(slabGeo(0.78, 0.78, 0.18, 0.05), pm);
    plate.position.set(-0.36, 1.2, -0.05);
    g.add(plate);
    trackEdge(g, addEdges(plate, 0.6));
    const lm = std({ color: 0x05080a, roughness: 0.08, metalness: 0.9 });
    const rm = std({ color: 0xa8c9a0, roughness: 0.3, metalness: 0.9 });
    const cs2 = tier > 0 ? 32 : 16;
    [
      [-0.16, 0.16],
      [0.16, 0.16],
      [0, -0.18],
    ].forEach(function (p) {
      const l = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.07, cs2), lm);
      l.rotation.x = Math.PI / 2;
      l.position.set(-0.36 + p[0], 1.2 + p[1], -0.1);
      g.add(l);
      const t = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.016, 8, tier > 0 ? 40 : 20), rm);
      t.position.set(-0.36 + p[0], 1.2 + p[1], -0.135);
      g.add(t);
    });
  })();
  (function () {
    const sh = rrShape(PW + 0.04, PH + 0.04, 0.3);
    const hole = rrShape(PW - 0.06, PH - 0.06, 0.26);
    sh.holes.push(hole);
    const geo = new THREE.ExtrudeGeometry(sh, { depth: PD, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.008, bevelSegments: 2, curveSegments: Q.seg + 4 });
    geo.translate(0, 0, -PD / 2);
    const fm = std({ color: 0x9fb4a6, roughness: 0.22, metalness: 1 });
    frameMats.push(fm);
    phone.add(new THREE.Mesh(geo, fm));
  })();

  await breathe();
  /* ===== question cards (tunnel) ===== */
  const tunnel = new THREE.Group();
  stTunnel.add(tunnel);
  const PZ = (i) => -42 - 11 * i;
  STEPS.forEach(function (s, i) {
    const tex = canvasTex(1024, 640, function (c, w, h) {
      const rtl = cfg.rtl,
        X = rtl ? w - 70 : 70;
      c.textAlign = rtl ? "right" : "left";
      const U = UI();
      c.fillStyle = U.card;
      c.beginPath();
      rrPath(c, 0, 0, w, h, 60);
      c.fill();
      c.strokeStyle = i >= 1 ? U.edge2 : U.edge1;
      c.lineWidth = 4;
      c.stroke();
      c.fillStyle = U.mono;
      c.font = "500 32px " + FM;
      c.fillText(cfg.text.question.replace("{n}", "0" + (i + 1)), X, 100);
      c.fillStyle = i >= 1 ? U.head2 : U.head1;
      const words = s.n.split(" ");
      let lines = [],
        cur = "";
      let fs = 150;
      c.font = "700 " + fs + "px " + FD;
      words.forEach(function (wd) {
        const t = cur ? cur + " " + wd : wd;
        if (c.measureText(t).width > w - 140 && cur) {
          lines.push(cur);
          cur = wd;
        } else cur = t;
      });
      lines.push(cur);
      while (
        lines.some(function (l) {
          return c.measureText(l).width > w - 140;
        }) &&
        fs > 60
      ) {
        fs -= 6;
        c.font = "700 " + fs + "px " + FD;
      }
      lines.forEach(function (l, k) {
        c.fillText(l, X, 270 + k * fs * (rtl ? 1.1 : 0.98));
      });
      c.fillStyle = U.desc;
      c.font = "400 34px " + FB;
      const dl = [];
      let dc = "";
      s.d.split(" ").forEach(function (wd) {
        const t = dc ? dc + " " + wd : wd;
        if (c.measureText(t).width > w - 140 && dc) {
          dl.push(dc);
          dc = wd;
        } else dc = t;
      });
      dl.push(dc);
      dl.slice(0, 2).forEach(function (l, k) {
        c.fillText(l, X, h - 100 + k * 44);
      });
    }, undefined, true);
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 4.5), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
    pl.position.set(0, 0, PZ(i) + 40);
    pl.rotation.z = (i % 2 ? 1 : -1) * 0.02;
    tunnel.add(pl);
    const ln = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(rrShape(7.5, 4.8, 0.5).getPoints(40)), regLine(new THREE.LineBasicMaterial({ color: SAGE, transparent: true, opacity: 0.7 }), 0.7, i >= 1 ? "amber" : "sage"));
    ln.position.copy(pl.position);
    ln.rotation.z = pl.rotation.z;
    tunnel.add(ln);
  });
  [
    [-3.7, -2.35],
    [3.7, -2.35],
    [-3.7, 2.35],
    [3.7, 2.35],
  ].forEach(function (p) {
    const gm = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(p[0], p[1], PZ(0) + 40 + 4), new THREE.Vector3(p[0], p[1], PZ(2) + 40 - 4)]);
    tunnel.add(new THREE.Line(gm, regLine(new THREE.LineBasicMaterial({ color: SAGE, transparent: true, opacity: 0.25 }), 0.25, "sage")));
  });

  /* ===== bars ===== */
  const bars = new THREE.Group();
  stBars.add(bars);
  const barMeshes = [];
  let platMat = null;
  const BAR_GAP = 1.7;
  (function () {
    const plate = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.08, 2.4), (platMat = std({ color: 0x14201b, roughness: 0.4, metalness: 0.6 })));
    plate.position.y = -0.04;
    bars.add(plate);
    addEdges(plate, 0.5);
    DEMO.forEach(function (d, i) {
      const geo = new THREE.BoxGeometry(1, 1, 1);
      geo.translate(0, 0.5, 0);
      const m = std({ color: 0x4a7a44, roughness: 0.5, metalness: 0.15, emissive: 0x000000, envMapIntensity: 0.3 });
      const b = new THREE.Mesh(geo, m);
      b.position.set((i - (DEMO.length - 1) / 2) * BAR_GAP * dir, 0, 0);
      b.scale.set(0.95, 0.1, 0.95);
      bars.add(b);
      barMeshes.push(b);
      addEdges(b, 0.5);
    });
  })();
  bars.position.y = -1.3;

  /* ===== ring ===== */
  const ring = new THREE.Group();
  stRing.add(ring);
  const RING_R = 5.8,
    ringSprites = [];
  (function () {
    const bodyGeo = slabGeo(1.1, 2.3, 0.2, 0.1);
    const bodyMat = std({ color: 0x9fb4a6, roughness: 0.25, metalness: 1 });
    frameMats.push(bodyMat);
    const tints = [
      ["#1d3a31", "#f2b36b"],
      ["#1c2f3a", "#a8c9a0"],
      ["#2c2a1b", "#f2b36b"],
      ["#1d3a31", "#cfe8d0"],
      ["#232b3a", "#a8c9a0"],
      ["#1d3a31", "#f2b36b"],
      ["#2d2218", "#a8c9a0"],
      ["#1c3030", "#f2b36b"],
    ];
    PHONES.forEach(function (name, i) {
      const a = (i / PHONES.length) * Math.PI * 2;
      const g = new THREE.Group();
      g.position.set(Math.sin(a) * RING_R, 0, Math.cos(a) * RING_R);
      g.rotation.y = a;
      ring.add(g);
      g.add(new THREE.Mesh(bodyGeo, bodyMat));
      const t = tints[i % tints.length];
      const tex = canvasTex(256, 540, function (c, w, h) {
        c.save();
        c.beginPath();
        rrPath(c, 0, 0, w, h, 34);
        c.clip();
        const gr = c.createLinearGradient(0, 0, w, h);
        gr.addColorStop(0, t[0]);
        gr.addColorStop(1, UI().ringEnd);
        c.fillStyle = gr;
        c.fillRect(0, 0, w, h);
        const rg = c.createRadialGradient(w * 0.7, h * 0.28, 4, w * 0.7, h * 0.28, w * 0.7);
        rg.addColorStop(0, t[1]);
        rg.addColorStop(1, "rgba(0,0,0,0)");
        c.globalAlpha = 0.6;
        c.fillStyle = rg;
        c.fillRect(0, 0, w, h);
        c.restore();
      }, undefined, true);
      const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 2.2), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false }));
      pl.position.z = 0.07;
      g.add(pl);
      const lab = canvasTex(
        512,
        96,
        function (c, w, h) {
          c.fillStyle = UI().label;
          c.font = "600 46px " + FD;
          c.textAlign = "center";
          c.fillText(name, w / 2, 62);
        },
        HI,
        true,
      );
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: lab, transparent: true, depthWrite: false }));
      sp.scale.set(3.4, 0.64, 1);
      sp.position.set(0, -1.75, 0.2);
      g.add(sp);
      ringSprites.push({ sp: sp, a: a });
    });
  })();

  await breathe();
  /* ---------- glow and light ---------- */
  const glowTex = canvasTex(
    256,
    256,
    function (c, w, h) {
      const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
      g.addColorStop(0, "rgba(255,255,255,.9)");
      g.addColorStop(0.35, "rgba(255,255,255,.25)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
    },
    1,
  );
  function glow(kind, op, sz) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: SAGE, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false }));
    sp.scale.set(sz, sz, 1);
    halos.push([sp, op, kind]);
    return sp;
  }
  const haloA = glow("amber", 0.11, 6);
  haloA.position.set(0.7, 0.7, -0.9);
  phone.add(haloA);
  const haloB = glow("sage", 0.07, 8);
  haloB.position.set(-1.1, -1, -1.4);
  phone.add(haloB);
  const haloC = glow("sage", 0.06, 10);
  haloC.position.set(0, 2.2, -1.2);
  bars.add(haloC);
  const haloD = glow("amber", 0.05, 14);
  haloD.position.set(0, 0, 0);
  ring.add(haloD);
  const rim = new THREE.PointLight(0xf2b36b, 0.5, 12);
  rim.position.set(1.8, 0.6, -2.2);
  phone.add(rim);
  const fill = new THREE.PointLight(0xa8c9a0, 0.35, 12);
  fill.position.set(-2.2, 1.6, 2.6);
  phone.add(fill);

  await breathe();
  /* ---------- cinematic finish: bloom, filmic grade, grain ---------- */
  let composer = null,
    bloom = null,
    grade = null,
    fxaa = null,
    useComposer = false;
  function initComposer() {
    if (tier === 0) return;
    try {
      const gl2 = renderer.capabilities.isWebGL2;
      const half = gl2 && (renderer.extensions.has("EXT_color_buffer_float") || renderer.extensions.has("EXT_color_buffer_half_float"));
      const opts = { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, format: THREE.RGBAFormat, type: half ? THREE.HalfFloatType : THREE.UnsignedByteType };
      /* No multisampled targets: a 4x half-float target at retina size cost more than the rest of the frame combined.
         Edges are smoothed by a cheap FXAA pass at the end instead. */
      const rt = new THREE.WebGLRenderTarget(4, 4, opts);
      composer = new EffectComposer(renderer, rt);
      composer.addPass(new RenderPass(scene, camera));
      bloom = new UnrealBloomPass(new THREE.Vector2(512, 512), 0.32, 0.6, half ? 1.0 : 0.86);
      composer.addPass(bloom);
      grade = new ShaderPass({
        uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uGrain: { value: cur.num.grain }, uExp: { value: 1.0 }, uTone: { value: 1.0 }, uVig: { value: 0.5 }, uVigC: { value: new THREE.Vector2(0.62, 0.47) } },
        vertexShader: "varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
        fragmentShader: [
          "uniform sampler2D tDiffuse;uniform float uTime;uniform float uGrain;uniform float uExp;uniform float uTone;uniform float uVig;uniform vec2 uVigC;varying vec2 vUv;",
          "vec3 aces(vec3 x){return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14),0.0,1.0);}",
          "float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}",
          "void main(){",
          "  vec2 c=vUv-0.5;float r=dot(c,c);vec2 off=c*r*0.010;",
          "  vec3 col=vec3(texture2D(tDiffuse,vUv+off).r,texture2D(tDiffuse,vUv).g,texture2D(tDiffuse,vUv-off).b);",
          "  col=mix(col*uExp,aces(col*uExp),uTone);",
          "  float l=dot(col,vec3(0.2126,0.7152,0.0722));",
          "  col=mix(col,mix(col*vec3(0.95,1.02,1.01),col*vec3(1.05,1.0,0.95),smoothstep(0.15,0.8,l)),uTone);",
          "  float v=smoothstep(0.95,0.28,length((vUv-uVigC)*vec2(1.0,0.92)));col*=mix(uVig,1.0,v);",
          "  float g=hash(gl_FragCoord.xy+uTime*60.0)-0.5;col+=g*uGrain;",
          "  gl_FragColor=vec4(col,1.0);",
          "}",
        ].join("\n"),
      });
      composer.addPass(grade);
      fxaa = new ShaderPass(FXAAShader);
      composer.addPass(fxaa);
      useComposer = true;
      root.dataset.post = "1";
    } catch (e) {
      composer = null;
      bloom = null;
      grade = null;
      fxaa = null;
      useComposer = false;
    }
  }
  initComposer();
  /* with the composer the grade does the tone mapping; without it the renderer does, except on Paper (see PAL.light) */
  const refreshTone = () => (renderer.toneMapping = useComposer || PAL[themeName].light ? THREE.NoToneMapping : THREE.ACESFilmicToneMapping);
  refreshTone();

  /* ---------- finishing details ---------- */
  const poolTex = canvasTex(
    256,
    256,
    function (c, w, h) {
      const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
      g.addColorStop(0, "rgba(255,255,255,.8)");
      g.addColorStop(0.5, "rgba(255,255,255,.18)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
    },
    1,
  );
  /* a pool of light under each stage on the dark themes; on Paper the same spot is a soft contact shadow */
  function pool(kind, op, sz, parent, y, shY, shSz) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(sz, sz), new THREE.MeshBasicMaterial({ map: poolTex, color: SAGE, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false }));
    m.rotation.x = -Math.PI / 2;
    m.position.y = y;
    parent.add(m);
    glowPools.push([m, op, kind]);
    const ss = shSz || sz * 0.75;
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(ss, ss), new THREE.MeshBasicMaterial({ map: poolTex, color: SAGE, transparent: true, opacity: 0.2, depthWrite: false }));
    sh.rotation.x = -Math.PI / 2;
    sh.position.y = shY === undefined ? y + 0.01 : shY;
    parent.add(sh);
    shadowPools.push([sh, 0.2]);
    return m;
  }
  pool("amber", 0.2, 8, stPhone, -3.1);
  pool("sage", 0.16, 11, stBars, -3.1, -1.36, 8);
  pool("amber", 0.12, 16, stRing, -3.1);
  const btnMat = std({ color: 0x9fb4a6, roughness: 0.3, metalness: 1 });
  frameMats.push(btnMat);
  [
    [PW / 2 + 0.03, 0.7, 0.34],
    [-(PW / 2 + 0.03), 1.05, 0.2],
    [-(PW / 2 + 0.03), 0.6, 0.2],
  ].forEach(function (b) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.05, b[2], 0.1), btnMat);
    m.position.set(b[0], b[1], 0);
    phone.add(m);
  });
  const streakTex = canvasTex(
    512,
    512,
    function (c, w, h) {
      c.save();
      c.transform(1, 0, -0.45, 1, 0, 0);
      const g = c.createLinearGradient(0, 0, w, 0);
      g.addColorStop(0, "rgba(255,255,255,0)");
      g.addColorStop(0.42, "rgba(255,255,255,0)");
      g.addColorStop(0.5, "rgba(255,255,255,.55)");
      g.addColorStop(0.58, "rgba(255,255,255,0)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      c.fillStyle = g;
      c.fillRect(-w, 0, w * 3, h);
      c.restore();
    },
    1,
  );
  streakTex.wrapS = THREE.RepeatWrapping;
  const streak = new THREE.Mesh(new THREE.PlaneGeometry(PW - 0.24, PH - 0.24), new THREE.MeshBasicMaterial({ map: streakTex, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false }));
  streak.position.z = 0.03;
  layerGroups[0].add(streak);

  await breathe();
  /* ---------- layout adapts to any screen shape ---------- */
  /* one place that sizes the canvas and every render target together, so they can never disagree */
  function resizeBuffers() {
    const w = stageEl.clientWidth,
      h = stageEl.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(dprNow);
    renderer.setSize(w, h, false);
    if (composer) {
      composer.setPixelRatio(dprNow);
      composer.setSize(w, h);
      bloom.setSize(w, h);
      fxaa.material.uniforms.resolution.value.set(1 / (w * dprNow), 1 / (h * dprNow));
    }
  }
  let lastW = 0,
    lastH = 0;
  function layout(force) {
    const w = stageEl.clientWidth,
      h = stageEl.clientHeight;
    if (!w || !h) return;
    if (!force && coarse && w === lastW && Math.abs(h - lastH) < 160) return; /* mobile address bar growing or shrinking */
    lastW = w;
    lastH = h;
    measure();
    dprNow = targetDpr();
    resizeBuffers();
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const asp = w / h,
      narrow = w < 760 || asp < 0.85;
    const halfW = Math.tan((22.5 * Math.PI) / 180) * 9 * asp; /* half the visible width at the phone's distance */
    const SXm = narrow ? 0 : halfW * 0.355,
      SY = narrow ? 1.15 : 0;
    const SX = SXm * dir; /* the 3D stage sits on the far side from the text: right in English, left in Arabic */
    const S = narrow ? clamp(0.45 + asp * 0.35, 0.6, 0.85) : clamp(asp / 1.7, 0.72, 1.12);
    [stPhone, stTunnel, stBars, stRing].forEach(function (s) {
      s.position.x = SX;
      s.position.y = SY;
    });
    if (narrow) {
      stBars.position.y = SY + 1.7;
      stPhone.position.y = SY + 0.3;
    }
    phone.scale.setScalar(S);
    ring.scale.setScalar(narrow ? 0.7 : 1);
    ring.position.x = narrow ? 0 : 1.5 * dir;
    bars.scale.setScalar(clamp(((halfW - SXm) * 0.95) / 3.7, 0.38, 0.78) * (narrow ? 0.85 : 1));
    const half75 = Math.tan((22.5 * Math.PI) / 180) * 7.5 * asp,
      tS = clamp(((half75 - SXm) * 0.96) / 3.6, 0.3, 0.78);
    tunnel.scale.set(tS, tS, 1);
  }
  let rz = null;
  const ro = new ResizeObserver(() => {
    clearTimeout(rz);
    rz = setTimeout(() => layout(false), 120);
  });
  ro.observe(stageEl);
  cleanups.push(() => {
    ro.disconnect();
    clearTimeout(rz);
  });
  on(window, "orientationchange", () => setTimeout(() => layout(true), 250));
  layout(true);

  /* camera path: [scroll fraction, z]; equal neighbours make a pause */
  const KF = [
    [0, 9],
    [0.34, 9],
    [0.4, -34.5],
    [0.415, -34.5],
    [0.435, -45.5],
    [0.45, -45.5],
    [0.47, -56.5],
    [0.485, -56.5],
    [0.52, -70],
    [0.59, -121],
    [0.77, -121],
    [0.84, -155],
    [0.93, -155],
    [1, -147] /* the camera eases back at the very end, so the scene recedes into depth as the site rises in (CLAUDE.md, "Threshold") */,
  ];
  function camZ(p) {
    for (let i = 0; i < KF.length - 1; i++) {
      const a = KF[i],
        b = KF[i + 1];
      if (p <= b[0]) {
        const t = (p - a[0]) / (b[0] - a[0]);
        return a[1] + (b[1] - a[1]) * (t * t * (3 - 2 * t));
      }
    }
    return KF[KF.length - 1][1];
  }

  let vtmp = null;
  /* Easing is written in milliseconds so the motion feels the same at 30, 60 or 120 frames a second
     (before, it was tuned per frame and crawled exactly when the frame rate dropped). */
  const ease = (ms: number, tau: number) => (reduce ? 1 : 1 - Math.exp(-ms / tau));
  function frame3(p, t, vel, ms) {
    const cz = camZ(p);
    const eMouse = ease(ms, 325);
    smx += (mx - smx) * eMouse;
    smy += (my - smy) * eMouse;
    camera.position.set(smx * 0.5, -smy * 0.3, cz);
    camera.lookAt(smx * 0.15, -smy * 0.1, cz - 10);
    camera.rotateZ(clamp(vel * 14, -0.12, 0.12));
    const fov = 45 + clamp(Math.abs(vel) * 700, 0, 12);
    if (Math.abs(fov - camera.fov) > 0.05) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }

    const ex = sm(T.explodeIn[0], T.explodeIn[1], p) - sm(T.explodeOut[0], T.explodeOut[1], p);
    const sway = reduce ? 0 : Math.sin(t * 0.6) * 0.12;
    phone.rotation.y = lerp(-0.4 * dir + sway, -0.95 * dir, ex);
    phone.rotation.x = lerp(0.1, 0.22, ex);
    phone.position.y = reduce ? 0 : Math.sin(t * 0.9) * 0.04 * (1 - ex);
    const act = clamp(Math.floor((p - T.layerStart) / T.layerStep), 0, 4);
    layerGroups.forEach(function (g) {
      const i = g.userData.i;
      const assembled = (2 - i) * 0.075,
        spread = (2 - i) * 0.95;
      g.position.z = lerp(assembled, spread, ex);
      const isOn = ex > 0.5 && i === act;
      g.userData.mats.forEach(function (m) {
        m.emissive.set(isOn ? cur.col.amber : 0x000000);
        m.emissiveIntensity = isOn ? 0.28 : 0;
      });
      g.userData.edges.forEach(function (e) {
        e.material.color.copy(isOn ? cur.col.amber : cur.col.sage);
        e.material.opacity = (isOn ? 1 : ex > 0.5 ? 0.35 : 0.5) * cur.num.lineK;
      });
    });

    let si = 0;
    while (si < STEPS.length - 1 && PZ(si) > cz - 0.5) si++;
    setStep(si);

    const best = shared.best;
    const eBar = ease(ms, 158);
    barMeshes.forEach(function (b, i) {
      const target = Math.max(0.06, (shared.scores[i] || 0) * 0.36);
      b.scale.y += (target - b.scale.y) * eBar;
      const isBest = i === best;
      b.material.color.setHex(isBest ? 0xb96a1f : 0x4a7a44);
      b.material.emissive.set(isBest ? cur.col.amber : 0x000000);
      b.material.emissiveIntensity = isBest ? 0.04 : 0;
    });

    ring.rotation.y = ((p - T.goFrom) / (1 - T.goFrom)) * Math.PI * 1.25 * dir;
    ringSprites.forEach(function (r) {
      r.sp.material.opacity = clamp((Math.cos(r.a + ring.rotation.y) - 0.6) / 0.3);
    });

    streakTex.offset.x = -phone.rotation.y * 0.7 + Math.sin(t * 0.3) * 0.05;
    if (useComposer) {
      grade.uniforms.uTime.value = t % 1000;
      composer.render();
    } else renderer.render(scene, camera);

    const vis = win(p, T.win.match[0], T.win.match[1]);
    if (vis > 0.01 || bls[0].style.opacity !== "0") {
      if (!vtmp) vtmp = new THREE.Vector3();
      syncLabels();
      const W = stageEl.clientWidth,
        H = stageEl.clientHeight;
      barMeshes.forEach(function (b, i) {
        vtmp.set(0, 1.08, 0);
        b.localToWorld(vtmp);
        vtmp.project(camera);
        const x = (vtmp.x * 0.5 + 0.5) * W,
          y = (-vtmp.y * 0.5 + 0.5) * H;
        const el = bls[i];
        el.style.opacity = vis > 0.01 ? vis.toFixed(2) : "0";
        el.style.transform = "translate(" + x.toFixed(1) + "px," + (y - 8).toFixed(1) + "px) translate(-50%,-100%)";
      });
    }
  }

  /* ---------- theme: push the current (possibly mid-tween) palette into the existing scene ---------- */
  function syncPost() {
    if (!composer) return;
    bloom.strength = cur.num.bloom;
    bloom.enabled = !degraded.bloom && cur.num.bloom > 0.01;
    grade.uniforms.uGrain.value = cur.num.grain;
    grade.uniforms.uExp.value = cur.num.exp;
    grade.uniforms.uTone.value = cur.num.tone;
    grade.uniforms.uVig.value = cur.num.vig;
  }
  const _g = new THREE.Color();
  function apply() {
    const n = cur.num,
      c = cur.col;
    scene.background.copy(c.bg);
    scene.fog.color.copy(c.bg);
    scene.fog.near = n.fogNear;
    scene.fog.far = n.fogFar;
    /* the grid's vertex colours are white, so the material colour is the line colour */
    grid.material.color.copy(c.grid);
    grid.material.opacity = n.gridO;
    [
      [dustGlow, "dustGlow", n.dustGlowO],
      [dustInk, "dustInk", n.dustInkO],
      [dustAmber, "dustAmber", n.dustAmberO],
    ].forEach(function (d) {
      d[0].material.color.copy(c[d[1]]);
      d[0].material.opacity = d[2];
      d[0].visible = d[2] > 0.01;
    });
    key.color.copy(c.key);
    key.intensity = n.keyI;
    hemi.color.copy(c.hemiSky);
    hemi.groundColor.copy(c.hemiGround);
    hemi.intensity = n.hemiI;
    rim.color.copy(c.rim);
    rim.intensity = n.rimI;
    fill.color.copy(c.fill);
    fill.intensity = n.fillI;
    halos.forEach(function (h) {
      h[0].material.color.copy(c[h[2]]);
      h[0].material.opacity = h[1] * n.halo;
      h[0].visible = n.halo > 0.01;
    });
    glowPools.forEach(function (h) {
      h[0].material.color.copy(c[h[2]]);
      h[0].material.opacity = h[1] * n.poolGlow;
      h[0].visible = n.poolGlow > 0.01;
    });
    shadowPools.forEach(function (h) {
      h[0].material.color.copy(c.shadow);
      h[0].material.opacity = h[1] * n.poolShadow;
      h[0].visible = n.poolShadow > 0.01;
    });
    lineMats.forEach(function (l) {
      l[0].color.copy(c[l[2]]);
      l[0].opacity = l[1] * n.lineK;
    });
    platMat.color.copy(c.plate);
    frameMats.forEach(function (m) {
      m.color.copy(c.frame);
    });
    glassMat.color.copy(c.glass);
    glassMat.opacity = n.glassO;
    streak.material.opacity = n.streak;
    streak.visible = n.streak > 0.005;
    syncPost();
  }
  let tw = null,
    envFor = themeName,
    redrawQ = [];
  function setTheme(name) {
    if (name === themeName || !PAL[name]) return;
    themeName = name;
    const to = mkState(PAL[name]);
    redrawQ = themedRedraws.slice();
    if (reduce || !onScreen) {
      /* nothing to watch (or reduced motion): switch at once */
      tw = null;
      cur.num = to.num;
      Object.keys(to.col).forEach((k) => cur.col[k].copy(to.col[k]));
      scene.environment = getEnv(PAL[name].env);
      envFor = name;
      refreshTone();
      apply();
      return;
    }
    const from = mkState({ num: cur.num, col: {} });
    from.col = Object.fromEntries(Object.keys(cur.col).map((k) => [k, cur.col[k].clone()]));
    tw = { from: from, to: to, t: 0 };
  }
  function stepTheme(ms) {
    tw.t = Math.min(1, tw.t + ms / 400);
    const e = sm(0, 1, tw.t);
    Object.keys(tw.to.num).forEach((k) => (cur.num[k] = lerp(tw.from.num[k], tw.to.num[k], e)));
    Object.keys(tw.to.col).forEach((k) => cur.col[k].copy(tw.from.col[k]).lerp(tw.to.col[k], e));
    if (e > 0.5 && envFor !== themeName) {
      scene.environment = getEnv(PAL[themeName].env);
      envFor = themeName;
      refreshTone();
    }
    apply();
    if (tw.t >= 1) tw = null;
  }
  const mo = new MutationObserver(() => setTheme(themeOf()));
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  cleanups.push(() => mo.disconnect());
  /* system scheme changes arrive through the theme switch (Auto) as a data-theme change; this just re-reads it in case that listener ran later */
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  const onScheme = () => setTimeout(() => setTheme(themeOf()), 0);
  mq.addEventListener("change", onScheme);
  cleanups.push(() => mq.removeEventListener("change", onScheme));

  /* ---------- effects state (once resolution has bottomed out, the automatic step-down can switch heavy extras off) ---------- */
  const degraded = { bloom: false, particles: false };
  function applyQuality() {
    dprNow = targetDpr();
    resizeBuffers();
    particles.visible = Q.particles > 0 && !degraded.particles;
    grid.visible = Q.grid && !degraded.particles;
    useComposer = !!composer;
    syncPost();
    refreshTone();
    root.dataset.post = useComposer ? "1" : "0";
  }
  applyQuality();
  apply();
  /* the other palettes' reflections are baked while the page is idle, so a theme click never waits for them */
  const idleEnv = () => {
    if (stopped) return;
    const k = Object.keys(ENVS).find((n) => !envTex[n]);
    if (!k) return;
    /* one palette per idle moment, and never while the visitor is scrolling: a bake takes tens of milliseconds */
    if (performance.now() - lastMove < 1000 || !onScreen) {
      setTimeout(idleEnv, 800);
      return;
    }
    getEnv(k);
    setTimeout(idleEnv, 400);
  };
  if (window.requestIdleCallback) window.requestIdleCallback(idleEnv, { timeout: 4000 });
  else setTimeout(idleEnv, 2500);
  let slow = 0,
    frames = 0,
    ema = 16,
    lastStep = 0,
    upgrades = 0,
    locked = false;
  /* Resolution is the first thing to give: it is the cost that scales with the screen, and a slightly softer picture
     is far less noticeable than stutter. Only when it has reached its floor do the extras (bloom, particles) go. */
  function downgrade(now) {
    if (upgrades > 0 && now - lastStep < 20000) locked = true; /* it went back up and could not hold: stay down */
    lastStep = now;
    if (resIdx < RES_STEPS.length - 1) {
      resIdx++;
      dprNow = targetDpr();
      resizeBuffers();
    } else if (bloom && bloom.enabled) {
      degraded.bloom = true;
      syncPost();
    } else if (particles.visible || grid.visible) {
      particles.visible = false;
      grid.visible = false;
      degraded.particles = true;
    }
  }
  /* When the device has been idle for a while, win back a step of sharpness (a few times at most, never if it did not hold). */
  function upgrade(now) {
    if (locked || resIdx === 0 || upgrades >= 3 || now - lastStep < 10000) return;
    lastStep = now;
    upgrades++;
    resIdx--;
    dprNow = targetDpr();
    resizeBuffers();
  }

  /* only draw while the section is on screen and the tab is visible */
  let onScreen = true;
  const io = new IntersectionObserver((entries) => {
    onScreen = entries[0].isIntersecting;
    if (onScreen) readScroll();
  });
  io.observe(root);
  cleanups.push(() => io.disconnect());

  /* Shaders compile and textures upload the first time something is drawn, which showed up as stutter when a new scene
     appeared. Draw everything once with culling off so none of it is left for the middle of the tour. The canvas
     textures are redrawn when the fonts are ready (see canvasTex), so that is when the draw happens; without
     document.fonts it happens now. */
  function warmUp() {
    try {
      const culled = [];
      scene.traverse((o) => {
        if (o.frustumCulled) {
          o.frustumCulled = false;
          culled.push(o);
        }
      });
      frame3(P, 0, 0, 16);
      culled.forEach((o) => (o.frustumCulled = true));
    } catch (e) {
      // Warm-up is an optimisation only.
    }
  }
  const t0 = performance.now();
  let lastRender = 0,
    lastDraw = t0,
    lastNow = t0,
    raf = 0;
  /* Shader programs are prepared before the first draw so none is left for the middle of the tour, in two steps
     that each give the page back to the browser between pieces:
     1. three.js builds each material's program (renderer.compile), a few materials per task of about 10 ms rather
        than all of them in one long task. The materials not in the current piece are set aside for that call, so
        the lights and scene settings each program depends on stay the same. It compiles for the target the scene is
        really drawn into: with the composer that is its float buffer, whose colour encoding differs from the
        screen's, and three.js keys each program on it (compiling for the screen built programs the first frame could
        not use, and then everything was compiled a second time).
     2. The driver finishes them in the background where it can (KHR_parallel_shader_compile); the first draw that
        uses an unfinished one would wait for it on the main thread, so the first draw and the warm-up wait until the
        driver reports all of them done, checking every 16 ms (at most 4 s, then it draws anyway). Without the
        extension it draws as soon as step 1 is done. */
  const shadersReady = new Promise((done) => {
    const owners = [];
    scene.traverse((o) => o.material && owners.push(o));
    const target = useComposer ? composer.readBuffer : null;
    let next = 0;
    const compileSome = () => {
      if (stopped) return done();
      const began = performance.now();
      while (next < owners.length && performance.now() - began < 10) {
        const from = next;
        next = Math.min(owners.length, next + 4);
        const kept = owners.map((o) => o.material);
        owners.forEach((o, i) => (i < from || i >= next) && (o.material = null));
        try {
          renderer.setRenderTarget(target);
          renderer.compile(scene, camera);
        } catch (e) {
          // Preparing programs early is an optimisation only; the first draw prepares any that are missing.
        } finally {
          owners.forEach((o, i) => (o.material = kept[i]));
          renderer.setRenderTarget(null);
        }
      }
      if (next < owners.length) setTimeout(compileSome, 0);
      else waitForDriver();
    };
    const waitForDriver = () => {
      let gl = null;
      try {
        if (renderer.extensions.has("KHR_parallel_shader_compile")) gl = renderer.getContext();
      } catch (e) {
        gl = null;
      }
      if (!gl) return done();
      const since = performance.now();
      const check = () => {
        let busy = false;
        try {
          busy = renderer.info.programs.some((pr) => !gl.getProgramParameter(pr.program, 0x91b1 /* COMPLETION_STATUS_KHR */));
        } catch (e) {
          busy = false;
        }
        if (!busy || stopped || performance.now() - since > 4000) done();
        else setTimeout(check, 16);
      };
      check();
    };
    setTimeout(compileSome, 0);
  });

  function tick(now) {
    if (stopped) return;
    raf = requestAnimationFrame(tick);
    const dt = now - lastNow;
    lastNow = now;
    if (!onScreen || document.hidden) return;
    const prev = PS;
    const step = Math.min(dt, 100); /* a stalled frame (tab switch, GC) must not make the scene leap */
    PS += (P - PS) * ease(step, 214);
    if (Math.abs(P - PS) < 1e-5) PS = P;
    const vel = ((PS - prev) * 16.67) / Math.max(step, 4);
    const idle = Math.abs(P - PS) < 1e-4 && now - lastMove > 1200;
    updateOverlay(PS);
    if (lost) return;
    if (tw) stepTheme(step);
    /* don't draw more than about 60-90 a second (a 120 Hz screen gains nothing from more but pays double in power);
       idle scenes draw at about 30 */
    if (now - lastRender < (idle ? 31 : 10.5)) return;
    lastRender = now;
    if (redrawQ.length) redrawQ.shift()(); /* themed canvas textures are redrawn one per frame after a theme change */
    frame3(PS, (now - t0) / 1000, vel, Math.min(now - lastDraw, 100));
    lastDraw = now;
    /* watch frame time while the user is moving; step the resolution down quickly if the device can't keep up */
    frames++;
    if (idle) {
      if (now - lastMove > 2500) upgrade(now);
    } else if (frames > 20 && dt < 250) {
      ema += (dt - ema) * 0.15;
      if (ema > 21) {
        if (++slow > 10) {
          downgrade(now);
          slow = 0;
          ema = 15;
        }
      } else slow = Math.max(0, slow - 2);
    }
  }
  shadersReady.then(() => {
    if (!stopped) raf = requestAnimationFrame(tick);
  });
  markBuilt();

  return () => {
    stopped = true;
    cancelAnimationFrame(raf);
    cleanups.forEach((f) => f());
    try {
      scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => (m.map && m.map.dispose(), m.dispose()));
      });
      if (composer) composer.renderTarget1 && composer.renderTarget1.dispose(), composer.renderTarget2 && composer.renderTarget2.dispose();
      renderer.dispose();
    } catch (e) {
      // Cleanup is best effort.
    }
  };
}
