import type { Metadata } from "next";
import { Advisor } from "../components/Advisor.tsx";
import { ConsequenceCards } from "../components/ConsequenceCards.tsx";
import { Matcher } from "../components/Matcher.tsx";
import { PhoneCard } from "../components/PhoneCard.tsx";
import { PhoneIllustration } from "../components/PhoneIllustration.tsx";
import { matcherPhones, phones } from "../lib/phones.ts";
import { scorePhone } from "../lib/scoring.ts";
import { OG_IMAGES, SITE } from "../lib/site.ts";

export const metadata: Metadata = {
  title: { absolute: "Basis — What phone specs actually change" },
  description:
    "Basis translates smartphone specs into what they change for you: spec → hardware → capability → real-world benefit, with computed scores and every source shown.",
  alternates: { canonical: "/" },
  openGraph: { title: "Basis — Technology, translated.", description: "What smartphone hardware actually lets you do.", url: "/", images: OG_IMAGES },
};

export default function Home() {
  const featured = [...phones].sort((a, b) => scorePhone(b).coverage - scorePhone(a).coverage).slice(0, 4);
  const heroPhone = featured[0];
  return (
    <>
      <section className="hero home-hero section-shell" aria-labelledby="home-title">
        <p className="eyebrow">Phone intelligence, not spec sheets</p>
        <div className="hero-layout">
          <div className="hero-copy">
            <h1 id="home-title">Technology, translated.</h1>
            <p className="philosophy">{SITE.philosophy}</p>
            <p>
              <a className="text-link" href="/phones/">
                Browse the phones <span>→</span>
              </a>
              {"  "}
              <span style={{ display: "inline-block", width: 24 }} />
              <a className="text-link" href="#matcher">
                Find my phone <span>↓</span>
              </a>
            </p>
          </div>
          {heroPhone ? <PhoneIllustration phone={heroPhone} /> : null}
        </div>
      </section>

      <section className="section section-shell" aria-labelledby="problem-title">
        <div className="problem">
          <h2 id="problem-title">Specs tell you what exists. They don&rsquo;t tell you what it changes.</h2>
          <p>
            A 5× periscope, a vapor chamber or a bigger battery only matters if it changes something you do. Basis follows each spec to its
            consequence — and stops where the evidence stops.
          </p>
        </div>
      </section>

      <section className="basis-moment section-shell" aria-labelledby="method-title">
        <div>
          <p className="eyebrow">The Basis method</p>
          <h2 id="method-title">Every claim follows the same chain.</h2>
        </div>
        <ol className="hero-chain">
          <li>
            <b>Specification</b>
            <span>What the manufacturer lists</span>
          </li>
          <li>
            <b>Hardware</b>
            <span>The component or system that delivers it</span>
          </li>
          <li>
            <b>Capability</b>
            <span>What that hardware can actually do</span>
          </li>
          <li>
            <b>Real-world benefit</b>
            <span>What changes for an owner</span>
          </li>
          <li>
            <b>Best use case</b>
            <span>Who should care, and who shouldn&rsquo;t</span>
          </li>
        </ol>
      </section>

      <section className="section section-shell" aria-labelledby="cq-title">
        <div className="section-heading" style={{ marginBottom: 32 }}>
          <p className="eyebrow">Spec to consequence</p>
          <h2 id="cq-title">Open a spec. See what it changes.</h2>
          <p>Each card follows one common specification through to its practical effect, and says where the effect stops being reliable.</p>
        </div>
        <ConsequenceCards />
      </section>

      <section className="section section-shell" aria-labelledby="tools-title">
        <div className="section-heading" style={{ marginBottom: 32 }}>
          <p className="eyebrow">Ways to decide</p>
          <h2 id="tools-title">Tools that start from you, not the spec sheet.</h2>
        </div>
        <div className="tools-grid">
          <a className="tool lift" href="/upgrade/">
            <b>Upgrade check</b>
            <span>Pick the phone you have and the one you&rsquo;re eyeing. See what you&rsquo;d gain and what you&rsquo;d give up.</span>
          </a>
          <a className="tool lift" href="/translate/">
            <b>Spec translator</b>
            <span>Paste any phone&rsquo;s spec sheet — even one Basis hasn&rsquo;t reviewed — and see what each figure means.</span>
          </a>
          <a className="tool lift" href="/best/">
            <b>Best by budget</b>
            <span>The strongest phone at each price, computed from evidence, with ties called as ties.</span>
          </a>
          <a className="tool lift" href="/evidence/">
            <b>Evidence ledger</b>
            <span>What Basis has measured, what is only claimed, and which tests are still missing.</span>
          </a>
        </div>
      </section>

      <section className="section section-shell" aria-labelledby="featured-title">
        <div className="section-heading" style={{ marginBottom: 32 }}>
          <p className="eyebrow">Featured phones</p>
          <h2 id="featured-title">Read a phone in two minutes.</h2>
          <p>The verdict up top for buyers. The factors, sources and formulas underneath for anyone who wants to check the work.</p>
        </div>
        <div className="feature-row">
          {featured.map((p) => (
            <PhoneCard key={p.identity.slug} phone={p} compact />
          ))}
        </div>
        <p style={{ marginTop: 24 }}>
          <a className="text-link" href="/phones/">
            All {phones.length} phones <span>→</span>
          </a>
        </p>
      </section>

      {SITE.askBasis ? (
        <section className="section section-shell" aria-labelledby="ask-title">
          <div className="ask-home">
            <div>
              <p className="eyebrow">Ask Basis</p>
              <h2 id="ask-title" className="ask-title">
                Or just ask.
              </h2>
              <p className="lede-muted">
                Describe how you use your phone. The AI advisor is instructed to answer only from Basis&rsquo;s own scores and evidence, to name
                the compromise, and to say when something hasn&rsquo;t been measured.
              </p>
              <p>
                <a className="text-link" href="/ask/">
                  Open Ask Basis <span>→</span>
                </a>
              </p>
            </div>
            <Advisor names={Object.fromEntries(phones.map((p) => [p.identity.slug, p.identity.model]))} compact />
          </div>
        </section>
      ) : null}

      <section id="matcher" className="matcher" aria-labelledby="matcher-title">
        <div className="matcher-inner section-shell">
          <div className="matcher-intro">
            <p className="eyebrow">Find my phone</p>
            <h2 id="matcher-title">Start with what you&rsquo;ll actually do.</h2>
            <p>
              Weight your priorities. Your fit is a weighted average of each phone&rsquo;s computed scores — transparent, never a hidden
              recommendation model. Priorities without scored data are named, not guessed.
            </p>
            <p>
              <a className="text-link" href="/find-my-phone/" style={{ color: "var(--m-accent)", borderColor: "var(--m-line)" }}>
                Open the full matcher <span>→</span>
              </a>
            </p>
          </div>
          <div className="matcher-panel">
            <Matcher phones={matcherPhones} />
          </div>
        </div>
      </section>

      <section className="methodology" aria-labelledby="methodology-title">
        <div className="section-shell">
          <p className="eyebrow">Methodology</p>
          <h2 id="methodology-title">Scores should be inspectable.</h2>
          <div className="method-grid">
            <article>
              <b>Computed, not typed</b>
              <p>Every score is calculated from weighted factors with a fixed rubric. Every phone page shows the formula behind each score.</p>
            </article>
            <article>
              <b>Claims are labelled</b>
              <p>Official specifications, manufacturer claims, independent measurements and Basis analysis are always shown separately.</p>
            </article>
            <article>
              <b>Gaps stay visible</b>
              <p>A missing test stays &ldquo;Data pending&rdquo;. It is excluded from the score and lowers evidence coverage instead.</p>
            </article>
          </div>
          <p style={{ marginTop: 32 }}>
            <a className="text-link" href="/methodology/">
              Read the full methodology <span>→</span>
            </a>
          </p>
        </div>
      </section>
    </>
  );
}
