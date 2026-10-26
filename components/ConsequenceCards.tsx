"use client";

import { useState } from "react";
import { msg, t } from "../lib/i18n.ts";
import { useLocale } from "../lib/locale.tsx";

// General explanations (Basis analysis). No phone-specific facts live here.
const CARDS = [
  {
    spec: msg("LTPO display"),
    hardware: msg("A backplane that can vary refresh rate on the fly"),
    capability: msg("Drops to a very low refresh rate on static content, rises to 120Hz when things move"),
    benefit: msg("Smooth scrolling without paying the battery cost all day; practical always-on display"),
    caveat: msg("Benefit depends on software tuning. Endurance still needs an independent test."),
  },
  {
    spec: msg("Vapor chamber"),
    hardware: msg("A sealed chamber that spreads heat away from the chip"),
    capability: msg("Can delay thermal throttling under long loads"),
    benefit: msg("Games and long video recordings may hold performance longer"),
    caveat: msg("Its presence is a claim. Only a sustained stress test shows how much it helps."),
  },
  {
    spec: msg("Larger main sensor"),
    hardware: msg("More light-gathering area behind the main lens"),
    capability: msg("Cleaner images in dim light and more natural background blur"),
    benefit: msg("Fewer smeared night shots and portraits that look less processed"),
    caveat: msg("Processing matters as much as size. Independent camera tests settle it."),
  },
  {
    spec: msg("5× periscope telephoto"),
    hardware: msg("A folded lens that reaches long focal lengths optically"),
    capability: msg("Real optical detail at distance instead of cropping the main camera"),
    benefit: msg("Concerts, kids' sports, wildlife and architecture without walking closer"),
    caveat: msg("'Optical-quality' zoom marketing usually means a crop. Basis scores native optical zoom only."),
  },
  {
    spec: msg("Log and RAW video"),
    hardware: msg("Flat-profile and lightly processed recording formats"),
    capability: msg("Keeps highlight and shadow detail for grading later"),
    benefit: msg("Footage that cuts in with a dedicated camera in an edit"),
    caveat: msg("Only useful if you grade footage. Files are large and need a workflow."),
  },
  {
    spec: msg("Bigger battery (mAh)"),
    hardware: msg("More stored energy"),
    capability: msg("A higher ceiling for screen-on time"),
    benefit: msg("Possibly a full day for heavier users"),
    caveat: msg("Efficiency decides real endurance. Basis weights measured endurance above mAh."),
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
