-- ============================================================
-- PIXORA — initial schema (profiles, collections, favorites,
-- follows, notifications, downloads, history, subscriptions,
-- reports, categories, media sources, platform settings)
-- ============================================================

-- ---------- helpers ----------
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin') $$;

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

-- ---------- profiles ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique check (username ~ '^[a-z0-9_]{3,24}$'),
  full_name text check (full_name is null or char_length(full_name) <= 80),
  bio text check (bio is null or char_length(bio) <= 500),
  website text,
  avatar_url text,
  role text not null default 'user' check (role in ('user','moderator','admin')),
  plan text not null default 'free' check (plan in ('free','pro','business')),
  followers_count integer not null default 0,
  following_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

-- ---------- user_roles ----------
create table if not exists public.user_roles (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  role text not null check (role in ('user','moderator','admin')),
  granted_by uuid references public.profiles(id),
  granted_at timestamptz not null default now()
);

-- ---------- media_sources ----------
create table if not exists public.media_sources (
  id bigserial primary key,
  slug text not null unique,
  name text not null,
  base_url text not null,
  docs_url text,
  media_types text[] not null default '{image}',
  keyless boolean not null default false,
  enabled boolean not null default true,
  configured boolean not null default false,
  notes text,
  created_at timestamptz not null default now()
);

-- ---------- categories ----------
create table if not exists public.categories (
  id bigserial primary key,
  slug text not null unique,
  name text not null,
  description text,
  query text not null,
  icon text,
  position integer not null default 0,
  created_at timestamptz not null default now()
);

-- ---------- collections ----------
create table if not exists public.collections (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  description text check (description is null or char_length(description) <= 500),
  is_public boolean not null default false,
  cover_media_id text,
  cover_thumbnail text,
  item_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists collections_owner_idx on public.collections(owner_id, created_at desc);
create trigger collections_updated_at before update on public.collections
  for each row execute function public.set_updated_at();

-- ---------- collection_items ----------
create table if not exists public.collection_items (
  id bigserial primary key,
  collection_id uuid not null references public.collections(id) on delete cascade,
  media_id text not null,
  provider text not null,
  media_type text not null check (media_type in ('image','video')),
  title text,
  thumbnail text,
  preview_url text,
  original_url text,
  source_page text,
  creator_name text,
  added_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (collection_id, media_id)
);
create index if not exists collection_items_collection_idx on public.collection_items(collection_id, created_at desc);

-- ---------- favorites ----------
create table if not exists public.favorites (
  id bigserial primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  media_id text not null,
  provider text not null,
  media_type text not null check (media_type in ('image','video')),
  title text,
  thumbnail text,
  preview_url text,
  original_url text,
  source_page text,
  creator_name text,
  created_at timestamptz not null default now(),
  unique (user_id, media_id)
);
create index if not exists favorites_user_idx on public.favorites(user_id, created_at desc);

-- ---------- follows ----------
create table if not exists public.follows (
  follower_id uuid not null references public.profiles(id) on delete cascade,
  following_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, following_id),
  check (follower_id <> following_id)
);
create index if not exists follows_following_idx on public.follows(following_id);

-- ---------- notifications ----------
create table if not exists public.notifications (
  id bigserial primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  type text not null default 'system' check (type in ('system','follow','collection','account','subscription')),
  title text not null,
  body text,
  href text,
  read boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists notifications_user_idx on public.notifications(user_id, read, created_at desc);

-- ---------- downloads ----------
create table if not exists public.downloads (
  id bigserial primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  media_id text not null,
  provider text not null,
  media_type text not null check (media_type in ('image','video')),
  title text,
  file_url text,
  resolution text,
  created_at timestamptz not null default now()
);
create index if not exists downloads_user_idx on public.downloads(user_id, created_at desc);

-- ---------- search_history ----------
create table if not exists public.search_history (
  id bigserial primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  query text not null,
  media_type text not null default 'all' check (media_type in ('all','image','video')),
  results_count integer,
  created_at timestamptz not null default now()
);
create index if not exists search_history_user_idx on public.search_history(user_id, created_at desc);

-- ---------- subscriptions ----------
create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles(id) on delete cascade,
  plan text not null default 'free' check (plan in ('free','pro','business')),
  status text not null default 'active' check (status in ('active','trialing','past_due','canceled','pending')),
  provider text not null default 'manual',
  current_period_start timestamptz,
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger subscriptions_updated_at before update on public.subscriptions
  for each row execute function public.set_updated_at();

-- ---------- payment_records ----------
create table if not exists public.payment_records (
  id bigserial primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  subscription_id uuid references public.subscriptions(id) on delete set null,
  amount numeric(10,2) not null,
  currency text not null default 'usd',
  status text not null check (status in ('pending','succeeded','failed','refunded')),
  provider text not null default 'manual',
  provider_ref text,
  description text,
  created_at timestamptz not null default now()
);
create index if not exists payment_records_user_idx on public.payment_records(user_id, created_at desc);

-- ---------- reports ----------
create table if not exists public.reports (
  id bigserial primary key,
  reporter_id uuid references public.profiles(id) on delete set null,
  media_id text not null,
  provider text,
  reason text not null,
  details text,
  status text not null default 'open' check (status in ('open','reviewing','resolved','dismissed')),
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);

-- ---------- platform_settings ----------
create table if not exists public.platform_settings (
  key text primary key,
  value jsonb not null,
  description text,
  updated_at timestamptz not null default now()
);
create trigger platform_settings_updated_at before update on public.platform_settings
  for each row execute function public.set_updated_at();

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================
alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.media_sources enable row level security;
alter table public.categories enable row level security;
alter table public.collections enable row level security;
alter table public.collection_items enable row level security;
alter table public.favorites enable row level security;
alter table public.follows enable row level security;
alter table public.notifications enable row level security;
alter table public.downloads enable row level security;
alter table public.search_history enable row level security;
alter table public.subscriptions enable row level security;
alter table public.payment_records enable row level security;
alter table public.reports enable row level security;
alter table public.platform_settings enable row level security;

-- profiles
drop policy if exists profiles_public_read on public.profiles;
create policy profiles_public_read on public.profiles for select using (true);
drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own on public.profiles for update using (id = auth.uid()) with check (id = auth.uid() and role = 'user' and plan = 'free');
drop policy if exists profiles_insert_own on public.profiles;
create policy profiles_insert_own on public.profiles for insert with check (id = auth.uid());

-- user_roles
drop policy if exists user_roles_read_own on public.user_roles;
create policy user_roles_read_own on public.user_roles for select using (user_id = auth.uid());

-- catalog tables: public read, admin/service write
drop policy if exists categories_read on public.categories;
create policy categories_read on public.categories for select using (true);
drop policy if exists categories_admin_write on public.categories;
create policy categories_admin_write on public.categories for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists media_sources_read on public.media_sources;
create policy media_sources_read on public.media_sources for select using (true);
drop policy if exists media_sources_admin_write on public.media_sources;
create policy media_sources_admin_write on public.media_sources for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists platform_settings_read on public.platform_settings;
create policy platform_settings_read on public.platform_settings for select using (true);
drop policy if exists platform_settings_admin_write on public.platform_settings;
create policy platform_settings_admin_write on public.platform_settings for all using (public.is_admin()) with check (public.is_admin());

-- collections
drop policy if exists collections_select on public.collections;
create policy collections_select on public.collections for select using (is_public or owner_id = auth.uid() or public.is_admin());
drop policy if exists collections_insert on public.collections;
create policy collections_insert on public.collections for insert with check (owner_id = auth.uid());
drop policy if exists collections_update on public.collections;
create policy collections_update on public.collections for update using (owner_id = auth.uid()) with check (owner_id = auth.uid());
drop policy if exists collections_delete on public.collections;
create policy collections_delete on public.collections for delete using (owner_id = auth.uid());

-- collection_items
drop policy if exists collection_items_select on public.collection_items;
create policy collection_items_select on public.collection_items for select using (
  exists (select 1 from public.collections c where c.id = collection_id and (c.is_public or c.owner_id = auth.uid() or public.is_admin()))
);
drop policy if exists collection_items_insert on public.collection_items;
create policy collection_items_insert on public.collection_items for insert with check (
  exists (select 1 from public.collections c where c.id = collection_id and c.owner_id = auth.uid())
);
drop policy if exists collection_items_delete on public.collection_items;
create policy collection_items_delete on public.collection_items for delete using (
  exists (select 1 from public.collections c where c.id = collection_id and c.owner_id = auth.uid())
);

-- favorites
drop policy if exists favorites_select on public.favorites;
create policy favorites_select on public.favorites for select using (user_id = auth.uid());
drop policy if exists favorites_insert on public.favorites;
create policy favorites_insert on public.favorites for insert with check (user_id = auth.uid());
drop policy if exists favorites_delete on public.favorites;
create policy favorites_delete on public.favorites for delete using (user_id = auth.uid());

-- follows
drop policy if exists follows_select on public.follows;
create policy follows_select on public.follows for select using (true);
drop policy if exists follows_insert on public.follows;
create policy follows_insert on public.follows for insert with check (follower_id = auth.uid());
drop policy if exists follows_delete on public.follows;
create policy follows_delete on public.follows for delete using (follower_id = auth.uid());

-- notifications
drop policy if exists notifications_select on public.notifications;
create policy notifications_select on public.notifications for select using (user_id = auth.uid());
drop policy if exists notifications_update on public.notifications;
create policy notifications_update on public.notifications for update using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists notifications_delete on public.notifications;
create policy notifications_delete on public.notifications for delete using (user_id = auth.uid());

-- downloads / search_history
drop policy if exists downloads_select on public.downloads;
create policy downloads_select on public.downloads for select using (user_id = auth.uid());
drop policy if exists downloads_insert on public.downloads;
create policy downloads_insert on public.downloads for insert with check (user_id = auth.uid());
drop policy if exists search_history_select on public.search_history;
create policy search_history_select on public.search_history for select using (user_id = auth.uid());
drop policy if exists search_history_insert on public.search_history;
create policy search_history_insert on public.search_history for insert with check (user_id = auth.uid());
drop policy if exists search_history_delete on public.search_history;
create policy search_history_delete on public.search_history for delete using (user_id = auth.uid());

-- subscriptions (users may create a pending row; verified changes come from the server)
drop policy if exists subscriptions_select on public.subscriptions;
create policy subscriptions_select on public.subscriptions for select using (user_id = auth.uid());
drop policy if exists subscriptions_insert on public.subscriptions;
create policy subscriptions_insert on public.subscriptions for insert with check (user_id = auth.uid() and plan = 'free');
drop policy if exists subscriptions_update on public.subscriptions;
create policy subscriptions_update on public.subscriptions for update using (user_id = auth.uid()) with check (user_id = auth.uid() and plan = 'free');

-- payment records: users read their own; only the server marks payments verified
drop policy if exists payment_records_select on public.payment_records;
create policy payment_records_select on public.payment_records for select using (user_id = auth.uid());
drop policy if exists payment_records_insert on public.payment_records;
create policy payment_records_insert on public.payment_records for insert with check (user_id = auth.uid() and status = 'pending');

-- reports
drop policy if exists reports_insert on public.reports;
create policy reports_insert on public.reports for insert with check (reporter_id = auth.uid());
drop policy if exists reports_select_own on public.reports;
create policy reports_select_own on public.reports for select using (reporter_id = auth.uid() or public.is_admin());

-- ============================================================
-- trigger: create profile (+welcome notification) on signup
-- ============================================================
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  base text;
  uname text;
  i integer := 0;
begin
  base := regexp_replace(lower(coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1))), '[^a-z0-9_]', '', 'g');
  if char_length(coalesce(base, '')) < 3 then
    base := coalesce(base, '') || substr(md5(new.id::text), 1, 3);
  end if;
  if char_length(base) > 20 then base := substr(base, 1, 20); end if;
  uname := base;
  while exists (select 1 from public.profiles p where p.username = uname) loop
    i := i + 1;
    uname := base || '_' || i;
  end loop;

  insert into public.profiles (id, username, full_name, avatar_url)
  values (new.id, uname, nullif(coalesce(new.raw_user_meta_data->>'full_name', ''), ''), new.raw_user_meta_data->>'avatar_url');

  insert into public.notifications (user_id, type, title, body, href)
  values (new.id, 'system', 'Welcome to Pixora',
          'Discover. Inspire. Create. Start exploring millions of visuals.', '/explore');

  insert into public.subscriptions (user_id, plan, status) values (new.id, 'free', 'active');
  return new;
exception when others then
  -- never block signup on profile side-effects
  raise notice 'handle_new_user failed: %', sqlerrm;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================
-- SEED DATA
-- ============================================================
insert into public.categories (slug, name, description, query, icon, position) values
  ('nature', 'Nature', 'Landscapes, forests, oceans and wildlife', 'nature landscape', 'leaf', 1),
  ('architecture', 'Architecture', 'Buildings, structures and cityscapes', 'architecture building', 'building-2', 2),
  ('technology', 'Technology', 'Devices, code, AI and innovation', 'technology computer', 'cpu', 3),
  ('fashion', 'Fashion', 'Style, editorial and streetwear', 'fashion style', 'shirt', 4),
  ('business', 'Business', 'Office, finance and entrepreneurship', 'business office', 'briefcase', 5),
  ('travel', 'Travel', 'Destinations, roads and adventures', 'travel adventure', 'plane', 6),
  ('food', 'Food', 'Cuisine, coffee and culinary art', 'food cooking', 'utensils', 7),
  ('animals', 'Animals', 'Pets, wildlife and nature''s creatures', 'animals wildlife', 'paw-print', 8),
  ('art', 'Art', 'Paintings, illustrations and galleries', 'art painting', 'palette', 9),
  ('abstract', 'Abstract', 'Textures, patterns and gradients', 'abstract pattern', 'sparkles', 10),
  ('lifestyle', 'Lifestyle', 'Everyday moments and wellness', 'lifestyle people', 'heart', 11),
  ('cars', 'Cars', 'Automotive photography and design', 'cars automotive', 'car', 12),
  ('sports', 'Sports', 'Athletes, action and fitness', 'sports fitness', 'dumbbell', 13),
  ('wallpapers', 'Wallpapers', 'Backgrounds for every screen', 'wallpaper background', 'monitor', 14),
  ('interior-design', 'Interior Design', 'Homes, rooms and decor inspiration', 'interior design room', 'sofa', 15),
  ('photography', 'Photography', 'Stunning shots from photographers', 'photography camera', 'camera', 16)
on conflict (slug) do nothing;

insert into public.media_sources (slug, name, base_url, docs_url, media_types, keyless, configured, notes) values
  ('pexels', 'Pexels', 'https://www.pexels.com', 'https://www.pexels.com/api/', '{image,video}', false, false, 'Set PEXELS_API_KEY to enable.'),
  ('pixabay', 'Pixabay', 'https://pixabay.com', 'https://pixabay.com/api/docs/', '{image,video}', false, false, 'Set PIXABAY_API_KEY to enable.'),
  ('openverse', 'Openverse', 'https://openverse.org', 'https://docs.openverse.org/', '{image}', true, true, 'Keyless creative-commons image search.'),
  ('commons', 'Wikimedia Commons', 'https://commons.wikimedia.org', 'https://www.mediawiki.org/wiki/API:Main_page', '{image,video}', true, true, 'Keyless images and videos from Wikimedia.')
on conflict (slug) do nothing;

insert into public.platform_settings (key, value, description) values
  ('site_name', '"Pixora"', 'Display name of the platform'),
  ('tagline', '"Discover. Inspire. Create."', 'Brand tagline'),
  ('signup_enabled', 'true', 'Whether new registrations are allowed'),
  ('free_plan_limits', '{"collections": 10, "history_days": 30}', 'Limits for the free plan'),
  ('pro_plan_limits', '{"collections": 100, "history_days": 365}', 'Limits for the Pro plan')
on conflict (key) do nothing;

-- default admin (first signup owner can be promoted via ADMIN_EMAILS env or SQL)
update public.profiles set role = 'admin', plan = 'pro'
where id in (select id from auth.users order by created_at limit 1) and role = 'user';
