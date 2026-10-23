-- Applied to project kyerqqlwkusedouyhkex ("phone/device comparison") on 2026-10-23.

-- Phones: one row per phone, the full PhoneData document as jsonb.
-- Scores are never stored; the site and the advisor compute them from `data`.
create table public.phones (
  slug text primary key check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  data jsonb not null,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint phones_slug_matches_data check (data #>> '{identity,slug}' = slug)
);

create or replace function public.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

create trigger phones_touch before update on public.phones
for each row execute function public.touch_updated_at();

alter table public.phones enable row level security;
create policy "Published phones are public" on public.phones
  for select to anon, authenticated using (published);

-- Advisor rate limiting. Only the edge function (service role) touches this.
create table public.advisor_requests (
  id bigint generated always as identity primary key,
  client_hash text not null,
  created_at timestamptz not null default now()
);
create index advisor_requests_client_time on public.advisor_requests (client_hash, created_at desc);
alter table public.advisor_requests enable row level security;
