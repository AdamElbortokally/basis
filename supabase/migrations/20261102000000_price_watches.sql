-- Price-drop notifications (browser push). Applied to project kyerqqlwkusedouyhkex when the feature launches.
-- Only the `watch` and `notify` edge functions (service role) touch these tables; row level security is on
-- with no policies, so the public key can read and write nothing.

-- One row per device per watched configuration. `endpoint`, `p256dh` and `auth` are the browser's push
-- subscription: the address notifications are sent to. No name, email or phone number is stored.
create table public.price_watches (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  endpoint text not null check (endpoint like 'https://%' and length(endpoint) <= 1000),
  p256dh text not null,
  auth text not null,
  slug text not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  market text not null check (market in ('EG', 'SA')),
  url text not null,
  variant text not null,
  currency text not null check (currency in ('EGP', 'SAR')),
  -- The price to beat. Lowered to the new price after each notification, so only further drops notify.
  price numeric not null check (price > 0),
  name text not null check (length(name) between 1 and 80),
  lang text not null check (lang in ('en', 'ar')),
  last_notified_at timestamptz,
  unique (endpoint, slug, market, url, variant)
);
create index price_watches_key on public.price_watches (slug, market);
alter table public.price_watches enable row level security;

-- Rate limiting for the `watch` function, deleted after 24 hours (the privacy policy promises this).
create table public.watch_requests (
  id bigint generated always as identity primary key,
  client_hash text not null,
  created_at timestamptz not null default now()
);
create index watch_requests_client_time on public.watch_requests (client_hash, created_at desc);
alter table public.watch_requests enable row level security;
