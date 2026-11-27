"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { arrow, href, msg, t } from "../../lib/i18n.ts";
import { useLocale } from "../../lib/locale.tsx";
import type { CineDemoPhone } from "../../lib/cine.ts";
import "./cine.css";

// The landing page's scroll tour. The markup and text are rendered on the server like any other section;
// after load, the 3D stage (engine.ts, which brings in three.js) takes over the scrolling. With reduced
// motion, no WebGL or no JavaScript, the same content shows as a plain stacked page.

const LAYERS = [
  [msg("Cover glass"), msg("Glass hardness rating"), msg("Survives keys in the same pocket.")],
  [msg("Display"), msg("Peak brightness"), msg("Readable outdoors at noon.")],
  [msg("Chip"), msg("Sustained performance"), msg("Holds its speed through a long game.")],
  [msg("Battery"), msg("Capacity and charging speed"), msg("Gets you through a travel day.")],
  [msg("Camera"), msg("Sensor size and stabilisation"), msg("Sharp night photos without a tripod.")],
];
const STEPS = [
  [msg("What's in it?"), msg("The full spec sheet, listed in plain view.")],
  [msg("What can it do?"), msg("What that hardware does in real life, backed by evidence.")],
  [msg("Is it for you?"), msg("Who it suits, and who should look elsewhere.")],
];
const CHIPS = [msg("Photos"), msg("Video"), msg("Gaming"), msg("Battery life"), msg("Work & school"), msg("Travel")];
const NAV = [
  ["hero", msg("Intro")],
  ["layers", msg("Simplify")],
  ["chain", msg("How")],
  ["match", msg("Try it")],
  ["go", msg("Start")],
];

export function CineStage({ tagline, demo, ring, total }: { tagline: string; demo: CineDemoPhone[]; ring: string[]; total: number }) {
  const locale = useLocale();
  const rootRef = useRef<HTMLElement>(null);
  const [picked, setPicked] = useState<number[]>([0, 3, 5]);
  const shared = useRef({ scores: [] as number[], best: -1 });

  const scores = useMemo(() => demo.map((d) => (picked.length ? picked.reduce((a, k) => a + d.s[k], 0) / picked.length : 0)), [demo, picked]);
  const best = picked.length && scores.length ? scores.reduce((b, s, i) => (s > scores[b] ? i : b), 0) : -1;
  shared.current.scores = scores;
  shared.current.best = best;

  const layers = LAYERS.map(([n, k, v]) => ({ n: t(locale, n), k: t(locale, k), v: t(locale, v) }));
  const steps = STEPS.map(([n, d]) => ({ n: t(locale, n), d: t(locale, d) }));
  const a = arrow(locale);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.dataset.mode = "static";
      return;
    }
    let stop: (() => void) | null = null;
    let cancelled = false;
    // The engine downloads straight away, but building the scene is a few hundred milliseconds of work (split into
    // short steps), so that waits for the browser to be idle (at most 1.5 s) instead of competing with first paint
    // and hydration.
    const loading = import("./engine.ts");
    loading.catch(() => {}); // handled in begin(); this only stops an unhandled-rejection report if we are cancelled first
    // While a page transition is still playing, wait for it so building the scene never shares frames with it.
    const settled = () => Promise.resolve((window as unknown as { __basisVT?: Promise<unknown> }).__basisVT).catch(() => {});
    const begin = () =>
      Promise.all([loading, settled()])
        .then(([m]) => m)
        .then(({ startStage }) => {
          if (cancelled) return;
          return startStage(el, {
            rtl: locale === "ar",
            layers,
            steps,
            demo,
            ring,
            shared: shared.current,
            text: {
              question: t(locale, "QUESTION {n} / 03"),
              lock: t(locale, "MONDAY · CLEAR · 31°"),
              swipe: t(locale, "Swipe up"),
            },
          }).then((s) => {
            // The build takes a few short steps; if the page went away meanwhile, stop what was built.
            if (cancelled) s?.();
            else if (!s) el.dataset.mode = "static";
            else stop = s;
          });
        })
        .catch(() => {
          el.dataset.mode = "static";
        });
    const w = window as unknown as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (h: number) => void };
    const wait = w.requestIdleCallback ? w.requestIdleCallback(begin, { timeout: 1500 }) : window.setTimeout(begin, 250);
    return () => {
      cancelled = true;
      if (w.requestIdleCallback) w.cancelIdleCallback?.(wait);
      else window.clearTimeout(wait);
      stop?.();
    };
    // The scene is built once; the page does not change language without a new page load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [first, ...rest] = tagline.split(" ");
  const result = best >= 0
    ? t(locale, "Best fit: {name} at {score} of 10", { name: "\u0000", score: scores[best].toFixed(1) }).split("\u0000")
    : null;

  return (
    <section ref={rootRef} className="cine-root cine" data-mode="live" aria-label={t(locale, "A scrolling tour of how Basis works")}>
      <div className="cn-stage" data-cn="stage">
        <canvas className="cn-gl" data-cn="gl" aria-hidden="true" />
        <div className="cn-vig" />
        <div className="cn-bar" data-cn="bar" />
        <div className="cn-top cn-live">
          <nav className="cn-nav" data-nav aria-label={t(locale, "Sections")}>
            {NAV.map(([id, label], i) => (
              <button key={id} type="button" data-go={id} className={i === 0 ? "on" : undefined}>
                {t(locale, label)}
              </button>
            ))}
          </nav>
        </div>

        <section className="cn-scene" id="cn-hero" data-scene="hero" aria-label={t(locale, "Introduction")}>
          <div className="cn-col">
            <p className="cn-eyebrow">{t(locale, "Basis Phones \u00b7 Smartphones, explained")}</p>
            <h1>
              {first} <em>{rest.join(" ")}</em>
            </h1>
            <p className="cn-lede">{t(locale, "Find the phone that fits how you use it. Every spec is turned into what it lets you do, with its source, and anything unproven is marked Data pending.")}</p>
            <div className="cn-row">
              <a className="cn-btn amber" href={href(locale, "/find-my-phone/")}>
                {t(locale, "Find my phone")} <span aria-hidden="true">{a}</span>
              </a>
              <button className="cn-btn ghost cn-live" type="button" data-go="layers">
                {t(locale, "See how it works")}
              </button>
            </div>
          </div>
          <div className="cn-hint cn-live">
            <i />
            <span data-cn="hint">{t(locale, "Scroll")}</span>
          </div>
        </section>

        <section className="cn-scene" id="cn-layers" data-scene="layers" aria-label={t(locale, "Simplifying specs")}>
          <div className="cn-col">
            <p className="cn-eyebrow">{t(locale, "Specs, translated")}</p>
            <h2>{t(locale, "A spec sheet says what's inside. Basis says what it does.")}</h2>
            <div className="cn-cap cn-live" aria-live="polite">
              <p className="cn-cap-n" data-cn="capN">{layers[0].n}</p>
              <p className="cn-cap-l">{t(locale, "The sheet says")}</p>
              <p className="cn-cap-k" data-cn="capK">{layers[0].k}</p>
              <p className="cn-cap-l">{t(locale, "What it means for you")}</p>
              <p className="cn-cap-v" data-cn="capV">{layers[0].v}</p>
            </div>
            <ul className="cn-layers cn-live">
              {layers.map((l, i) => (
                <li key={l.n}>
                  <button type="button" data-layer={i} className={i === 0 ? "on" : undefined}>
                    {l.n}
                  </button>
                </li>
              ))}
            </ul>
            <ul className="cn-plain">
              {layers.map((l) => (
                <li key={l.n}>
                  <b>{l.n}</b>
                  <span>
                    {l.k} → {l.v}
                  </span>
                </li>
              ))}
            </ul>
            {demo[0] && (
              <p className="cn-fine">
                {(() => {
                  const [before, after] = t(locale, "What each spec usually means. On every phone page, these lines come with that phone's own figures and sources, for example {name}.", { name: "\u0000" }).split("\u0000");
                  return (
                    <>
                      {before}
                      <a href={href(locale, `/phones/${demo[0].slug}/`)}>{demo[0].name}</a>
                      {after}
                    </>
                  );
                })()}
              </p>
            )}
          </div>
        </section>

        <section className="cn-scene" id="cn-chain" data-scene="chain" aria-label={t(locale, "How Basis works")}>
          <div className="cn-col">
            <p className="cn-eyebrow">{t(locale, "How Basis simplifies")}</p>
            <h2>{t(locale, "Three questions for every device.")}</h2>
            <ol className="cn-steps cn-live">
              {steps.map((s, i) => (
                <li key={s.n} data-step={i} className={`${i === 0 ? "on" : ""}${i >= 1 ? " tr" : ""}`.trim() || undefined}>
                  <small>0{i + 1}</small>
                  {s.n}
                </li>
              ))}
            </ol>
            <p className="cn-stepdesc cn-live" data-cn="stepDesc">{steps[0].d}</p>
            <ol className="cn-plain">
              {steps.map((s) => (
                <li key={s.n}>
                  <b>{s.n}</b>
                  <span>{s.d}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="cn-scene" id="cn-match" data-scene="match" aria-label={t(locale, "Try the matcher")}>
          <div className="cn-col">
            <p className="cn-eyebrow">{t(locale, "Try it · real scores")}</p>
            <h2>{t(locale, "Say what you need. Basis does the sorting.")}</h2>
            <div className="cn-chips" role="group" aria-label={t(locale, "What you use your phone for")}>
              {CHIPS.map((c, i) => (
                <button
                  key={c}
                  type="button"
                  className="cn-chip"
                  aria-pressed={picked.includes(i)}
                  onClick={() => setPicked((p) => (p.includes(i) ? p.filter((x) => x !== i) : [...p, i]))}
                >
                  {t(locale, c)}
                </button>
              ))}
            </div>
            <p className="cn-result" aria-live="polite">
              {result ? (
                <>
                  {result[0]}
                  <b>
                    <a href={href(locale, `/phones/${demo[best].slug}/`)}>{demo[best].name}</a>
                  </b>
                  {result[1]}
                </>
              ) : (
                t(locale, "Pick at least one thing above.")
              )}
            </p>
            <div className="cn-row">
              <a className="cn-btn amber" href={href(locale, "/find-my-phone/")}>
                {t(locale, "Use the real matcher")} <span aria-hidden="true">{a}</span>
              </a>
            </div>
            <p className="cn-fine">
              {t(locale, "Real scores from Basis's own data for {shown} sample phones. All {n} phones have a page with their scores and evidence. This demo averages the areas you pick; the full matcher weighs every phone by your own priorities.", {
                shown: demo.length,
                n: total,
              })}
            </p>
          </div>
        </section>
        <div className="cn-bls" data-cn="bls" aria-hidden="true" />

        <section className="cn-scene" id="cn-go" data-scene="go" aria-label={t(locale, "Get started")}>
          <div className="cn-col">
            <p className="cn-eyebrow">{t(locale, "Ready?")}</p>
            <h2>{t(locale, "The right phone, with the proof.")}</h2>
            <p className="cn-lede">
              {t(locale, "Every phone is explained the same way, with the evidence behind it. Anything we can't verify is marked Data pending, never guessed.")}
            </p>
            <div className="cn-row">
              <a className="cn-btn amber" href={href(locale, "/phones/")}>
                {t(locale, "Browse the phones")} <span aria-hidden="true">{a}</span>
              </a>
              <button className="cn-btn ghost cn-live" type="button" data-go="hero">
                {t(locale, "Back to the top")}
              </button>
            </div>
          </div>
        </section>
      </div>
    </section>
  );
}
