-- VELOR Storefront & Admin Supabase Schema
-- Run this in your Supabase SQL Editor.

create extension if not exists pgcrypto;

-- 1. Products table (default price 650 EGP)
create table if not exists public.products (
  id text primary key,
  slug text unique not null,
  name_ar text not null,
  name_en text not null,
  subtitle_ar text not null default '',
  subtitle_en text not null default '',
  description_ar text not null default '',
  description_en text not null default '',
  fabric_spec_ar text not null default '',
  fabric_spec_en text not null default '',
  fit_type_ar text not null default '',
  fit_type_en text not null default '',
  categories text[] not null default array['new']::text[],
  price_egp integer not null default 650 check (price_egp > 0),
  price_usd numeric(10, 2) not null default 13 check (price_usd >= 0),
  rating numeric(3, 2) not null default 4.5,
  review_count integer not null default 8,
  image text not null default '/assets/catalog/ivory-pleated.webp',
  image_position text not null default 'object-center',
  is_new boolean not null default false,
  is_signature boolean not null default false,
  is_active boolean not null default true,
  available_sizes text[] not null default array['XS', 'S', 'M', 'L', 'XL']::text[],
  colors jsonb not null default '[]'::jsonb,
  weight_gsm integer not null default 400,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Orders table (supports cod and vodafone_cash; store wallet +201022973345)
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text unique not null,
  user_id uuid references auth.users(id) on delete set null,
  status text not null default 'preparing'
    check (status in ('preparing', 'confirmed', 'shipped', 'delivered', 'cancelled')),
  item_count integer not null check (item_count > 0),
  subtotal_egp integer not null check (subtotal_egp >= 0),
  discount_egp integer not null default 0 check (discount_egp >= 0),
  shipping_egp integer not null default 95 check (shipping_egp >= 0),
  total_egp integer not null check (total_egp >= 0),
  subtotal_usd numeric(10, 2) not null default 0,
  discount_usd numeric(10, 2) not null default 0,
  shipping_usd numeric(10, 2) not null default 2,
  total_usd numeric(10, 2) not null default 0,
  promo_code text,
  items jsonb not null default '[]'::jsonb,
  customer_name text not null,
  customer_phone text not null,
  customer_city text not null,
  customer_address text not null,
  payment_method text not null
    check (payment_method in ('cod', 'vodafone_cash')),
  payment_summary text,
  store_phone text not null default '+201022973345',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists orders_created_at_idx on public.orders (created_at desc);
create index if not exists orders_user_id_idx on public.orders (user_id);

-- 3. Member profiles table (optional account sync)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  email text not null default '',
  photo_url text not null default '',
  city text not null default '',
  phone text not null default '',
  preferred_size text not null default 'M',
  wishlist_ids text[] not null default array[]::text[],
  theme text not null default 'light',
  lang text not null default 'ar',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. Product reviews & star ratings table
create table if not exists public.product_reviews (
  id uuid primary key default gen_random_uuid(),
  product_id text not null,
  user_id uuid references auth.users(id) on delete set null,
  reviewer_name text not null default 'VELOR Customer',
  stars integer not null check (stars between 1 and 5),
  comment text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists product_reviews_product_id_idx on public.product_reviews (product_id, created_at desc);

-- Enable Row Level Security
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.profiles enable row level security;
alter table public.product_reviews enable row level security;

-- Helper check: Admin emails are strictly momenshohdyx1@gmail.com and aliamr5886@gmail.com
-- PRODUCTS policies: public read active products; admin full management
drop policy if exists "Public can read active products" on public.products;
create policy "Public can read active products"
  on public.products for select
  using (
    is_active = true
    or lower(coalesce(auth.jwt() ->> 'email', '')) in ('momenshohdyx1@gmail.com', 'aliamr5886@gmail.com')
  );

drop policy if exists "Admin can insert products" on public.products;
create policy "Admin can insert products"
  on public.products for insert
  with check (lower(coalesce(auth.jwt() ->> 'email', '')) in ('momenshohdyx1@gmail.com', 'aliamr5886@gmail.com'));

drop policy if exists "Admin can update products" on public.products;
create policy "Admin can update products"
  on public.products for update
  using (lower(coalesce(auth.jwt() ->> 'email', '')) in ('momenshohdyx1@gmail.com', 'aliamr5886@gmail.com'))
  with check (lower(coalesce(auth.jwt() ->> 'email', '')) in ('momenshohdyx1@gmail.com', 'aliamr5886@gmail.com'));

drop policy if exists "Admin can delete products" on public.products;
create policy "Admin can delete products"
  on public.products for delete
  using (lower(coalesce(auth.jwt() ->> 'email', '')) in ('momenshohdyx1@gmail.com', 'aliamr5886@gmail.com'));

-- ORDERS policies: anyone can place an order; users read own orders; admin manages all orders
drop policy if exists "Anyone can place an order" on public.orders;
create policy "Anyone can place an order"
  on public.orders for insert
  with check (
    payment_method in ('cod', 'vodafone_cash')
    and (user_id is null or user_id = auth.uid())
  );

drop policy if exists "Users read own orders or admin reads all" on public.orders;
create policy "Users read own orders or admin reads all"
  on public.orders for select
  using (
    user_id = auth.uid()
    or lower(coalesce(auth.jwt() ->> 'email', '')) in ('momenshohdyx1@gmail.com', 'aliamr5886@gmail.com')
  );

drop policy if exists "Admin can update orders" on public.orders;
create policy "Admin can update orders"
  on public.orders for update
  using (lower(coalesce(auth.jwt() ->> 'email', '')) in ('momenshohdyx1@gmail.com', 'aliamr5886@gmail.com'))
  with check (lower(coalesce(auth.jwt() ->> 'email', '')) in ('momenshohdyx1@gmail.com', 'aliamr5886@gmail.com'));

drop policy if exists "Admin can delete orders" on public.orders;
create policy "Admin can delete orders"
  on public.orders for delete
  using (lower(coalesce(auth.jwt() ->> 'email', '')) in ('momenshohdyx1@gmail.com', 'aliamr5886@gmail.com'));

-- PROFILES policies: users read and update only their own profile
drop policy if exists "Users read own profile" on public.profiles;
create policy "Users read own profile"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "Users insert own profile" on public.profiles;
create policy "Users insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

drop policy if exists "Users update own profile" on public.profiles;
create policy "Users update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Helper function: normalize phone numbers into canonical digits (e.g. 201012345678)
create or replace function public.normalize_phone_digits(raw_phone text)
returns text
language plpgsql
immutable
as $$
declare
  digits text;
begin
  digits := regexp_replace(coalesce(raw_phone, ''), '[^0-9]', '', 'g');
  if digits = '' then
    return '';
  end if;
  if digits ~ '^00201[0-9]{9}$' then
    return substr(digits, 3);
  end if;
  if digits ~ '^2001[0-9]{9}$' then
    return '20' || substr(digits, 4);
  end if;
  if digits ~ '^01[0-9]{9}$' then
    return '20' || substr(digits, 2);
  end if;
  return digits;
end;
$$;

alter table public.profiles add column if not exists phone_normalized text not null default '';

create or replace function public.sync_profile_phone_normalized()
returns trigger
language plpgsql
as $$
begin
  new.phone_normalized := public.normalize_phone_digits(new.phone);
  return new;
end;
$$;

drop trigger if exists profiles_sync_phone_normalized on public.profiles;
create trigger profiles_sync_phone_normalized
  before insert or update of phone on public.profiles
  for each row
  execute function public.sync_profile_phone_normalized();

update public.profiles
  set phone_normalized = public.normalize_phone_digits(phone)
  where phone_normalized is distinct from public.normalize_phone_digits(phone);

create unique index if not exists profiles_phone_normalized_unique_idx
  on public.profiles (phone_normalized)
  where phone_normalized <> '';

-- Create profile immediately on signup and reject duplicate phone numbers at database level
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  raw_phone text := coalesce(meta ->> 'phone', '');
  norm_phone text := public.normalize_phone_digits(raw_phone);
begin
  if norm_phone <> '' and exists (
    select 1 from public.profiles p where p.phone_normalized = norm_phone
  ) then
    raise exception 'PHONE_ALREADY_REGISTERED' using errcode = '23505';
  end if;

  insert into public.profiles (
    id,
    display_name,
    email,
    photo_url,
    city,
    phone,
    phone_normalized,
    preferred_size
  )
  values (
    new.id,
    coalesce(nullif(trim(meta ->> 'full_name'), ''), split_part(coalesce(new.email, ''), '@', 1)),
    coalesce(new.email, ''),
    coalesce(meta ->> 'avatar_url', ''),
    coalesce(meta ->> 'city', ''),
    raw_phone,
    norm_phone,
    case
      when coalesce(meta ->> 'preferred_size', '') in ('XS', 'S', 'M', 'L', 'XL')
        then meta ->> 'preferred_size'
      else 'M'
    end
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

-- Safe boolean check for phone uniqueness (never leaks PII)
create or replace function public.is_phone_registered(p_phone text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  norm_phone text := public.normalize_phone_digits(p_phone);
begin
  if norm_phone = '' then
    return false;
  end if;
  return exists (
    select 1
    from public.profiles p
    where p.phone_normalized = norm_phone
      and (auth.uid() is null or p.id <> auth.uid())
  );
end;
$$;

revoke all on function public.is_phone_registered(text) from public;
grant execute on function public.is_phone_registered(text) to anon, authenticated;

-- Enforce first-order-only WELCOME10 promo code on orders
alter table public.orders add column if not exists customer_phone_normalized text not null default '';

update public.orders
  set customer_phone_normalized = public.normalize_phone_digits(customer_phone)
  where customer_phone_normalized is distinct from public.normalize_phone_digits(customer_phone);

create index if not exists orders_customer_phone_norm_idx
  on public.orders (customer_phone_normalized)
  where customer_phone_normalized <> '';

create or replace function public.sync_and_validate_order_promo()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  norm_phone text := public.normalize_phone_digits(new.customer_phone);
  promo_upper text := upper(trim(coalesce(new.promo_code, '')));
  has_prior boolean := false;
begin
  new.customer_phone_normalized := norm_phone;

  if promo_upper <> '' then
    if promo_upper <> 'WELCOME10' then
      raise exception 'INVALID_PROMO_CODE';
    end if;

    select exists (
      select 1
      from public.orders o
      where o.status <> 'cancelled'
        and (
          (new.user_id is not null and o.user_id = new.user_id)
          or (norm_phone <> '' and o.customer_phone_normalized = norm_phone)
        )
    ) into has_prior;

    if has_prior then
      raise exception 'FIRST_ORDER_PROMO_ALREADY_USED';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists orders_validate_promo_before_insert on public.orders;
create trigger orders_validate_promo_before_insert
  before insert on public.orders
  for each row
  execute function public.sync_and_validate_order_promo();

create or replace function public.can_use_first_order_promo(p_phone text default '')
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  norm_phone text := public.normalize_phone_digits(p_phone);
  uid uuid := auth.uid();
  has_prior boolean := false;
begin
  select exists (
    select 1
    from public.orders o
    where o.status <> 'cancelled'
      and (
        (uid is not null and o.user_id = uid)
        or (norm_phone <> '' and o.customer_phone_normalized = norm_phone)
      )
  ) into has_prior;

  return not has_prior;
end;
$$;

revoke all on function public.can_use_first_order_promo(text) from public;
grant execute on function public.can_use_first_order_promo(text) to anon, authenticated;

-- PRODUCT REVIEWS policies: public read; anyone can submit a 1-5 star review; admin can delete
drop policy if exists "Public can read product reviews" on public.product_reviews;
create policy "Public can read product reviews"
  on public.product_reviews for select
  using (true);

drop policy if exists "Anyone can submit product review" on public.product_reviews;
create policy "Anyone can submit product review"
  on public.product_reviews for insert
  with check (
    stars between 1 and 5
    and (user_id is null or user_id = auth.uid())
  );

drop policy if exists "Admin can delete product reviews" on public.product_reviews;
create policy "Admin can delete product reviews"
  on public.product_reviews for delete
  using (lower(coalesce(auth.jwt() ->> 'email', '')) in ('momenshohdyx1@gmail.com', 'aliamr5886@gmail.com'));

-- 5. Site settings table (e.g. Collection Hero banner image & bilingual copy)
create table if not exists public.site_settings (
  id text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.site_settings enable row level security;

drop policy if exists "Public can read site settings" on public.site_settings;
create policy "Public can read site settings"
  on public.site_settings for select
  using (true);

drop policy if exists "Admin can insert site settings" on public.site_settings;
create policy "Admin can insert site settings"
  on public.site_settings for insert
  with check (lower(coalesce(auth.jwt() ->> 'email', '')) in ('momenshohdyx1@gmail.com', 'aliamr5886@gmail.com'));

drop policy if exists "Admin can update site settings" on public.site_settings;
create policy "Admin can update site settings"
  on public.site_settings for update
  using (lower(coalesce(auth.jwt() ->> 'email', '')) in ('momenshohdyx1@gmail.com', 'aliamr5886@gmail.com'))
  with check (lower(coalesce(auth.jwt() ->> 'email', '')) in ('momenshohdyx1@gmail.com', 'aliamr5886@gmail.com'));

drop policy if exists "Admin can delete site settings" on public.site_settings;
create policy "Admin can delete site settings"
  on public.site_settings for delete
  using (lower(coalesce(auth.jwt() ->> 'email', '')) in ('momenshohdyx1@gmail.com', 'aliamr5886@gmail.com'));
