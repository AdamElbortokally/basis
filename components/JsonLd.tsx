import { withoutMarks } from "../lib/bidi.ts";
import type { Locale } from "../lib/i18n.ts";
import { breadcrumbLd, type Crumb } from "../lib/jsonld.ts";

/** One JSON-LD block. "<" is escaped so no string can close the script tag. */
export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: withoutMarks(JSON.stringify(data)).replace(/</g, "\\u003c") }} />;
}

/** BreadcrumbList for a non-home page: Home, then the trail. */
export function BreadcrumbLd({ locale, trail }: { locale: Locale; trail: Crumb[] }) {
  return <JsonLd data={breadcrumbLd(locale, trail)} />;
}
