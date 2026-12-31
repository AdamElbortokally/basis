// Builds public/data/phones-ar.json: the Arabic text the Ask Basis advisor needs for its Arabic prompt
// (supabase/functions/advisor/prompt.ts), which can't import the site's TypeScript. Per phone only the
// first "best for" and first weakness, the two sentences its catalog line quotes, so the file stays small.
// A sentence with no translation yet is left out, and the advisor falls back to the English one.
import { localizePhonePlain } from "./localize.ts";
import type { PhoneData } from "./types.ts";

export type AdvisorArabicFile = { generated: string; phones: Record<string, { bestFor?: string; weakness?: string }> };

export function advisorArabicFile(list: PhoneData[], generated = new Date().toISOString()): AdvisorArabicFile {
  return {
    generated,
    phones: Object.fromEntries(
      list.map((p) => {
        const ar = localizePhonePlain(p, "ar");
        const bestFor = ar.verdict.bestFor[0];
        const weakness = ar.weaknesses[0];
        return [
          p.identity.slug,
          {
            ...(bestFor && bestFor !== p.verdict.bestFor[0] ? { bestFor } : {}),
            ...(weakness && weakness !== p.weaknesses[0] ? { weakness } : {}),
          },
        ];
      }),
    ),
  };
}
