create extension if not exists pgcrypto;

create table if not exists public.cafes (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users(id) on delete cascade,
  name text not null,
  slug text not null,
  description text not null default 'Fresh food and great drinks.',
  categories text[] not null default array['All','Coffee','Non-Coffee','Pastries'],
  primary_color text not null default '#173B30',
  accent_color text not null default '#E9C99A',
  background_color text not null default '#F7F4ED',
  logo_url text not null default '',
  business_type text not null default 'cafe' check (business_type in ('cafe', 'restaurant')),
  locale text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.menu_items (
  id text primary key,
  cafe_id uuid references public.cafes(id) on delete cascade not null,
  name text not null,
  category text not null,
  categories text[] not null default array[]::text[],
  description text default '',
  price numeric(10,2) not null default 0,
  available boolean not null default true,
  image text default '',
  orientation text not null default 'landscape' check (orientation in ('landscape', 'portrait')),
  sort_order integer not null default 0,
  bestseller boolean not null default false,
  recommended boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.menu_items
  add column if not exists orientation text not null default 'landscape';

alter table public.menu_items
  add column if not exists sort_order integer not null default 0;

alter table public.menu_items
  add column if not exists bestseller boolean not null default false;

alter table public.menu_items
  add column if not exists recommended boolean not null default false;

alter table public.menu_items
  add column if not exists categories text[] not null default array[]::text[];

alter table public.cafes
  add column if not exists primary_color text not null default '#173B30';

alter table public.cafes
  add column if not exists accent_color text not null default '#E9C99A';

alter table public.cafes
  add column if not exists background_color text not null default '#F7F4ED';

alter table public.cafes
  add column if not exists logo_url text not null default '';

alter table public.cafes
  add column if not exists business_type text not null default 'cafe' check (business_type in ('cafe', 'restaurant'));

alter table public.cafes
  add column if not exists locale text not null default '';

alter table public.cafes
  add column if not exists categories text[] not null default array['All','Coffee','Non-Coffee','Pastries'];

grant usage on schema public to anon, authenticated;
grant select on public.cafes to anon, authenticated;
grant select on public.menu_items to anon, authenticated;
grant insert, update, delete on public.cafes to authenticated;
grant insert, update, delete on public.menu_items to authenticated;

alter table public.cafes enable row level security;
alter table public.menu_items enable row level security;

drop policy if exists "Public can view cafes" on public.cafes;
drop policy if exists "Owners can insert their cafe" on public.cafes;
drop policy if exists "Owners can update their cafe" on public.cafes;
drop policy if exists "Public can view menu_items" on public.menu_items;
drop policy if exists "Public can view menu items" on public.menu_items;
drop policy if exists "Owners can manage their menu items" on public.menu_items;

create policy "Public can view cafes"
  on public.cafes for select
  using (true);

create policy "Owners can insert their cafe"
  on public.cafes for insert
  with check (auth.uid() = owner_id);

create policy "Owners can update their cafe"
  on public.cafes for update
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

create policy "Public can view menu items"
  on public.menu_items for select
  using (true);

create policy "Owners can manage their menu items"
  on public.menu_items for all
  using (
    exists (
      select 1 from public.cafes
      where cafes.id = menu_items.cafe_id
      and cafes.owner_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.cafes
      where cafes.id = menu_items.cafe_id
      and cafes.owner_id = auth.uid()
    )
  );

alter table public.cafes drop constraint if exists cafes_slug_key;
create unique index if not exists cafes_locale_slug_key on public.cafes(locale, slug);
