"use client";

import { useEffect, useRef, useState } from "react";
import type { PhoneData } from "../lib/types.ts";
import { Price } from "./Price.tsx";

export type StripArea = { id: string; label: string; score: string | null; provisional: boolean };
export type StripJump = { id: string; label: string };

/**
 * The phone page's "at a glance" strip. It slides in under the header once the hero has scrolled away and
 * keeps the name, overall score, the five area scores, the price in the chosen country and a jump menu
 * (with scroll-spy) in reach. All text arrives already translated from the server page. Without JavaScript
 * it stays hidden and the page reads exactly as before; with reduced motion it still appears, just without
 * the slide.
 */
export function PhoneStrip({
  brand,
  model,
  overall,
  overallLabel,
  areas,
  jumps,
  phone,
  heroId,
  regionLabel,
  jumpLabel,
}: {
  brand: string;
  model: string;
  overall: string | null;
  overallLabel: string;
  areas: StripArea[];
  jumps: StripJump[];
  phone: Pick<PhoneData, "identity" | "pricing">;
  heroId: string;
  regionLabel: string;
  jumpLabel: string;
}) {
  const [shown, setShown] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const hero = document.getElementById(heroId);
    let raf = 0;
    const update = () => {
      raf = 0;
      const head = (document.querySelector(".site-header") as HTMLElement | null)?.offsetHeight ?? 68;
      const heroBottom = hero ? hero.getBoundingClientRect().bottom : 0;
      setShown(heroBottom < head + 8);
      // Scroll-spy: the last section whose top has passed just under the header and strip.
      const line = head + 120;
      let cur: string | null = null;
      for (const j of jumps) {
        // Inside a closed fold a section has no place of its own yet: use the fold's row.
        const at = document.getElementById(j.id);
        const el = at?.closest("details.fold:not([open])") ?? at;
        if (el && el.getBoundingClientRect().top <= line) cur = j.id;
      }
      setActive(cur);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [heroId, jumps]);

  // Keep the active link visible inside the scrolling menu on narrow screens.
  useEffect(() => {
    const nav = navRef.current;
    const a = nav?.querySelector<HTMLElement>('a[aria-current="location"]');
    if (nav && a && nav.scrollWidth > nav.clientWidth) a.scrollIntoView({ inline: "center", block: "nearest", behavior: "auto" });
  }, [active]);

  return (
    <div className={`pstrip${shown ? " on" : ""}`} role="region" aria-label={regionLabel} aria-hidden={!shown} inert={!shown}>
      <div className="pstrip-in">
        <div className="pstrip-id">
          <b className="pstrip-name">
            <span className="pstrip-brand">{brand} </span>
            {model}
          </b>
          <span className="pstrip-overall" aria-label={`${overallLabel}: ${overall ?? "—"}`}>
            <em>{overallLabel}</em> <strong>{overall ?? "—"}</strong>
          </span>
        </div>
        <ul className="pstrip-areas">
          {areas.map((a) => (
            <li key={a.id} className={a.provisional ? "prov" : undefined}>
              <span>{a.label}</span>
              <b>{a.score ?? "—"}</b>
            </li>
          ))}
        </ul>
        <span className="pstrip-price">
          <Price phone={phone} withNote={false} inline />
        </span>
        <nav className="pstrip-jump" aria-label={jumpLabel} ref={navRef}>
          {jumps.map((j) => (
            <a key={j.id} href={`#${j.id}`} aria-current={active === j.id ? "location" : undefined}>
              {j.label}
            </a>
          ))}
        </nav>
      </div>
    </div>
  );
}
