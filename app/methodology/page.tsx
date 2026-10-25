import type { Metadata } from "next";
import { DROP_SHOW_DAYS } from "../../lib/prices.ts";
import { EvidenceLegend } from "../../components/Evidence.tsx";
import { FACTORS, GROUPS } from "../../lib/rubrics.ts";
import { CLASS_CPU_FLOORS, CLASS_PRICE_LIMITS } from "../../lib/scoring.ts";
import { PRIORITY_IDS } from "../../lib/types.ts";
import { OG_IMAGES } from "../../lib/site.ts";

export const metadata: Metadata = {
  title: "Methodology — how Basis scores phones",
  description:
    "What Basis measures, how computed scores work, the evidence hierarchy, claims vs measurements, missing data, evidence coverage and why Basis doesn't rank raw specs.",
  alternates: { canonical: "/methodology/" },
  openGraph: { title: "Methodology | Basis", description: "How Basis turns sourced evidence into inspectable scores.", url: "/methodology/", images: OG_IMAGES },
};

const CLASS_LABELS: Record<string, string> = { budget: "under $400", mid: "$400–799", "lower-flagship": "$800–1,099" };

export default function Methodology() {
  return (
    <>
      <section className="page-head section-shell">
        <p className="eyebrow">Methodology</p>
        <h1>Scores should be inspectable.</h1>
        <p className="lede">A specification is not the outcome. It is the starting point of the analysis. This page explains every step from a source to a score.</p>
      </section>

      <section className="section section-shell">
        <div className="split">
          <div>
            <p className="eyebrow">01</p>
            <h2>What Basis measures</h2>
          </div>
          <div className="prose">
            <p>
              Basis starts with a use case — photography, video, gaming, productivity, battery — and asks what hardware enables it and what
              that changes for an owner. Every phone page follows the same chain: <b>specification → hardware → capability → real-world benefit
              → best use case</b>.
            </p>
            <p>
              Travel, AI and value are additional reads used by Find my phone. They use the same method but are not full deep dives.
            </p>
          </div>
        </div>
      </section>

      <section className="section section-shell">
        <div className="split">
          <div>
            <p className="eyebrow">02</p>
            <h2>How scores work</h2>
          </div>
          <div className="prose">
            <p>Scores are computed, never typed. Three steps:</p>
            <ol>
              <li>
                <b>Rate each factor.</b> A fixed rubric turns a sourced value into a 0–10 rating. The same rubric applies to every phone, so a
                rating means the same thing everywhere.
              </li>
              <li>
                <b>Weight and average.</b> Category score = Σ(weight × rating) ÷ Σ(weights of evidenced factors).
              </li>
              <li>
                <b>Report coverage.</b> Evidence coverage = evidenced weight ÷ total weight. It sits next to every score.
              </li>
            </ol>
            <p>
              The overall read on a phone page is the plain mean of its five use-case scores. Every score on the site opens a &ldquo;How
              this score was calculated&rdquo; panel with the actual numbers.
            </p>
            <h3 id="prices">Local prices and currencies</h3>
            <p>
              Choose SAR or EGP in the header to see prices for Saudi Arabia or Egypt. Basis shows a local price only when it comes from the
              brand&rsquo;s own official store: every time the site updates (at least daily), it reads the price that store page publishes in its
              structured product data for each configuration (256 GB, 512 GB…), and records the date. It only reads pages the store&rsquo;s
              robots.txt allows, and never shops, marketplaces or forums. A price that hasn&rsquo;t been re-confirmed for three weeks is hidden.
            </p>
            <p>
              Once a day the same pages are also read into a price history, one reading per configuration per store. A price drop is marked
              (&ldquo;↓ 4,000 EGP&rdquo;) only when the same configuration at the same store is cheaper than its previous recorded price, for{" "}
              {DROP_SHOW_DAYS} days after the drop, so a cheaper storage size coming back in stock is never called a drop. &ldquo;Watch this
              price&rdquo; on a phone page saves that price on your device, and Basis shows a banner on your next visit if it has fallen.
            </p>
            <p>
              Where no official local price is tracked, Basis converts the US launch price at a dated exchange rate (from ExchangeRate-API) and says
              so. That is a conversion, not a local price: taxes and import costs mean shop prices can be quite different. Prices never affect any
              score except Value, which always uses the launch price.
            </p>
            <h3 id="price-classes">Scored against phones at a similar price</h3>
            <p>
              A $300 phone shouldn&rsquo;t read as a failure because it isn&rsquo;t a $1,300 flagship. So a phone&rsquo;s own page rates it
              against phones in its price class: under ${CLASS_PRICE_LIMITS[0][1]}, ${CLASS_PRICE_LIMITS[0][1]}–$
              {CLASS_PRICE_LIMITS[1][1] - 1}, ${CLASS_PRICE_LIMITS[1][1]}–${(CLASS_PRICE_LIMITS[2][1] - 1).toLocaleString("en-US")}, and $
              {CLASS_PRICE_LIMITS[2][1].toLocaleString("en-US")} and up, by launch price. A phone with no official price is placed by its
              measured Geekbench 6 multi-core score, next to priced phones with similar chips (
              {CLASS_CPU_FLOORS.map(([, f]) => f.toLocaleString("en-US")).join(", ")} points are the lower edges of the top three classes).
            </p>
            <p>
              Within a class, the same factors and weights apply. Only the 10/10 mark moves for hardware that is out of reach at that price:
              for example, 4K at 60fps rates 10 for a mid-range phone, where 120fps is needed at the top. Where the mark moves, the
              calculation panel says so. Nothing else changes, and a missing feature still rates as missing.
            </p>
            <p>
              Comparisons of two phones from different classes, and Find my phone, use the full-market scale, because they rank phones
              against each other. That is why a phone can read 6/10 on its own page and lower next to a flagship.
            </p>
          </div>
        </div>
      </section>

      <section className="section section-shell">
        <div className="split">
          <div>
            <p className="eyebrow">03</p>
            <h2>The evidence hierarchy</h2>
          </div>
          <div className="prose">
            <p>Every figure carries one of six evidence types, always shown separately:</p>
            <EvidenceLegend />
            <ul className="hierarchy">
              <li>
                <b>Independent measurement</b>
                <span>A third party tested the phone: battery runtime (GSMArena), benchmarks (Notebookcheck, GSMArena), camera tests (DXOMARK).</span>
              </li>
              <li>
                <b>Independent report</b>
                <span>
                  A hardware detail the manufacturer does not print but a full independent review identifies in its own text — used only for the
                  main camera&apos;s sensor size (for example, a review naming the exact sensor). Spec-database pages never count.
                </span>
              </li>
              <li>
                <b>Official specification</b>
                <span>A fact the manufacturer lists on its spec sheet: sensor size, refresh rate, capacity, price.</span>
              </li>
              <li>
                <b>Manufacturer claim</b>
                <span>A benefit or feature the manufacturer asserts but that has not been independently tested here, such as a cooling design or an update promise.</span>
              </li>
              <li>
                <b>Basis analysis</b>
                <span>Our interpretation: the reasoning chains, verdicts and the rubrics themselves.</span>
              </li>
              <li>
                <b>Data pending</b>
                <span>Not published, not tested, or not verifiable. Excluded from scores.</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section className="section section-shell">
        <div className="split">
          <div>
            <p className="eyebrow">04</p>
            <h2>Claims vs measurements</h2>
          </div>
          <div className="prose">
            <p>
              A manufacturer claim is never displayed as a measurement. &ldquo;Up to 40% better sustained performance&rdquo; is a claim;
              a 3DMark stress-test stability figure from a reviewer is a measurement. Validation fails the build if a figure labelled
              independent comes from the manufacturer itself.
            </p>
            <p>
              Figures that appear only in third-party spec databases — for example a battery capacity a manufacturer does not publish — are
              neither official nor measured. Basis shows them in a note and leaves the factor pending.
            </p>
            <p>
              Marketing terms such as &ldquo;optical-quality&rdquo; zoom describe crops of a sensor. Basis scores native optical zoom only.
            </p>
          </div>
        </div>
      </section>

      <section className="section section-shell">
        <div className="split">
          <div>
            <p className="eyebrow">05</p>
            <h2>Missing data and evidence coverage</h2>
          </div>
          <div className="prose">
            <p>
              A missing test stays &ldquo;Data pending&rdquo;. It is removed from the score and lowers evidence coverage instead of being filled
              with an estimate. A factor whose source link could not be verified is treated the same way.
            </p>
            <p>
              Read the two numbers together: the score says how good the evidence looks; coverage says how much evidence there is. Because
              pending factors are dropped rather than guessed, a thinly evidenced score can look better than it is. So below 60% coverage a
              score is marked <b>provisional</b>: it is still shown, but it is not used to rank phones in Find my phone, to name a winner in
              a comparison, or to build the overall score. The overall score is only given when all five use cases reach 60%. When sources or regions disagree — battery capacity often differs between China and global
              models — both figures are shown and the note says which one is scored (for capacity, the lower one).
            </p>
            <p>Find my phone excludes priorities without enough evidence and says so, and ranks phones with complete evidence for your priorities ahead of phones without it.</p>
          </div>
        </div>
      </section>

      <section className="section section-shell">
        <div className="split">
          <div>
            <p className="eyebrow">06</p>
            <h2>Why Basis doesn&rsquo;t rank raw specs</h2>
          </div>
          <div className="prose">
            <p>
              A bigger number is not always a better phone. A larger battery can last less than a smaller one in a more efficient phone; a
              vapor chamber can still throttle; a 200MP sensor can produce worse photos than a 50MP one. That is why measured outcomes —
              endurance, sustained performance, camera tests — carry the largest weights, and specs carry less.
            </p>
            <p>Basis does not publish a single ranked list. It answers what a phone lets you do, and for whom.</p>
          </div>
        </div>
      </section>

      <section className="section section-shell" aria-labelledby="rubrics-title">
        <div className="section-heading" style={{ marginBottom: 24 }}>
          <p className="eyebrow">07 · The rubrics</p>
          <h2 id="rubrics-title">Every weight and threshold.</h2>
          <p>These are Basis analysis choices. They are published so you can disagree with them precisely.</p>
        </div>
        <div className="table-wrap" tabIndex={0} role="region" aria-label="Rubrics and weights">
          <table>
            <thead>
              <tr>
                <th scope="col">Priority</th>
                <th scope="col">Factor</th>
                <th scope="col">Weight</th>
                <th scope="col">Rubric</th>
              </tr>
            </thead>
            <tbody>
              {PRIORITY_IDS.flatMap((id) =>
                GROUPS[id].factors.map((f, i) => (
                  <tr key={`${id}-${f.key}`}>
                    <td>{i === 0 ? GROUPS[id].name : ""}</td>
                    <td>
                      {FACTORS[f.key].name}
                      <small>{FACTORS[f.key].meaning}</small>
                    </td>
                    <td className="num">{f.weight}%</td>
                    <td>
                      {FACTORS[f.key].rubricNote}
                      {(() => {
                        const r = FACTORS[f.key].rubric;
                        const cb = r.kind === "numeric" ? r.classBest : undefined;
                        return cb ? (
                          <small>
                            10/10 mark in lower price classes:{" "}
                            {(Object.entries(cb) as [string, number][]).map(([k, v]) => `${CLASS_LABELS[k]} ${v.toLocaleString("en-US")}`).join(" · ")}
                          </small>
                        ) : null;
                      })()}
                    </td>
                  </tr>
                )),
              )}
            </tbody>
          </table>
        </div>
        <p className="fine-print">
          Value is price-based: it rates the launch price in US dollars. When a phone had no US launch, Basis uses the brand&apos;s own
          official launch price in another currency (never a store price), converts it at a stated, dated rate and labels it
          &ldquo;converted&rdquo;. Find Value next to the other scores rather than as a verdict on its own. See
          also the <a className="text-link" href="/sources/">full source list</a>.
        </p>
      </section>
    </>
  );
}
