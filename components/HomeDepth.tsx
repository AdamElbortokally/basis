"use client";

import { useEffect } from "react";

// Wiring for the home page's threshold and depth reveals (CSS: the end of app/themes.css; notes: CLAUDE.md,
// "Threshold"). Server HTML is complete and fully visible; this only switches the reveal styles on after load.
//  - rv-ready + data-rv-mode="css": browsers with scroll-driven animations (animation-timeline: view()) need nothing more.
//  - data-rv-mode="io": everything else gets an IntersectionObserver that adds .rv-in; anything already scrolled
//    past (scroll restoration, back button) is revealed straight away, so nothing is left invisible.
//  - Reduced motion: nothing is switched on at all (the CSS shows the static seam only).
//  - html[data-lite="1"] (set here for slow devices, and by the tour's Lite switch) turns the movement off in CSS.

// Keep in step with the reveal selector list in app/themes.css.
const TARGETS = ".home-site [data-rv], .home-site .feature-row > *, .home-site .tools-grid > *, .home-site .hero-chain > li, .home-site .method-grid > *";

export function HomeDepth() {
  useEffect(() => {
    const root = document.documentElement;
    const site = document.querySelector<HTMLElement>(".home-site");
    const rail = document.querySelector<HTMLElement>(".depth-rail");
    const cine = document.querySelector<HTMLElement>(".cine");
    if (!site) return;
    const cleanups: Array<() => void> = [];

    // Same default as the tour: Lite starts on for low-end devices until the visitor chooses otherwise.
    if (!root.dataset.lite) {
      let stored: string | null = null;
      try {
        stored = localStorage.getItem("basis-lite");
      } catch {
        // storage blocked: use the device hints only
      }
      const n = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
      const lowEnd = !!((n.deviceMemory && n.deviceMemory <= 4) || (n.hardwareConcurrency && n.hardwareConcurrency <= 4) || n.connection?.saveData);
      if (stored === "1" || (stored === null && lowEnd)) root.dataset.lite = "1";
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const targets = Array.from(site.querySelectorAll<HTMLElement>(TARGETS));
    const scrollDriven = typeof CSS !== "undefined" && CSS.supports("animation-timeline: view()");
    if (scrollDriven) {
      site.dataset.rvMode = "css";
    } else if ("IntersectionObserver" in window) {
      site.dataset.rvMode = "io";
      const io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            // intersecting, or already above the viewport (restored scroll position): show it
            if (e.isIntersecting || e.boundingClientRect.top < 0) {
              e.target.classList.add("rv-in");
              io.unobserve(e.target);
              window.setTimeout(() => e.target.classList.add("rv-done"), 1000);
            }
          }
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.05 },
      );
      targets.forEach((el) => io.observe(el));
      cleanups.push(() => io.disconnect());
    } else {
      return; // nothing to drive the reveal: leave everything visible
    }
    site.classList.add("rv-ready");

    // Depth rail: where the tour ends along the page, and which side of it the visitor is on.
    if (rail && cine) {
      const place = () => {
        const doc = document.documentElement.scrollHeight - window.innerHeight;
        if (doc > 0) rail.style.setProperty("--rail-split", Math.min(0.95, Math.max(0.05, (cine.offsetTop + cine.offsetHeight - window.innerHeight) / doc)).toFixed(4));
      };
      place();
      const later = window.setTimeout(place, 1500);
      cleanups.push(() => window.clearTimeout(later));
      window.addEventListener("resize", place, { passive: true });
      cleanups.push(() => window.removeEventListener("resize", place));
      if ("IntersectionObserver" in window) {
        // "Intro" while the tour covers the middle of the screen, "The site" once it has left
        const io2 = new IntersectionObserver(([e]) => (rail.dataset.on = e.isIntersecting ? "intro" : "site"), { rootMargin: "-50% 0px -50% 0px" });
        io2.observe(cine);
        cleanups.push(() => io2.disconnect());
      }
      rail.dataset.on = "intro";
    }
    return () => cleanups.forEach((f) => f());
  }, []);
  return null;
}
