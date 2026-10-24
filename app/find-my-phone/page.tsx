import type { Metadata } from "next";
import { Matcher } from "../../components/Matcher.tsx";
import { matcherPhones } from "../../lib/phones.ts";
import { FACTORS, GROUPS } from "../../lib/rubrics.ts";
import { PRIORITY_IDS } from "../../lib/types.ts";
import { OG_IMAGES } from "../../lib/site.ts";

export const metadata: Metadata = {
  title: "Find my phone — match phones to your priorities",
  description:
    "Weight photography, video, gaming, battery, productivity, travel, AI and value. Basis shows the best match, the % fit, the compromise and the formula.",
  alternates: { canonical: "/find-my-phone/" },
  openGraph: { title: "Find my phone | Basis", description: "A transparent phone matcher with a visible formula.", url: "/find-my-phone/", images: OG_IMAGES },
};

export default function FindMyPhone() {
  return (
    <>
      <section className="page-head section-shell">
        <p className="eyebrow">Find my phone</p>
        <h1>Start with what you&rsquo;ll actually do.</h1>
        <p className="lede">
          Tell Basis what you need in plain words — it answers straight away with your best fit and why — or set each priority yourself. Basis computes a % fit for every phone from its scores and shows
          exactly how — including which priorities don&rsquo;t have enough evidence yet.
        </p>
      </section>
      <section className="matcher" aria-labelledby="matcher-title">
        <div className="matcher-inner section-shell">
          <div className="matcher-intro">
            <h2 id="matcher-title">The formula</h2>
            <p>fit % = Σ(weight × priority score) ÷ (10 × Σ weight)</p>
            <p>Most important = 3 · Important = 2 · Nice to have = 1 · Off = 0</p>
            <p>
              Priority scores are the same computed scores shown on every phone page. A priority without scored data for a phone is
              excluded from that phone&rsquo;s fit and listed, so you can see how much of your weighting each result rests on.
            </p>
            <p>
              <a className="text-link" href="/methodology/" style={{ color: "var(--m-accent)", borderColor: "var(--m-line)" }}>
                How the scores are built <span>→</span>
              </a>
            </p>
          </div>
          <div className="matcher-panel">
            <Matcher phones={matcherPhones} />
          </div>
        </div>
      </section>
      <section className="section section-shell" aria-labelledby="prio-title">
        <div className="split">
          <div>
            <p className="eyebrow">What each priority uses</p>
            <h2 id="prio-title">No black boxes.</h2>
          </div>
          <div className="table-wrap" tabIndex={0} role="region" aria-label="Factors behind each priority">
            <table>
              <thead>
                <tr>
                  <th scope="col">Priority</th>
                  <th scope="col">Factors and weights</th>
                </tr>
              </thead>
              <tbody>
                {PRIORITY_IDS.map((id) => (
                  <tr key={id}>
                    <td>{GROUPS[id].name}</td>
                    <td>
                      {GROUPS[id].factors.map((f) => `${FACTORS[f.key].name} ${f.weight}%`).join(" · ")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </>
  );
}
