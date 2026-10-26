"use client";

import { useState } from "react";
import { t } from "../lib/i18n.ts";
import { useLocale } from "../lib/locale.tsx";

// General explanations (Basis analysis). No phone-specific facts live here.
const CARDS = [
  {
    spec: "LTPO display",
    hardware: "A backplane that can vary refresh rate on the fly",
    capability: "Drops to a very low refresh rate on static content, rises to 120Hz when things move",
    benefit: "Smooth scrolling without paying the battery cost all day; practical always-on display",
    caveat: "Benefit depends on software tuning. Endurance still needs an independent test.",
  },
  {
    spec: "Vapor chamber",
    hardware: "A sealed chamber that spreads heat away from the chip",
    capability: "Can delay thermal throttling under long loads",
    benefit: "Games and long video recordings may hold performance longer",
    caveat: "Its presence is a claim. Only a sustained stress test shows how much it helps.",
  },
  {
    spec: "Larger main sensor",
    hardware: "More light-gathering area behind the main lens",
    capability: "Cleaner images in dim light and more natural background blur",
    benefit: "Fewer smeared night shots and portraits that look less processed",
    caveat: "Processing matters as much as size. Independent camera tests settle it.",
  },
  {
    spec: "5× periscope telephoto",
    hardware: "A folded lens that reaches long focal lengths optically",
    capability: "Real optical detail at distance instead of cropping the main camera",
    benefit: "Concerts, kids' sports, wildlife and architecture without walking closer",
    caveat: "'Optical-quality' zoom marketing usually means a crop. Basis scores native optical zoom only.",
  },
  {
    spec: "Log and RAW video",
    hardware: "Flat-profile and lightly processed recording formats",
    capability: "Keeps highlight and shadow detail for grading later",
    benefit: "Footage that cuts in with a dedicated camera in an edit",
    caveat: "Only useful if you grade footage. Files are large and need a workflow.",
  },
  {
    spec: "Bigger battery (mAh)",
    hardware: "More stored energy",
    capability: "A higher ceiling for screen-on time",
    benefit: "Possibly a full day for heavier users",
    caveat: "Efficiency decides real endurance. Basis weights measured endurance above mAh.",
  },
];

export function ConsequenceCards() {
  const [open, setOpen] = useState<number | null>(0);
  const locale = useLocale();
  return (
    <div className="consequence-grid">
      {CARDS.map((c, i) => {
        const isOpen = open === i;
        return (
          <article className="cq" key={c.spec}>
            <p className="kicker">{t(locale, "Specification")}</p>
            <button type="button" aria-expanded={isOpen} aria-controls={`cq-${i}`} onClick={() => setOpen(isOpen ? null : i)}>
              <span className="spec">
                {t(locale, c.spec)}
                <span aria-hidden="true">{isOpen ? "−" : "+"}</span>
              </span>
            </button>
            <div id={`cq-${i}`} hidden={!isOpen} className="fade-in">
              <ol>
                <li>
                  <b>{t(locale, "Hardware")}</b>
                  {t(locale, c.hardware)}
                </li>
                <li>
                  <b>{t(locale, "Capability")}</b>
                  {t(locale, c.capability)}
                </li>
                <li>
                  <b>{t(locale, "Real-world benefit")}</b>
                  {t(locale, c.benefit)}
                </li>
              </ol>
              <p className="caveat">{t(locale, c.caveat)}</p>
            </div>
          </article>
        );
      })}
    </div>
  );
}
