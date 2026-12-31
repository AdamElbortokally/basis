// The daily price run: which page is read when. No network or database here, so scripts/test-price-run.ts can test it.

export interface Source {
  slug: string;
  market: string;
  store: string;
  url: string;
  match: string;
}

/** No new page is started after this long. Supabase stops a call after 150 seconds, and one page can take 30 (Crawl-delay) and more. */
export const START_UNTIL_MS = 100_000;

/**
 * Reads every source and saves each one as soon as it is read, so a run that is cut short keeps what it had.
 * Different stores (hosts) are read side by side; within one store, one page at a time and in order, so a store never
 * gets two of our requests at once and its Crawl-delay still holds. A page that cannot start in time is left out and
 * named in the report.
 */
export async function readAll<T>(
  sources: Source[],
  read: (s: Source) => Promise<T[]>,
  save: (s: Source, found: T[]) => Promise<number>,
  now: () => number = Date.now,
): Promise<{ recorded: number; report: string[]; failed: number }> {
  const start = now();
  const stores = new Map<string, Source[]>();
  for (const s of sources) {
    const host = new URL(s.url).host;
    stores.set(host, [...(stores.get(host) ?? []), s]);
  }
  const lines = new Map<Source, string>();
  let recorded = 0;
  let failed = 0;
  await Promise.all(
    [...stores.values()].map(async (list) => {
      for (const s of list) {
        const at = `${s.slug} ${s.market}`;
        if (now() - start > START_UNTIL_MS) {
          lines.set(s, `${at}: not read, out of time`);
          continue;
        }
        let found: T[];
        try {
          found = await read(s);
        } catch (e) {
          lines.set(s, `${at}: ${(e as Error).message}`);
          continue;
        }
        try {
          const rows = await save(s, found); // on its own line: `recorded += await …` loses counts when stores save together
          recorded += rows;
          lines.set(s, `${at}: ${found.length} configurations`);
        } catch (e) {
          failed++;
          lines.set(s, `${at}: read but not saved, ${(e as Error).message}`);
        }
      }
    }),
  );
  // The report keeps the order of the source list, whichever store answered first.
  return { recorded, report: sources.map((s) => lines.get(s)!), failed };
}
