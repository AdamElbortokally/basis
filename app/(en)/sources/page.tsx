import type { Metadata } from "next";
import { fullName, phones } from "../../lib/phones.ts";
import { OG_IMAGES } from "../../lib/site.ts";

export const metadata: Metadata = {
  title: "Sources — every source Basis uses, by phone",
  description: "Every manufacturer page, review and lab test behind Basis's phone analysis, grouped by phone, with verification status.",
  alternates: { canonical: "/sources/" },
  openGraph: { title: "Sources | Basis", description: "Every source behind every Basis figure.", url: "/sources/", images: OG_IMAGES },
};

export default function Sources() {
  const total = phones.reduce((s, p) => s + p.sources.length, 0);
  return (
    <>
      <section className="page-head section-shell">
        <p className="eyebrow">Sources</p>
        <h1>Every source, grouped by phone.</h1>
        <p className="lede">
          {total} sources across {phones.length} phones. &ldquo;Verified&rdquo; means the page was opened and the figure confirmed when it was
          checked. Unavailable sources are kept visible and excluded from scoring.
        </p>
      </section>
      <section className="section-shell" style={{ paddingBottom: 80 }}>
        {phones.map((p) => (
          <div className="source-group" id={p.identity.slug} key={p.identity.slug}>
            <h2>
              <a href={`/phones/${p.identity.slug}/`}>
                {fullName(p)}
              </a>
            </h2>
            <div className="table-wrap" tabIndex={0} role="region" aria-label={`Sources for ${p.identity.model}`}>
              <table>
                <thead>
                  <tr>
                    <th scope="col">Source</th>
                    <th scope="col">Publisher</th>
                    <th scope="col">Checked</th>
                    <th scope="col">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {p.sources.map((s) => (
                    <tr key={s.id}>
                      <td>
                        {s.url && s.status === "verified" ? (
                          <a href={s.url} target="_blank" rel="noopener noreferrer">
                            {s.name}
                          </a>
                        ) : (
                          s.name
                        )}
                        {s.note ? <small>{s.note}</small> : null}
                      </td>
                      <td>{s.publisher}</td>
                      <td className="num">{s.accessed}</td>
                      <td>{s.status === "verified" ? "Verified" : <span className="status-unavail">Unavailable</span>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </section>
    </>
  );
}
