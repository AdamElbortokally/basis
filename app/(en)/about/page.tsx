import type { Metadata } from "next";
import { OG_IMAGES, SITE } from "../../lib/site.ts";

export const metadata: Metadata = {
  title: "About Basis",
  description: "Basis explains what smartphone hardware actually lets you do — for buyers who want an answer and enthusiasts who want to check the work.",
  alternates: { canonical: "/about/" },
  openGraph: { title: "About | Basis", description: "Why Basis exists and how it works.", url: "/about/", images: OG_IMAGES },
};

export default function About() {
  return (
    <>
      <section className="page-head section-shell">
        <p className="eyebrow">About</p>
        <h1>Technology, translated.</h1>
        <p className="verdict">{SITE.philosophy}</p>
      </section>
      <section className="section section-shell">
        <div className="prose">
          <p>
            Spec sheets list what a phone has. Basis explains what that hardware lets you do, who benefits, and where the benefit stops being
            true. A normal buyer should understand a phone in a couple of minutes; an enthusiast should be able to inspect every factor,
            source and formula behind the verdict.
          </p>
          <h2>What Basis is not</h2>
          <p>
            Basis is not a live price tracker or a lab, and it publishes no overall leaderboard: phones are ranked only against the priorities
            you choose. It interprets publicly available specifications and independent testing, labels manufacturer claims as claims, and
            leaves gaps visible. Each phone page shows the month its analysis was last updated.
          </p>
          <h2>How it stays honest</h2>
          <p>
            Scores are computed from sourced factors by a published rubric; nothing is hand-scored. A validation step runs on every build and
            fails it if, for example, a figure has no source, a pending factor carries a value, or a phone is not yet released.
          </p>
          <p>
            <a className="text-link" href="/methodology/">
              Read the methodology <span>→</span>
            </a>
          </p>
        </div>
      </section>
    </>
  );
}
