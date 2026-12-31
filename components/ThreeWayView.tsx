// Three phones at a glance: overall scores, then one row per area with the three scores and who leads.
// The calls come from lib/compare3.ts, which uses the two-phone rules, so this never disagrees with a pairwise
// comparison; the full reasoning lives in the three pairwise comparisons linked underneath.
import { EvidenceBar } from "./EvidenceBar.tsx";
import { Price } from "./Price.tsx";
import { compareThree, type AreaRow } from "../lib/compare3.ts";
import { href, t, type Locale } from "../lib/i18n.ts";
import { basisNote, groupName, scaleLabel } from "../lib/labels.ts";
import type { PhoneData } from "../lib/types.ts";

/** Phones must already be in the page's language. `pairHref` links the full comparison of two of them. */
export function ThreeWayView({
  phones,
  locale,
  pairHref,
}: {
  phones: [PhoneData, PhoneData, PhoneData];
  locale: Locale;
  pairHref: (a: string, b: string) => string;
}) {
  const { scores, rows } = compareThree(phones);
  const names = phones.map((p) => p.identity.model);
  const vs = ` ${t(locale, "vs")} `;
  const call = (r: AreaRow) =>
    r.outcome === "lead"
      ? t(locale, "{phone} leads", { phone: names[r.leaders[0]] })
      : r.outcome === "shared"
        ? t(locale, "{a} and {b} lead together", { a: names[r.leaders[0]], b: names[r.leaders[1]] })
        : r.outcome === "close"
          ? t(locale, "Too close to call")
          : r.outcome === "uneven"
            ? t(locale, "Not all tested the same way")
            : short(r);
  // Name the phones whose score is provisional, thin or pending, so the reader knows what blocks the call.
  const short = (r: AreaRow) => {
    const who = r.scores.flatMap((g, i) => (g.solid === null ? [names[i]] : []));
    return who.length === 1
      ? t(locale, "Not enough evidence for the {phone}", { phone: who[0] })
      : who.length === 2
        ? t(locale, "Not enough evidence for the {a} and the {b}", { a: who[0], b: who[1] })
        : t(locale, "Not enough evidence");
  };
  const pairs: [number, number][] = [
    [0, 1],
    [0, 2],
    [1, 2],
  ];

  return (
    <>
      <section className="page-head section-shell">
        <p className="eyebrow">{t(locale, "Comparison")}</p>
        <h2 className="cmp-title">{names.join(vs)}</h2>
        <p className="lede">
          {t(locale, "Area by area, on the same rules as a two-phone comparison: a phone leads only when it is at least 0.3 points ahead of both others and all three have at least 60% of the evidence in. If one phone has a test another lacks, it must also lead on what is known for both. Open any pair below for the reasoning.")}
        </p>
      </section>

      <section className="section-shell" aria-label={t(locale, "The three phones")}>
        <div className="duel trio">
          {phones.map((p, i) => {
            const s = scores[i];
            return (
              <article key={p.identity.slug}>
                <h3 className="trio-name">
                  <a href={href(locale, `/phones/${p.identity.slug}/`)}>{p.identity.model}</a>
                </h3>
                <p>
                  <Price phone={p} />
                </p>
                <p className="big">
                  {s.overall?.toFixed(1) ?? "—"}{" "}
                  <small style={{ fontSize: 13, color: "var(--muted)" }}>
                    {s.overall === null
                      ? t(locale, "overall pending ({ready} of {total} areas have enough evidence)", { ready: s.areasReady, total: s.areasTotal })
                      : t(locale, "overall")}
                  </small>
                  <small className="scale-note">{scaleLabel(locale)}</small>
                </p>
                <EvidenceBar value={s.coverage} locale={locale} />
              </article>
            );
          })}
        </div>
      </section>

      <section className="section section-shell" aria-labelledby="trio-areas">
        <h2 id="trio-areas" className="visually-hidden">
          {t(locale, "Area by area")}
        </h2>
        <div className="table-wrap pair-table" tabIndex={0} role="region" aria-label={t(locale, "Area by area")}>
          <table className="trio-table" role="table">
            <thead role="rowgroup">
              <tr role="row">
                <th scope="col" role="columnheader">{t(locale, "Area")}</th>
                {names.map((n) => (
                  <th scope="col" role="columnheader" key={n}>
                    {n}
                  </th>
                ))}
                <th scope="col" role="columnheader" className="trio-call">{t(locale, "Verdict")}</th>
              </tr>
            </thead>
            <tbody role="rowgroup">
              {rows.map((r) => (
                <tr key={r.id} role="row">
                  <th scope="row" role="rowheader">{groupName(locale, r.id)}</th>
                  {r.scores.map((g, i) => {
                    const note = basisNote(locale, g);
                    return (
                      <td key={i} role="cell" className={r.leaders.includes(i) ? "lead" : undefined}>
                        <b className={g.provisional ? "provisional" : undefined}>{g.score?.toFixed(1) ?? "—"}</b>
                        {g.provisional ? <small> {t(locale, "provisional")}</small> : null}
                        {note ? <small> {note}</small> : null}
                      </td>
                    );
                  })}
                  <td role="cell" className={r.leaders.length ? "trio-call win" : "trio-call"}>{call(r)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="section-shell trio-pairs" aria-labelledby="trio-pairs">
        <h2 id="trio-pairs">{t(locale, "The full comparisons, two at a time")}</h2>
        <ul>
          {pairs.map(([x, y]) => (
            <li key={`${x}${y}`}>
              <a className="text-link" href={pairHref(phones[x].identity.slug, phones[y].identity.slug)}>
                {names[x]}
                {vs}
                {names[y]}
              </a>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
