import type { ReactNode } from "react";
import { SITE } from "../lib/site.ts";

const updated = new Date(`${SITE.legalUpdated}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** Page head shared by the privacy policy, terms and cookie policy. */
export function LegalHead({ eyebrow, title, lede }: { eyebrow: string; title: string; lede: ReactNode }) {
  return (
    <section className="page-head section-shell">
      <p className="eyebrow">{eyebrow}</p>
      <h1>{title}</h1>
      <p className="lede">{lede}</p>
      <p className="updated">Last updated {updated}</p>
    </section>
  );
}

/** How to reach the operator. Falls back to the contact page while no inbox is published. */
export function ContactLine() {
  return SITE.contactEmail ? (
    <a className="text-link" href={`mailto:${SITE.contactEmail}`}>
      {SITE.contactEmail}
    </a>
  ) : (
    <a className="text-link" href="/contact/">
      the address on the contact page
    </a>
  );
}

export const OPERATOR = `${SITE.operator.name}, an individual based in ${SITE.operator.country}`;
