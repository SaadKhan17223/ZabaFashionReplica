-- Zaba Fashions · Supabase (free tier) schema. Run in the Supabase SQL editor (phase 2).
create extension if not exists "pgcrypto";

create table groups (id text primary key, name jsonb not null, sort int default 0);
create table categories (
  id text primary key, group_id text references groups(id) on update cascade,
  name jsonb not null, try_on text check (try_on in ('feet','wrist','face','head','top','coat','dress','skirt','') ),
  cover text, sort int default 0
);
create table products (
  id uuid primary key default gen_random_uuid(), sku text unique not null,
  name jsonb not null, description jsonb default '{}'::jsonb,
  category_id text references categories(id) on update cascade,
  price int not null check (price >= 0), compare_at int,
  sizes text[] not null default '{One size}', stock jsonb not null default '{}'::jsonb,
  images text[] not null default '{}', views jsonb default '{}'::jsonb,   -- storage paths: front/back/side cut-outs
  model jsonb,                                                          -- { src, generated, variants }
  tags text[] default '{}', active boolean default true, created_at timestamptz default now()
);
create table profiles (id uuid primary key references auth.users on delete cascade, name text, phone text, role text default 'customer');
create table reviews (
  id uuid primary key default gen_random_uuid(), product_id uuid references products on delete cascade,
  user_id uuid references auth.users, author text, rating int check (rating between 1 and 5),
  sub jsonb, title text, body text, verified boolean default false, helpful int default 0, created_at timestamptz default now()
);
create table orders (
  id text primary key, user_id uuid references auth.users, customer jsonb not null, address jsonb not null,
  items jsonb not null, subtotal int, discount int default 0, coupon text, shipping int, total int,
  payment text, currency text, status text default 'placed', created_at timestamptz default now()
);
create table order_events (id bigserial primary key, order_id text references orders on delete cascade, status text, note text, at timestamptz default now());
create table settings (key text primary key, value jsonb);
create index on products (category_id); create index on reviews (product_id); create index on orders ((customer->>'phone'));

-- Row level security
alter table products enable row level security; alter table categories enable row level security; alter table groups enable row level security;
alter table reviews enable row level security; alter table orders enable row level security; alter table order_events enable row level security;
alter table profiles enable row level security; alter table settings enable row level security;
create or replace function is_admin() returns boolean language sql stable as $$ select exists (select 1 from profiles where id = auth.uid() and role = 'admin') $$;

create policy "catalog readable" on products for select using (active or is_admin());
create policy "categories readable" on categories for select using (true);
create policy "groups readable" on groups for select using (true);
create policy "settings readable" on settings for select using (true);
create policy "admin writes products" on products for all using (is_admin()) with check (is_admin());
create policy "admin writes categories" on categories for all using (is_admin()) with check (is_admin());
create policy "admin writes groups" on groups for all using (is_admin()) with check (is_admin());
create policy "admin writes settings" on settings for all using (is_admin()) with check (is_admin());
create policy "reviews readable" on reviews for select using (true);
create policy "signed-in users review" on reviews for insert with check (auth.uid() = user_id);
create policy "admin moderates reviews" on reviews for delete using (is_admin());
create policy "own orders" on orders for select using (auth.uid() = user_id or is_admin());
create policy "admin updates orders" on orders for update using (is_admin());
create policy "own order events" on order_events for select using (is_admin() or exists (select 1 from orders o where o.id = order_id and o.user_id = auth.uid()));
create policy "admin writes events" on order_events for insert with check (is_admin());
create policy "own profile" on profiles for all using (auth.uid() = id) with check (auth.uid() = id and role = 'customer');
-- Orders are created by the place-order server function (service role), which re-prices items server-side.
