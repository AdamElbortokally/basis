-- The price history accepted only samsung.com pages, so once the Apple, Honor and OPPO Saudi stores were
-- added (27 Oct 2026) every daily save was rejected and no prices were recorded after 28 Oct.
-- Allow exactly the official stores in lib/offers.ts (OFFICIAL_STORES); scripts/validate.ts checks they match.
alter table public.price_history drop constraint if exists price_history_url_check;
alter table public.price_history add constraint price_history_url_check check (
  url like 'https://www.samsung.com/%'
  or url like 'https://www.apple.com/%'
  or url like 'https://www.honor.com/%'
  or url like 'https://www.oppo.com/%'
);
