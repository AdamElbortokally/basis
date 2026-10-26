import type { Metadata } from "next";
import { Advisor } from "../../components/Advisor.tsx";
import { phones } from "../../lib/phones.ts";
import { OG_IMAGES, SITE } from "../../lib/site.ts";

export const metadata: Metadata = {
  title: "Ask Basis — an AI phone advisor built on Basis's evidence",
  description: "Ask which phone fits you in plain words. An AI advisor given Basis's published phones, computed scores and evidence coverage. It can make mistakes, so check the phone page.",
  alternates: { canonical: "/ask/" },
  openGraph: { title: "Ask Basis | Basis", description: "An AI phone advisor built on Basis's own evidence.", url: "/ask/", images: OG_IMAGES },
  // Kept out of search results until the advisor is switched on.
  robots: SITE.askBasis ? undefined : { index: false, follow: true },
};

export default function AskPage() {
  const names = Object.fromEntries(phones.map((p) => [p.identity.slug, p.identity.model]));
  if (!SITE.askBasis)
    return (
      <section className="page-head section-shell" style={{ paddingBottom: 96 }}>
        <p className="eyebrow">Ask Basis</p>
        <h1>Coming soon.</h1>
        <p className="lede">
          An AI phone advisor you can ask in plain words, built to answer from Basis&rsquo;s own scores and evidence. Until it opens, describe
          what you need in Find my phone.
        </p>
        <p>
          <a className="text-link" href="/find-my-phone/">
            Go to Find my phone <span>→</span>
          </a>
        </p>
      </section>
    );
  return (
    <>
      <section className="page-head section-shell">
        <p className="eyebrow">Ask Basis</p>
        <h1>Ask it like you&rsquo;d ask a friend.</h1>
        <p className="lede">
          An AI advisor given the same {phones.length} phones, scores and evidence coverage you see on this site, and instructed to use nothing
          else and to say when Basis hasn&rsquo;t measured something. Like any AI, it can still make mistakes.
        </p>
      </section>
      <section className="section-shell ask-shell" aria-label="Phone advisor">
        <Advisor names={names} />
        <aside className="ask-aside">
          <p className="detail-label">How it works</p>
          <ol>
            <li>Your question goes to an open AI model (run on Groq) together with Basis&rsquo;s published phone data.</li>
            <li>Scores are computed by the same code as the rest of the site, with their evidence coverage.</li>
            <li>It is instructed to recommend only phones Basis has analysed, and to name the compromise.</li>
          </ol>
          <p className="fine-print">
            Questions are sent to the Basis backend and Groq (United States) only after you tick the agreement box, and are not stored by Basis.
            Don&rsquo;t include personal details. <a href="/privacy/">Privacy policy</a>.
          </p>
          <p>
            <a className="text-link" href="/find-my-phone/">
              Prefer to set priorities yourself? Find my phone <span>→</span>
            </a>
          </p>
        </aside>
      </section>
    </>
  );
}
