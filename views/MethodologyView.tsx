import { BreadcrumbLd } from "../components/JsonLd.tsx";
import { CHANGELOG } from "../data/changelog.ts";
import { entryIds } from "../lib/changelog.ts";
import { formatDate } from "../lib/dates.ts";
import { EvidenceLegend } from "../components/Evidence.tsx";
import { LearnMore } from "../components/Scores.tsx";
import { countAr, href, msg, t, type Locale } from "../lib/i18n.ts";
import { factorMeaning, factorName, groupName, rubricNote } from "../lib/labels.ts";
import { pageMeta } from "../lib/meta.ts";
import { DROP_SHOW_DAYS } from "../lib/prices.ts";
import { rich } from "../lib/rich.tsx";
import { FACTORS, GROUPS } from "../lib/rubrics.ts";
import { CLASS_CPU_FLOORS, CLASS_PRICE_LIMITS, MIN_COVERAGE, valueModel } from "../lib/scoring.ts";
import { PRIORITY_IDS } from "../lib/types.ts";

export const methodologyMeta = (locale: Locale) =>
  pageMeta(locale, "/methodology/");

const CLASS_LABELS: Record<string, string> = { budget: msg("under $400"), mid: msg("$400–799"), "lower-flagship": msg("$800–1,099") };

const HIERARCHY: [string, string][] = [
  [msg("Independent measurement"), msg("A third party tested the phone: battery runtime (GSMArena), benchmarks (Notebookcheck, GSMArena), camera tests (DXOMARK).")],
  [
    msg("Independent report"),
    msg("A hardware detail the manufacturer does not print but a full independent review identifies in its own text — used only for the main camera's sensor size (for example, a review naming the exact sensor). Spec-database pages never count."),
  ],
  [msg("Official specification"), msg("A fact the manufacturer lists on its spec sheet: sensor size, refresh rate, capacity, price.")],
  [
    msg("Manufacturer claim"),
    msg("A benefit or feature the manufacturer asserts but that has not been independently tested here, such as a cooling design or an update promise."),
  ],
  [
    msg("Confirmed absent"),
    msg("A yes/no feature (satellite messaging, wireless charging, log or RAW video, eSIM) that the manufacturer's full spec sheet does not list, in a section that would list it. It scores the lowest level for that feature, counts as evidence, and is only used for these features, never for a measurement."),
  ],
  [msg("Basis analysis"), msg("Our interpretation: the reasoning chains, verdicts and the rubrics themselves.")],
  [msg("Data pending"), msg("Not published, not tested, or not verifiable. Excluded from scores.")],
];

function Step({ n, title, children }: { n: string; title: string; children: React.ReactNode }) {
  return (
    <section className="section section-shell">
      <div className="split">
        <div>
          <p className="eyebrow">{n}</p>
          <h2>{title}</h2>
        </div>
        <div className="prose">{children}</div>
      </div>
    </section>
  );
}

export function MethodologyView({ locale }: { locale: Locale }) {
  const T = (en: string, vars?: Record<string, string | number>) => t(locale, en, vars);
  const usd = (n: number) => `$${n.toLocaleString("en-US")}`;
  const model = valueModel();
  return (
    <>
      <BreadcrumbLd locale={locale} trail={["/methodology/"]} />
      <section className="page-head section-shell">
        <p className="eyebrow">{T("Methodology")}</p>
        <h1>{T("Scores should be inspectable")}</h1>
        <p className="lede">{T("A specification is not the outcome. It is the starting point of the analysis. This page explains every step from a source to a score.")}</p>
      </section>

      <Step n="01" title={T("What Basis measures")}>
        <p>
          {rich(
            locale,
            "Basis starts with a use case — photography, video, gaming, productivity, battery — and asks what hardware enables it and what that changes for an owner. Every phone page follows the same chain: {chain}.",
            { chain: <b>{T("specification → hardware → capability → real-world benefit → best use case")}</b> },
          )}
        </p>
        <p>{T("Travel and value are additional reads used by Find my phone. They use the same method but are not full deep dives.")}</p>
      </Step>

      <Step n="02" title={T("How scores work")}>
        <p>{T("Scores are computed, never typed. Three steps:")}</p>
        <ol>
          <li>
            {rich(locale, "{b} A fixed rubric turns a sourced value into a 0–10 rating. The same rubric applies to every phone, so a rating means the same thing everywhere.", {
              b: <b>{T("Rate each factor.")}</b>,
            })}
          </li>
          <li>
            {rich(locale, "{b} Category score = sum of (weight × rating) ÷ sum of the weights of evidenced factors.", { b: <b>{T("Weight and average.")}</b> })}
          </li>
          <li>
            {rich(locale, "{b} Evidence coverage = evidenced weight ÷ total weight (base weights; an optional factor counts only once evidenced). It sits next to every score.", { b: <b>{T("Report coverage.")}</b> })}
          </li>
        </ol>
        <p>
          {T(
            "The overall read on a phone page is the plain mean of its five use-case scores. Every score on the site opens a “How this score was calculated” panel with the actual numbers.",
          )}
        </p>
        <h3 id="prices">{T("Local prices and currencies")}</h3>
        <p>
          {T(
            "Choose a country in the header (Egypt, Saudi Arabia, the UAE, Kuwait or Qatar) and prices show in its currency. Basis tracks official-store prices for Egypt and Saudi Arabia; for the other countries it shows the US launch price converted at a dated rate, and says so. Basis shows a local price only when it comes from the brand's own official store: every time the site updates (at least daily), it reads the price the store publishes in its structured product data for each configuration (256 GB, 512 GB…), from the store page or the store's own product data that the page loads, and records the date. It only reads pages the store's robots.txt allows, and never shops, marketplaces or forums. A price that hasn't been re-confirmed for three weeks is hidden.",
          )}
        </p>
        <p>
          {T(
            "Once a day the same pages are also read into a price history, one reading per configuration per store. A price drop is marked (“↓ 4,000 EGP”) only when the same configuration at the same store is cheaper than its previous recorded price, for {days} days after the drop, so a cheaper storage size coming back in stock is never called a drop. “Watch this price” on a phone page saves that price on your device, and Basis shows a banner on your next visit if it has fallen.",
            { days: DROP_SHOW_DAYS },
          )}
        </p>
        <p>
          {T(
            "Where no official local price is tracked, Basis converts the US launch price at a dated exchange rate (from ExchangeRate-API) and says so. That is a conversion, not a local price: taxes and import costs mean shop prices can be quite different. Prices never affect any score except Value, which always uses the launch price.",
          )}
        </p>
        <p>
          {T(
            "A phone page says “Listed on the official [brand] store in Egypt” (or Saudi Arabia) only when Basis checks that brand's own store page for the phone there, with the date of the last price read. Otherwise it says Basis has not found an official listing, which doesn't mean the phone isn't sold there: many phones reach shops through distributors and carriers, and Basis only reads official brand stores. Find my phone can be limited to listed phones.",
          )}
        </p>
        <h3 id="local-value">{T("Value, and Value at local prices")}</h3>
        <p>
          {rich(
            locale,
            "{what} Cheap is not good value: the cheapest phones used to score best, although a better phone almost always costs more. Value now asks how much more (or less) a phone delivers than its price typically buys. Basis fits a straight line through ln(price) and overall score across every phone that has a launch price and a full overall score ({n} today); that line is what a price “typically buys”. A phone's Value is 5 + 2 × (its overall score − the line at its price), kept between 0 and 10. So 5 is fair, 6 means half a point above the line, 8 means one and a half points above it, and it is never a measure of how cheap the phone is. The line is refitted at every build, and each phone is judged against the line fitted without it, so it cannot help set its own standard. A phone with no launch price, or no full overall score, has Value pending.",
            { what: <b>{T("Value is relative to the price, not the price itself.")}</b>, n: String(model.n) },
          )}
        </p>
        <p>
          {T(
            "Best by budget ranks phones by the same Value at what you would actually pay: the cheapest configuration in stock on the brand's official store in that country, from the dated price check above, converted to dollars at the dated rate. Local shop prices are usually higher than US launch prices and the line is fitted on launch prices, so most phones read lower there than in their Value score. A phone needs a current official price and a full overall score (every use case at {min}% evidence or more) to be ranked.",
            { min: String(MIN_COVERAGE) },
          )}
        </p>
        <p>
          {T(
            "Its limits: the line is only as good as the catalogue it is fitted on (a small set of phones, so one new phone can move every Value by a little), it assumes the overall score is what you are buying, and it only covers brands whose official store Basis reads, not shops or carriers. The listed store price is used; trade-in, bank and installment offers are not. Egypt and Saudi Arabia have different taxes, so their figures can't be compared with each other. The ranking is not a score and changes no score.",
          )}
        </p>
        <h3 id="price-classes">{T("One scale everywhere, plus a read among phones at its price")}</h3>
        <p>
          {T(
            "Every headline score on Basis (a phone's page, cards, the library, comparisons, Best, Find my phone, Ask Basis and the home tour) is on one whole-market scale, so a phone has one number wherever you meet it. A $300 phone is not shown as 7/10 on its own page and 3/10 in a comparison.",
          )}
        </p>
        <p>
          {T(
            "A $300 phone should still not read as a failure for not being a $1,300 flagship, so a phone's page adds a second, clearly labelled line: “Among phones at its price”. That is its overall score with the 10/10 mark moved to what the best phones in its price class reach (under {a}, {a}–{b}, {c}–{d}, and {e} and up, by launch price; a phone with no official price is placed by its measured Geekbench 6 multi-core score, where {floors} points are the lower edges of the top three classes), and its rank among the phones in that class that have an overall score. It never replaces the headline number and nothing is ranked or compared with it.",
            {
              a: usd(CLASS_PRICE_LIMITS[0][1]),
              b: usd(CLASS_PRICE_LIMITS[1][1] - 1),
              c: usd(CLASS_PRICE_LIMITS[1][1]),
              d: usd(CLASS_PRICE_LIMITS[2][1] - 1),
              e: usd(CLASS_PRICE_LIMITS[2][1]),
              floors: CLASS_CPU_FLOORS.map(([, f]) => f.toLocaleString("en-US")).join(locale === "ar" ? "، " : ", "),
            },
          )}
        </p>
      </Step>

      <Step n="03" title={T("The evidence hierarchy")}>
        <p>{T("Every figure carries one of six evidence types, always shown separately:")}</p>
        <EvidenceLegend locale={locale} />
        <ul className="hierarchy">
          {HIERARCHY.map(([b, s]) => (
            <li key={b}>
              <b>{T(b)}</b>
              <span>{T(s)}</span>
            </li>
          ))}
        </ul>
      </Step>

      <Step n="04" title={T("Claims vs measurements")}>
        <p>
          {T(
            "A manufacturer claim is never displayed as a measurement. “Up to 40% better sustained performance” is a claim; a 3DMark stress-test stability figure from a reviewer is a measurement. Validation fails the build if a figure labelled independent comes from the manufacturer itself.",
          )}
        </p>
        <p>
          {T(
            "Figures that appear only in third-party spec databases — for example a battery capacity a manufacturer does not publish — are neither official nor measured. Basis leaves the factor pending and may show the figure beside it, marked “not verified”, with the site's name and a link. Results from review sites whose tests Basis does not score are shown the same way. None of these figures counts towards a score, a ranking or a comparison.",
          )}
        </p>
        <p>{T("Marketing terms such as “optical-quality” zoom describe crops of a sensor. Basis scores native optical zoom only.")}</p>
      </Step>

      <Step n="05" title={T("Missing data and evidence coverage")}>
        <p>
          {T(
            "A missing test stays “Data pending”. It is removed from the score and lowers evidence coverage instead of being filled with an estimate. A factor whose source link could not be verified is treated the same way. The one exception is a yes/no feature the full official spec sheet leaves out (for example satellite messaging): that is recorded as “Confirmed absent”, with the sheet and the date it was read, and scores as not having the feature.",
          )}
        </p>
        <p>
          {rich(
            locale,
            "Read the two numbers together: the score says how good the evidence looks; coverage says how much evidence there is. Because pending factors are dropped rather than guessed, a thinly evidenced score can look better than it is. So below 60% coverage a score is marked {provisional}: it is still shown, but it cannot name a winner in a comparison or build the overall score. The overall score is only given when all five use cases reach 60%. When sources or regions disagree — battery capacity often differs between China and global models — both figures are shown and the note says which one is scored (for capacity, the lower one).",
            { provisional: <b>{T("provisional")}</b> },
          )}
        </p>
        <p>
          {rich(
            locale,
            "A score can also be {thin}: a group with three or more factors that has fewer than three of them evidenced (for example Video from the frame rate and log formats alone, without an independent video test). It is labelled “based on N of M factors” wherever it appears and still counts in the overall, but it can never decide anything by itself: it cannot name a comparison winner, be a phone's top use case or take first place on a Best page, and a phone needs at least four of its five areas on solid evidence to hold a best-pick title.",
            { thin: <b>{T("thin")}</b> },
          )}
        </p>
        <p>
          {T(
            "Where a measurement stands in for another, the stand-in only steps up while the measurement is missing: battery capacity is 10% of Battery beside a measured endurance result (the endurance test already reflects the cell) and 40% when there is none. Coverage is always counted on the base weights, so a stand-in never makes a score look better evidenced. Extra factors, such as the IP rating and peak brightness, are optional: they add weight only once a phone's figure is evidenced, and change nothing while pending.",
          )}
        </p>
        <p>
          {T(
            "Two phones are not always tested the same way. When one of them has a test or figure the other lacks, the higher score names a winner only if that phone also leads on the factors known for both. If it does not, the comparison says “Not tested the same way” and shows what is known. The scores themselves do not change.",
          )}
        </p>
        <p>
          {T(
            "Find my phone ranks with the displayed scores, except that a thinly or partly evidenced area is pulled towards the typical phone (the market median for that area) by how little evidence stands behind it: full trust at 80% coverage and three evidenced factors, in proportion below that. An area with no score at all counts as 0, and an area nobody has evidence for is left out of every phone's fit; if that is all you ask for, Basis says so instead of listing phones. The scores you see are never changed by this, and the % shown is computed from the same counted scores, so it always agrees with the order.",
          )}
        </p>
        <p>
          {T(
            "The first phone Find my phone names must also be good at what matters most to you: in every area you gave the highest importance, it must reach at least 60% of the best score among the phones that fit your filters. A phone that does not can still be listed, and the answer says why it is not first. Asking for the cheapest phone goes by price instead.",
          )}
        </p>
      </Step>

      <Step n="06" title={T("Why Basis doesn't rank raw specs")}>
        <p>
          {T(
            "A bigger number is not always a better phone. A larger battery can last less than a smaller one in a more efficient phone; a vapor chamber can still throttle; a 200MP sensor can produce worse photos than a 50MP one. That is why measured outcomes — endurance, sustained performance, camera tests — carry the largest weights, and specs carry less.",
          )}
        </p>
        <p>{T("Basis does not publish a single ranked list. It answers what a phone lets you do, and for whom.")}</p>
      </Step>

      <section className="section section-shell" aria-labelledby="rubrics-title">
        <div className="section-heading" style={{ marginBottom: 24 }}>
          <p className="eyebrow">{T("07 · The rubrics")}</p>
          <h2 id="rubrics-title">{T("Every weight and threshold")}</h2>
          <p>{T("These are Basis analysis choices. They are published so you can disagree with them precisely.")}</p>
        </div>
        <div className="table-wrap" tabIndex={0} role="region" aria-label={T("Rubrics and weights")}>
          <table>
            <thead>
              <tr>
                <th scope="col">{T("Priority")}</th>
                <th scope="col">{T("Factor")}</th>
                <th scope="col">{T("Weight")}</th>
                <th scope="col">{T("Rubric")}</th>
              </tr>
            </thead>
            <tbody>
              {PRIORITY_IDS.flatMap((id) =>
                GROUPS[id].factors.map((f, i) => (
                  <tr key={`${id}-${f.key}`}>
                    <td>{i === 0 ? groupName(locale, id) : ""}</td>
                    <td>
                      {factorName(locale, f.key)}
                      <small>{factorMeaning(locale, f.key)}</small>
                      <LearnMore k={f.key} locale={locale} />
                    </td>
                    <td className="num">{f.optional ? "+" : ""}{f.weight}%{f.weightWithout ? <small>{T("{w}% while {factor} is not measured", { w: f.weightWithout.weight, factor: factorName(locale, f.weightWithout.key) })}</small> : null}{f.optional ? <small>{T("optional: adds weight only once evidenced")}</small> : null}</td>
                    <td>
                      {rubricNote(locale, f.key)}
                      {(() => {
                        const r = FACTORS[f.key].rubric;
                        const cb = r.kind === "numeric" ? r.classBest : undefined;
                        return cb ? (
                          <small>
                            {T("10/10 mark in lower price classes:")}{" "}
                            {(Object.entries(cb) as [string, number][]).map(([k, v]) => `${T(CLASS_LABELS[k])} ${v.toLocaleString("en-US")}`).join(" · ")}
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
        <h3 id="anchors" style={{ marginTop: 36 }}>
          {T("The 10/10 anchors")}
        </h3>
        <p>
          {T(
            "Every number is rated by how close it comes to a fixed 10/10 mark. Marks for feature levels (such as video formats) are the top level of the scale. For measured figures the mark sits a little (about 5 to 10%) above the best result measured so far, so the best phone reads near 9 and has room to be beaten; the exceptions are real ceilings (a 5× telephoto, 4K at 120 fps, wireless charging at 50 W, a refresh rate of 144 Hz, 100% stable performance, a 1-inch sensor), where reaching the mark is leading.",
          )}
        </p>
        <div className="table-wrap" tabIndex={0} role="region" aria-label={T("10/10 anchors by factor")}>
          <table>
            <thead>
              <tr>
                <th scope="col">{T("Factor")}</th>
                <th scope="col">{T("10/10 on the whole-market scale")}</th>
                <th scope="col">{T("10/10 in lower price classes")}</th>
              </tr>
            </thead>
            <tbody>
              {PRIORITY_IDS.flatMap((id) => GROUPS[id].factors.map((f) => f.key))
                .filter((k, i, all) => all.indexOf(k) === i)
                .map((k) => {
                  const r = FACTORS[k].rubric;
                  const top = r.kind === "levels" ? Object.values(r.levels).sort((x, y) => y.rating - x.rating)[0] : null;
                  return (
                    <tr key={k}>
                      <td>{factorName(locale, k)}</td>
                      <td>{r.kind === "numeric" ? (locale === "ar" ? countAr : String)(`${r.best.toLocaleString("en-US")} ${T(r.unit)}`) : top ? T(top.label) : "—"}</td>
                      <td>
                        {r.kind === "numeric" && r.classBest
                          ? (Object.entries(r.classBest) as [string, number][]).map(([c, v]) => `${T(CLASS_LABELS[c])}: ${v.toLocaleString("en-US")}`).join(" · ")
                          : "—"}
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
        <p className="fine-print">
          {rich(
            locale,
            "Value compares a phone with what its US launch price typically buys, not with how cheap it is. When a phone had no US launch, Basis uses the brand's own official launch price in another currency (never a store price), converts it at a stated, dated rate and labels it “converted”. US launch prices exclude sales tax, UK prices include 20% VAT and UAE prices 5%, so that VAT is taken out before converting; the phone's page still shows the full local price. Prices from other countries are converted as announced, because Basis has not confirmed how much tax is in each of them. Read Value next to the other scores rather than as a verdict on its own. See also the {sources}.",
            {
              sources: (
                <a className="text-link" href={href(locale, "/sources/")}>
                  {T("full source list")}
                </a>
              ),
            },
          )}
        </p>
      </section>

      <MethodHistory locale={locale} />
    </>
  );
}

/**
 * Every method change from the /changes/ log, newest first, linked to its full entry there (which lists each
 * phone's scores before and after). Nothing is written here by hand: the dates and notes are the log's own.
 */
function MethodHistory({ locale }: { locale: Locale }) {
  const T = (en: string, vars?: Record<string, string | number>) => t(locale, en, vars);
  const ids = entryIds(CHANGELOG);
  const rows = CHANGELOG.map((e, i) => ({ e, id: ids[i] }))
    .filter((r): r is { e: Extract<(typeof CHANGELOG)[number], { type: "method" }>; id: string } => r.e.type === "method")
    .reverse();
  if (!rows.length) return null;
  return (
    <section className="section section-shell page-end" aria-labelledby="method-history-title">
      <div className="section-heading" style={{ marginBottom: 24 }}>
        <p className="eyebrow">{T("08 · Method history")}</p>
        <h2 id="method-history-title">{T("How the method has changed")}</h2>
        <p>{T("Every change to the rubrics or the scoring that moved a phone's score, newest first, as logged on What changed. Each one links to the scores it moved, before and after.")}</p>
      </div>
      <ol className="method-history">
        {rows.map(({ e, id }) => (
          <li key={id}>
            <time dateTime={e.date}>{formatDate(e.date, locale)}</time>
            <div>
              <p>{e.note ? T(e.note) : T("Method change")}</p>
              <a className="text-link" href={`${href(locale, "/changes/")}#${id}`}>
                {e.phones.length === 1 ? T("{n} phone's scores moved", { n: 1 }) : T("{n} phones' scores moved", { n: e.phones.length })}
              </a>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
