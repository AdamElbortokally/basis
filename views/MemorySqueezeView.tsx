import { BreadcrumbLd, JsonLd } from "../components/JsonLd.tsx";
import { DIFF_NAMES, allRegressions, predecessorOf } from "../lib/downgrade.ts";
import { href, t, type Locale } from "../lib/i18n.ts";
import { publisherRef } from "../lib/jsonld.ts";
import { pageMeta } from "../lib/meta.ts";
import { fullName, phones } from "../lib/phones.ts";
import { SITE } from "../lib/site.ts";

export const memoryMeta = (locale: Locale) => pageMeta(locale, "/learn/memory-squeeze/");

/** Opened and read by hand on 2026-11-04. The Omdia Middle East release returned HTTP 403 and was not opened, so nothing from it is used. */
const REGISTER_URL = "https://www.theregister.com/2026/01/15/memory_crisis_smartphones/";

export function MemorySqueezeView({ locale }: { locale: Locale }) {
  const T = (en: string, vars?: Record<string, string | number>) => t(locale, en, vars);
  const pairs = phones.filter((p) => predecessorOf(p, phones));
  const regs = allRegressions(phones, locale);
  const byPhone = pairs
    .map((p) => ({ p, prev: predecessorOf(p, phones)!, lines: regs.filter((r) => r.phone === p) }))
    .sort((x, y) => y.lines.length - x.lines.length || y.p.identity.released.localeCompare(x.p.identity.released));
  const withLoss = byPhone.filter((x) => x.lines.length);
  const ram = regs.filter((r) => r.line.key === "ram").length;
  const title = T("The 2026 memory squeeze: which phones gave you less");
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: title,
    inLanguage: locale,
    url: `${SITE.url}${href(locale, "/learn/memory-squeeze/")}`,
    publisher: publisherRef(),
  };
  return (
    <>
      <JsonLd data={jsonLd} />
      <BreadcrumbLd locale={locale} trail={["/learn/", { name: title, path: "/learn/memory-squeeze/" }]} />
      <section className="page-head section-shell">
        <p className="eyebrow">
          <a href={href(locale, "/learn/")}>{T("Learn")}</a> · {T("Analysis")}
        </p>
        <h1 className="learn-title">{title}</h1>
        <p className="lede">
          {T(
            "Analysts say memory chips have become more expensive. Did phone makers pass that on by giving you less? This page checks the phones on Basis against the model each one replaced. The list below is generated from Basis's own sourced data, not written by hand.",
          )}
        </p>
      </section>

      <section className="section section-shell" aria-labelledby="ms-found">
        <p className="eyebrow">{T("Basis's own data")}</p>
        <h2 id="ms-found" className="learn-h2">
          {T("Where a new phone gave you less than the one it replaced")}
        </h2>
        <p>
          {T("{n} new phones on Basis have a direct predecessor that is also on Basis. {m} of them gave you less on at least one thing we can compare. {r} of those had less RAM.", {
            n: pairs.length,
            m: withLoss.length,
            r: ram,
          })}
        </p>
        <div className="memory-list">
          {byPhone.map(({ p, prev, lines }) => (
            <div className="tool memory-card" key={p.identity.slug}>
              <b>
                <a href={href(locale, `/phones/${p.identity.slug}/`)}>
                  <bdi>{fullName(p)}</bdi>
                </a>
              </b>
              <small>
                {T("compared with the {prev}", { prev: fullName(prev) })}
              </small>
              {lines.length ? (
                <ul>
                  {lines.map(({ line, withMoreStorage }) => (
                    <li key={line.key}>
                      {line.text}
                      {withMoreStorage ? ` ${T("It also starts with more storage, which is part of what the extra money buys.")}` : ""}
                    </li>
                  ))}
                </ul>
              ) : (
                <p>{T("Nothing Basis can compare got worse.")}</p>
              )}
            </div>
          ))}
        </div>
        <p className="fine-print">
          {T(
            "How this is worked out: RAM, starting storage, wired charging, battery size, main camera sensor, promised update years and US launch price are compared where both phones have a verified source for the figure. If either side is Data pending (Apple does not publish RAM or battery size, for example) that figure is skipped, not guessed. Battery within 3% and sensor size within 5% count as the same. Prices are compared only when both are US launch prices. Display brightness is not compared, because Basis stores it as free text and brands measure it differently.",
          )}
        </p>
        <p className="fine-print">
          {T("Compared figures: {list}.", { list: Object.values(DIFF_NAMES).map((n) => T(n)).join(locale === "ar" ? "، " : ", ") })}
        </p>
      </section>

      <section className="section section-shell" aria-labelledby="ms-context">
        <p className="eyebrow">{T("Context")}</p>
        <h2 id="ms-context" className="learn-h2">
          {T("What analysts said about memory prices")}
        </h2>
        <p>
          {T(
            "The Register reported on 15 January 2026 that memory prices were rising and that IDC expected the smartphone market to shrink by 2.9% in 2026, or by as much as 5.2% in its most pessimistic scenario. It quoted IDC as saying phone prices may rise by 6-8%, hitting the low end hardest.",
          )}
        </p>
        <p>
          {T(
            "The same report quoted analysts saying phone makers will likely raise prices, cut specifications, or both, and that new flagships are less likely to have more memory than last year's models.",
          )}
        </p>
        <p className="fine-print">
          {T("Source: Dan Robinson, The Register, 15 January 2026, citing IDC and Omdia.")}{" "}
          <a className="text-link" href={REGISTER_URL} rel="noopener">
            {T("Read the article")}
          </a>
        </p>
        <p>
          {T(
            "This is background, not a finding. The list above shows what the makers' own pages say changed. Basis cannot tell why a maker chose a spec, so a lower RAM figure here is not proof that it was caused by memory prices.",
          )}
        </p>
      </section>
    </>
  );
}
