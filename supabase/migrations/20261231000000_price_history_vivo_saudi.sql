-- vivo's Saudi store (www.vivostore.me) joins the stores Basis reads. Apply this BEFORE deploying the prices
-- function or merging: a store missing here makes the table reject the whole day's save.
-- Allow exactly the official stores in lib/offers.ts (OFFICIAL_STORES); scripts/validate.ts checks they match.
alter table public.price_history drop constraint if exists price_history_url_check;
alter table public.price_history add constraint price_history_url_check check (
  url like 'https://www.samsung.com/%'
  or url like 'https://www.apple.com/%'
  or url like 'https://www.honor.com/%'
  or url like 'https://www.oppo.com/%'
  or url like 'https://www.oppostore.com/%'
  or url like 'https://www.vivostore.me/%'
);
