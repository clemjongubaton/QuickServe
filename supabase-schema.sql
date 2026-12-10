create extension if not exists pgcrypto;

create table if not exists public.cafes (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users(id) on delete cascade,
  name text not null,
  slug text not null,
  description text not null default 'Fresh food and great drinks.',
  categories text[] not null default array['All','Coffee','Non-Coffee','Pastries'],
  category_images jsonb not null default '{}'::jsonb,
  primary_color text not null default '#173B30',
  accent_color text not null default '#E9C99A',
  background_color text not null default '#F7F4ED',
  logo_url text not null default '',
  show_logo boolean not null default true,
  show_store_name boolean not null default true,
  logo_position text not null default 'above' check (logo_position in ('above', 'below')),
  allergen_information_enabled boolean not null default false,
  allergen_information_title text not null default 'Allergen Information',
  allergen_information text not null default 'Please inform our staff if you have any food allergies or dietary restrictions. Some products may contain or come into contact with allergens. Please ask our staff for specific ingredient and allergen information.',
  messenger_order_enabled boolean not null default false,
  messenger_page_url text not null default '',
  business_type text not null default 'cafe' check (business_type in ('cafe', 'restaurant', 'bar', 'bar_and_restaurant', 'cafe_and_bar', 'bar_and_cafe', 'store', 'shop', 'hobby_shop')),
  locale text not null default '',
  is_active boolean not null default true,
  menu_starts_on date,
  menu_ends_on date,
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
  variants jsonb not null default '[]'::jsonb check (jsonb_typeof(variants) = 'array'),
  available boolean not null default true,
  image text default '',
  extra_images jsonb not null default '[]'::jsonb check (jsonb_typeof(extra_images) = 'array'),
  orientation text not null default 'portrait' check (orientation in ('landscape', 'portrait')),
  sort_order integer not null default 0,
  bestseller boolean not null default false,
  recommended boolean not null default false,
  is_new boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.menu_items
  add column if not exists orientation text not null default 'portrait';

alter table public.menu_items
  add column if not exists variants jsonb not null default '[]'::jsonb check (jsonb_typeof(variants) = 'array');

alter table public.menu_items
  add column if not exists extra_images jsonb not null default '[]'::jsonb check (jsonb_typeof(extra_images) = 'array');

alter table public.menu_items
  add column if not exists sort_order integer not null default 0;

alter table public.menu_items
  add column if not exists bestseller boolean not null default false;

alter table public.menu_items
  add column if not exists recommended boolean not null default false;

alter table public.menu_items
  add column if not exists categories text[] not null default array[]::text[];

alter table public.menu_items
  add column if not exists is_new boolean not null default false;

alter table public.cafes
  add column if not exists primary_color text not null default '#173B30';

alter table public.cafes
  add column if not exists accent_color text not null default '#E9C99A';

alter table public.cafes
  add column if not exists background_color text not null default '#F7F4ED';

alter table public.cafes
  add column if not exists logo_url text not null default '';

alter table public.cafes
  add column if not exists show_logo boolean not null default true;

alter table public.cafes
  add column if not exists show_store_name boolean not null default true;

alter table public.cafes
  add column if not exists logo_position text not null default 'above' check (logo_position in ('above', 'below'));

alter table public.cafes
  add column if not exists allergen_information_enabled boolean not null default false;

alter table public.cafes
  add column if not exists allergen_information_title text not null default 'Allergen Information';

alter table public.cafes
  add column if not exists allergen_information text not null default 'Please inform our staff if you have any food allergies or dietary restrictions. Some products may contain or come into contact with allergens. Please ask our staff for specific ingredient and allergen information.';

alter table public.cafes
  add column if not exists messenger_order_enabled boolean not null default false;

alter table public.cafes
  add column if not exists messenger_page_url text not null default '';

alter table public.cafes
  add column if not exists store_name_font_family text not null default 'Inter, system-ui, sans-serif';

alter table public.cafes
  add column if not exists store_name_font_size integer not null default 30;

alter table public.cafes
  add column if not exists store_name_font_color text not null default '#FFFFFF';

alter table public.cafes
  add column if not exists store_name_styles jsonb;

alter table public.cafes
  add column if not exists description_font_family text not null default 'Inter, system-ui, sans-serif';

alter table public.cafes
  add column if not exists description_font_size integer not null default 14;

alter table public.cafes
  add column if not exists description_font_color text not null default '#D1D5DB';

alter table public.cafes
  add column if not exists logo_size integer not null default 80;

alter table public.cafes
  add column if not exists sold_out_display text not null default 'bottom'
  check (sold_out_display in ('bottom', 'original'));

alter table public.cafes
  add column if not exists logo_shape text not null default 'circle';

alter table public.cafes
  drop constraint if exists cafes_logo_shape_check;

alter table public.cafes
  add constraint cafes_logo_shape_check check (logo_shape in ('circle', 'rounded', 'original', 'fit', 'circle_fit', 'rounded_fit'));

alter table public.cafes
  add column if not exists business_type text not null default 'cafe' check (business_type in ('cafe', 'restaurant', 'bar', 'bar_and_restaurant', 'cafe_and_bar', 'bar_and_cafe', 'store', 'shop', 'hobby_shop'));

alter table public.cafes
  drop constraint if exists cafes_business_type_check;

alter table public.cafes
  add constraint cafes_business_type_check
  check (business_type in ('cafe', 'restaurant', 'bar', 'bar_and_restaurant', 'cafe_and_bar', 'bar_and_cafe', 'store', 'shop', 'hobby_shop'));

alter table public.cafes
  add column if not exists locale text not null default '';

alter table public.cafes
  add column if not exists categories text[] not null default array['All','Coffee','Non-Coffee','Pastries'];

alter table public.cafes
  add column if not exists category_images jsonb not null default '{}'::jsonb;

alter table public.cafes
  add column if not exists is_active boolean not null default true;

alter table public.cafes
  add column if not exists menu_starts_on date;

alter table public.cafes
  add column if not exists menu_ends_on date;

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;
revoke all on public.admin_users from anon, authenticated;
grant select on public.admin_users to service_role;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.admin_users
    where user_id = auth.uid()
  );
$$;

revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to anon, authenticated, service_role;

drop function if exists public.admin_list_owners();

create function public.admin_list_owners()
returns table (
  cafe_id uuid,
  owner_id uuid,
  owner_email text,
  cafe_name text,
  business_type text,
  slug text,
  locale text,
  created_at timestamptz,
  is_active boolean,
  menu_starts_on date,
  menu_ends_on date
)
language plpgsql
stable
security definer
set search_path = public, auth, pg_temp
as $$
begin
  if not public.is_admin() then
    raise exception 'Admin access required.' using errcode = '42501';
  end if;

  return query
    select c.id, c.owner_id, u.email::text, c.name, c.business_type, c.slug, c.locale,
      c.created_at, c.is_active, c.menu_starts_on, c.menu_ends_on
    from public.cafes c
    left join auth.users u on u.id = c.owner_id
    order by c.created_at desc;
end;
$$;

revoke all on function public.admin_list_owners() from public, anon;
grant execute on function public.admin_list_owners() to authenticated;

create or replace function public.admin_update_cafe_access(
  p_cafe_id uuid,
  p_is_active boolean,
  p_menu_starts_on date,
  p_menu_ends_on date
)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if not public.is_admin() then
    raise exception 'Admin access required.' using errcode = '42501';
  end if;

  if p_menu_starts_on is not null
    and p_menu_ends_on is not null
    and p_menu_starts_on > p_menu_ends_on then
    raise exception 'The menu end date must be on or after the start date.';
  end if;

  update public.cafes
  set is_active = p_is_active,
      menu_starts_on = p_menu_starts_on,
      menu_ends_on = p_menu_ends_on
  where id = p_cafe_id;

  if not found then
    raise exception 'Store not found.';
  end if;
end;
$$;

revoke all on function public.admin_update_cafe_access(uuid, boolean, date, date) from public, anon;
grant execute on function public.admin_update_cafe_access(uuid, boolean, date, date) to authenticated;

create or replace function public.protect_cafe_access_settings()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  if auth.role() <> 'service_role' and auth.uid() is not null and not public.is_admin() then
    if tg_op = 'INSERT' then
      if new.is_active is distinct from true
        or new.menu_starts_on is not null
        or new.menu_ends_on is not null then
        raise exception 'Only an admin can set store access settings.' using errcode = '42501';
      end if;
    elsif new.is_active is distinct from old.is_active
      or new.menu_starts_on is distinct from old.menu_starts_on
      or new.menu_ends_on is distinct from old.menu_ends_on then
      raise exception 'Only an admin can change store access settings.' using errcode = '42501';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists protect_cafe_access_settings on public.cafes;
create trigger protect_cafe_access_settings
  before insert or update on public.cafes
  for each row execute function public.protect_cafe_access_settings();

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'cafes_menu_date_range_check'
      and conrelid = 'public.cafes'::regclass
  ) then
    alter table public.cafes
      add constraint cafes_menu_date_range_check
      check (menu_starts_on is null or menu_ends_on is null or menu_starts_on <= menu_ends_on);
  end if;
end;
$$;

grant usage on schema public to anon, authenticated;
grant select on public.cafes to anon, authenticated;
grant select on public.menu_items to anon, authenticated;
grant insert, update, delete on public.cafes to authenticated;
grant insert, update, delete on public.menu_items to authenticated;
grant select, insert on public.cafes to service_role;

alter table public.cafes enable row level security;
alter table public.menu_items enable row level security;

drop policy if exists "Public can view cafes" on public.cafes;
drop policy if exists "Public can view active cafes" on public.cafes;
drop policy if exists "Owners can view their cafe" on public.cafes;
drop policy if exists "Admins can view all cafes" on public.cafes;
drop policy if exists "Owners can insert their cafe" on public.cafes;
drop policy if exists "Owners can update their cafe" on public.cafes;
drop policy if exists "Public can view menu_items" on public.menu_items;
drop policy if exists "Public can view menu items" on public.menu_items;
drop policy if exists "Public can view menus for active cafes" on public.menu_items;
drop policy if exists "Owners can manage their menu items" on public.menu_items;

create policy "Public can view active cafes"
  on public.cafes for select
  using (
    is_active
    and (menu_starts_on is null or menu_starts_on <= current_date)
    and (menu_ends_on is null or menu_ends_on >= current_date)
  );

create policy "Owners can view their cafe"
  on public.cafes for select
  using (auth.uid() = owner_id);

create policy "Admins can view all cafes"
  on public.cafes for select
  using (public.is_admin());

create policy "Owners can update their cafe"
  on public.cafes for update
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

create policy "Public can view menus for active cafes"
  on public.menu_items for select
  using (
    exists (
      select 1 from public.cafes
      where cafes.id = menu_items.cafe_id
        and cafes.is_active
        and (cafes.menu_starts_on is null or cafes.menu_starts_on <= current_date)
        and (cafes.menu_ends_on is null or cafes.menu_ends_on >= current_date)
    )
  );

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
drop index if exists public.cafes_locale_slug_key;
create unique index if not exists cafes_business_type_locale_slug_key
  on public.cafes(business_type, locale, slug);

do $$
begin
  if exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'menu_items'
      and column_name = 'whats_new'
  ) then
    execute 'update public.menu_items set is_new = whats_new where is_new = false';
  end if;
end;
$$;

-- Store image uploads (compressed in the browser before upload)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('store-images', 'store-images', true, 1048576, array['image/webp'])
on conflict (id) do update
  set public = true,
      file_size_limit = 1048576,
      allowed_mime_types = array['image/webp'];

drop policy if exists "Owners can upload store images" on storage.objects;
drop policy if exists "Owners can update store images" on storage.objects;
drop policy if exists "Owners can delete store images" on storage.objects;

create policy "Owners can upload store images"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'store-images' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "Owners can update store images"
  on storage.objects for update to authenticated
  using (bucket_id = 'store-images' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "Owners can delete store images"
  on storage.objects for delete to authenticated
  using (bucket_id = 'store-images' and (storage.foldername(name))[1] = auth.uid()::text);
