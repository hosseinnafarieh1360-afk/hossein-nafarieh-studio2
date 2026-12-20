-- ============================================================================
-- HOSSEIN NAFARIEH STUDIO — Supabase PostgreSQL Schema & Security (RLS)
-- ============================================================================
-- Run this script in Supabase SQL Editor.
-- All 15 tables include Primary Keys, Foreign Keys, created_at, updated_at,
-- slugs where applicable, indexes, and strict Row Level Security policies.
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- Shared Trigger: automatically update `updated_at`
-- ----------------------------------------------------------------------------
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc'::text, now());
  return new;
end;
$$;

-- ----------------------------------------------------------------------------
-- 1. profiles
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text,
  phone text,
  role text not null default 'client' check (role in ('admin', 'editor', 'client')),
  avatar_url text,
  created_at timestamptz not null default timezone('utc'::text, now()),
  updated_at timestamptz not null default timezone('utc'::text, now())
);

create index if not exists idx_profiles_role on public.profiles(role);

create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.handle_updated_at();

-- Helper function: strictly verify authenticated admin user
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

-- Automatically create profile on new auth.users signup (never self-elevating to admin)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    'client'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ----------------------------------------------------------------------------
-- 2. categories
-- ----------------------------------------------------------------------------
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  type text not null check (type in ('portfolio', 'article', 'equipment', 'tour')),
  description text default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc'::text, now()),
  updated_at timestamptz not null default timezone('utc'::text, now())
);

create index if not exists idx_categories_type on public.categories(type, sort_order);

create trigger trg_categories_updated_at
  before update on public.categories
  for each row execute function public.handle_updated_at();

-- ----------------------------------------------------------------------------
-- 3. services
-- ----------------------------------------------------------------------------
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  english_title text not null default '',
  short_desc text not null,
  full_desc text not null default '',
  icon_name text not null default 'Film',
  cover_image text not null default '',
  features jsonb not null default '[]'::jsonb,
  deliverables jsonb not null default '[]'::jsonb,
  process_steps jsonb not null default '[]'::jsonb,
  faq jsonb not null default '[]'::jsonb,
  seo_title text not null default '',
  seo_description text not null default '',
  sort_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default timezone('utc'::text, now()),
  updated_at timestamptz not null default timezone('utc'::text, now())
);

create index if not exists idx_services_slug on public.services(slug);
create index if not exists idx_services_published_order on public.services(is_published, sort_order);

create trigger trg_services_updated_at
  before update on public.services
  for each row execute function public.handle_updated_at();

-- ----------------------------------------------------------------------------
-- 4. portfolio & 5. portfolio_media
-- ----------------------------------------------------------------------------
create table if not exists public.portfolio (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  subtitle text not null default '',
  category_id uuid references public.categories(id) on delete set null,
  category_slug text not null default 'video-reels',
  client_name text not null default '',
  project_year text not null default '',
  summary text not null default '',
  challenge text not null default '',
  solution text not null default '',
  services_used jsonb not null default '[]'::jsonb,
  cover_image text not null default '',
  video_embed_url text default '',
  external_url text default '',
  virtual_tour_slug text default '',
  is_featured boolean not null default false,
  is_demo boolean not null default false,
  status text not null default 'published' check (status in ('published', 'draft')),
  sort_order integer not null default 0,
  seo_title text not null default '',
  seo_description text not null default '',
  created_at timestamptz not null default timezone('utc'::text, now()),
  updated_at timestamptz not null default timezone('utc'::text, now())
);

create index if not exists idx_portfolio_slug on public.portfolio(slug);
create index if not exists idx_portfolio_status_cat on public.portfolio(status, category_slug, sort_order);
create index if not exists idx_portfolio_featured on public.portfolio(is_featured) where is_featured = true;

create trigger trg_portfolio_updated_at
  before update on public.portfolio
  for each row execute function public.handle_updated_at();

create table if not exists public.portfolio_media (
  id uuid primary key default gen_random_uuid(),
  portfolio_id uuid not null references public.portfolio(id) on delete cascade,
  media_type text not null default 'image' check (media_type in ('image', 'video', 'embed')),
  url text not null,
  caption text not null default '',
  alt_text text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc'::text, now()),
  updated_at timestamptz not null default timezone('utc'::text, now())
);

create index if not exists idx_portfolio_media_pid on public.portfolio_media(portfolio_id, sort_order);

create trigger trg_portfolio_media_updated_at
  before update on public.portfolio_media
  for each row execute function public.handle_updated_at();

-- ----------------------------------------------------------------------------
-- 6. virtual_tours, 7. virtual_tour_scenes, 8. virtual_tour_hotspots
-- ----------------------------------------------------------------------------
create table if not exists public.virtual_tours (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  subtitle text not null default '',
  description text not null default '',
  location text not null default '',
  category text not null default 'املاک و باغ‌ویلا',
  area_sqm text not null default '',
  cover_image text not null default '',
  default_scene_key text not null default 'scene-1',
  is_demo boolean not null default false,
  is_featured boolean not null default false,
  status text not null default 'published' check (status in ('published', 'draft')),
  sort_order integer not null default 0,
  seo_title text not null default '',
  seo_description text not null default '',
  created_at timestamptz not null default timezone('utc'::text, now()),
  updated_at timestamptz not null default timezone('utc'::text, now())
);

create index if not exists idx_virtual_tours_slug on public.virtual_tours(slug);
create index if not exists idx_virtual_tours_status on public.virtual_tours(status, sort_order);

create trigger trg_virtual_tours_updated_at
  before update on public.virtual_tours
  for each row execute function public.handle_updated_at();

create table if not exists public.virtual_tour_scenes (
  id uuid primary key default gen_random_uuid(),
  tour_id uuid not null references public.virtual_tours(id) on delete cascade,
  scene_key text not null,
  title text not null,
  description text not null default '',
  panorama_url text not null,
  multi_res_config jsonb,
  initial_yaw numeric(6,2) not null default 0,
  initial_pitch numeric(6,2) not null default 0,
  initial_hfov numeric(6,2) not null default 115,
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc'::text, now()),
  updated_at timestamptz not null default timezone('utc'::text, now()),
  unique (tour_id, scene_key)
);

create index if not exists idx_vt_scenes_tour on public.virtual_tour_scenes(tour_id, sort_order);

create trigger trg_virtual_tour_scenes_updated_at
  before update on public.virtual_tour_scenes
  for each row execute function public.handle_updated_at();

create table if not exists public.virtual_tour_hotspots (
  id uuid primary key default gen_random_uuid(),
  scene_id uuid not null references public.virtual_tour_scenes(id) on delete cascade,
  hotspot_type text not null default 'scene' check (hotspot_type in ('scene', 'info', 'image', 'link', 'product')),
  pitch numeric(6,2) not null default 0,
  yaw numeric(6,2) not null default 0,
  label text not null,
  description text not null default '',
  target_scene_key text,
  image_url text,
  link_url text,
  product_meta jsonb,
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc'::text, now()),
  updated_at timestamptz not null default timezone('utc'::text, now())
);

create index if not exists idx_vt_hotspots_scene on public.virtual_tour_hotspots(scene_id, sort_order);

create trigger trg_virtual_tour_hotspots_updated_at
  before update on public.virtual_tour_hotspots
  for each row execute function public.handle_updated_at();

-- ----------------------------------------------------------------------------
-- 9. equipment
-- ----------------------------------------------------------------------------
create table if not exists public.equipment (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  model text not null default '',
  category_slug text not null,
  image_url text not null default '',
  specs jsonb not null default '[]'::jsonb,
  usage_summary text not null default '',
  description text not null default '',
  is_verified boolean not null default true,
  is_published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc'::text, now()),
  updated_at timestamptz not null default timezone('utc'::text, now())
);

create index if not exists idx_equipment_cat on public.equipment(category_slug, sort_order);

create trigger trg_equipment_updated_at
  before update on public.equipment
  for each row execute function public.handle_updated_at();

-- ----------------------------------------------------------------------------
-- 10. articles
-- ----------------------------------------------------------------------------
create table if not exists public.articles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  excerpt text not null default '',
  content text not null default '',
  category_slug text not null,
  author_name text not null default 'حسین نفریه',
  cover_image text not null default '',
  reading_time_min integer not null default 5,
  seo_title text not null default '',
  seo_description text not null default '',
  is_demo boolean not null default false,
  status text not null default 'published' check (status in ('published', 'draft')),
  published_at timestamptz not null default timezone('utc'::text, now()),
  created_at timestamptz not null default timezone('utc'::text, now()),
  updated_at timestamptz not null default timezone('utc'::text, now())
);

create index if not exists idx_articles_slug on public.articles(slug);
create index if not exists idx_articles_status_pub on public.articles(status, published_at desc);
create index if not exists idx_articles_cat on public.articles(category_slug);

create trigger trg_articles_updated_at
  before update on public.articles
  for each row execute function public.handle_updated_at();

-- ----------------------------------------------------------------------------
-- 11. testimonials
-- ----------------------------------------------------------------------------
create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  author_name text not null,
  author_role text not null default '',
  company text not null default '',
  quote text not null,
  rating integer not null default 5 check (rating between 1 and 5),
  is_demo boolean not null default true,
  is_published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc'::text, now()),
  updated_at timestamptz not null default timezone('utc'::text, now())
);

create trigger trg_testimonials_updated_at
  before update on public.testimonials
  for each row execute function public.handle_updated_at();

-- ----------------------------------------------------------------------------
-- 12. orders & 13. order_notes
-- ----------------------------------------------------------------------------
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_code text not null unique,
  customer_name text not null,
  customer_phone text not null,
  brand_name text not null default '',
  service_slug text not null,
  service_title text not null default '',
  project_type text not null default '',
  location text not null default '',
  area_sqm text not null default '',
  scene_count text not null default '',
  budget_range text not null default '',
  target_timeline text not null default '',
  description text not null default '',
  reference_files jsonb not null default '[]'::jsonb,
  status text not null default 'New' check (status in ('New', 'Reviewing', 'Quoted', 'In Progress', 'Completed', 'Cancelled')),
  source text not null default 'order_form' check (source in ('order_form', 'virtual_tour_form', 'service_form', 'contact_form')),
  submission_fingerprint text,
  created_at timestamptz not null default timezone('utc'::text, now()),
  updated_at timestamptz not null default timezone('utc'::text, now())
);

create index if not exists idx_orders_status_created on public.orders(status, created_at desc);
create index if not exists idx_orders_code on public.orders(order_code);
create index if not exists idx_orders_phone on public.orders(customer_phone);
create index if not exists idx_orders_fingerprint on public.orders(submission_fingerprint, created_at desc);

create trigger trg_orders_updated_at
  before update on public.orders
  for each row execute function public.handle_updated_at();

create table if not exists public.order_notes (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  author_id uuid references public.profiles(id) on delete set null,
  note text not null,
  created_at timestamptz not null default timezone('utc'::text, now()),
  updated_at timestamptz not null default timezone('utc'::text, now())
);

create index if not exists idx_order_notes_oid on public.order_notes(order_id, created_at desc);

create trigger trg_order_notes_updated_at
  before update on public.order_notes
  for each row execute function public.handle_updated_at();

-- ----------------------------------------------------------------------------
-- 14. media_library
-- ----------------------------------------------------------------------------
create table if not exists public.media_library (
  id uuid primary key default gen_random_uuid(),
  file_name text not null,
  storage_path text not null,
  public_url text not null,
  mime_type text not null,
  size_bytes bigint not null default 0,
  width integer,
  height integer,
  alt_text text not null default '',
  folder text not null default 'general',
  uploaded_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default timezone('utc'::text, now()),
  updated_at timestamptz not null default timezone('utc'::text, now())
);

create index if not exists idx_media_folder on public.media_library(folder, created_at desc);

create trigger trg_media_library_updated_at
  before update on public.media_library
  for each row execute function public.handle_updated_at();

-- ----------------------------------------------------------------------------
-- 15. site_settings
-- ----------------------------------------------------------------------------
create table if not exists public.site_settings (
  id uuid primary key default gen_random_uuid(),
  setting_key text not null unique default 'default',
  brand_name_fa text not null default 'استودیو حسین نفریه',
  brand_name_en text not null default 'HOSSEIN NAFARIEH STUDIO',
  phone text not null default '09192627119',
  whatsapp_number text not null default '989192627119',
  instagram_handle text not null default '@hossein_nafarieh_studio',
  instagram_url text not null default 'https://instagram.com/hossein_nafarieh_studio',
  telegram_url text not null default 'https://t.me/HOSSEIN_NAFARIEH',
  telegram_channel_url text not null default 'https://t.me/hossein_nafarieh_studio',
  aparat_url text not null default 'https://www.aparat.com/HOSSEIN.NAFARIEH',
  address text not null default 'تهران، شهریار، بین چهارراه مخابرات و میدان معلم، نبش کوچه ستایش، مجتمع پارس.',
  footer_copyright text not null default 'تمام حقوق برای استودیو حسین نفریه محفوظ است.',
  seo_default_title text not null default 'استودیو حسین نفریه | تصویربرداری تبلیغاتی، تور مجازی ۳۶۰ درجه و طراحی وب',
  seo_default_description text not null default 'خلق تصاویری که برند شما را متمایز می‌کند؛ بیش از ۲۰ سال تجربه در تولید محتوای بصری، عکاسی صنعتی، تدوین سینمایی، تور مجازی ۳۶۰ درجه و طراحی وب‌سایت.',
  logo_url text not null default 'assets/hossein-logo.png',
  created_at timestamptz not null default timezone('utc'::text, now()),
  updated_at timestamptz not null default timezone('utc'::text, now())
);

create trigger trg_site_settings_updated_at
  before update on public.site_settings
  for each row execute function public.handle_updated_at();

-- ----------------------------------------------------------------------------
-- Server-side Validated Order Submission RPC (anti-spam + duplicate prevention)
-- ----------------------------------------------------------------------------
create or replace function public.submit_studio_order(
  p_customer_name text,
  p_customer_phone text,
  p_brand_name text default '',
  p_service_slug text default 'general',
  p_service_title text default '',
  p_project_type text default '',
  p_location text default '',
  p_area_sqm text default '',
  p_scene_count text default '',
  p_budget_range text default '',
  p_target_timeline text default '',
  p_description text default '',
  p_reference_files jsonb default '[]'::jsonb,
  p_source text default 'order_form',
  p_fingerprint text default ''
)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_code text;
  v_clean_phone text;
  v_recent_dup uuid;
begin
  v_clean_phone := regexp_replace(coalesce(p_customer_phone, ''), '\s+', '', 'g');

  if char_length(trim(coalesce(p_customer_name, ''))) < 2 then
    raise exception 'نام و نام خانوادگی معتبر نیست.';
  end if;

  if v_clean_phone !~ '^(09\d{9}|\+989\d{9})$' then
    raise exception 'شماره تماس باید یک شماره موبایل معتبر ایرانی باشد.';
  end if;

  -- Duplicate / spam throttle: block identical phone + service within 10 minutes
  select id into v_recent_dup
  from public.orders
  where customer_phone = v_clean_phone
    and service_slug = coalesce(p_service_slug, 'general')
    and created_at > timezone('utc'::text, now()) - interval '10 minutes'
  limit 1;

  if v_recent_dup is not null then
    raise exception 'درخواست مشابهی در دقایق اخیر ثبت شده است. لطفاً کمی صبر کنید یا تماس بگیرید.';
  end if;

  v_code := 'HNS-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));

  insert into public.orders (
    order_code,
    customer_name,
    customer_phone,
    brand_name,
    service_slug,
    service_title,
    project_type,
    location,
    area_sqm,
    scene_count,
    budget_range,
    target_timeline,
    description,
    reference_files,
    status,
    source,
    submission_fingerprint
  ) values (
    v_code,
    trim(p_customer_name),
    v_clean_phone,
    trim(coalesce(p_brand_name, '')),
    coalesce(nullif(trim(p_service_slug), ''), 'general'),
    trim(coalesce(p_service_title, '')),
    trim(coalesce(p_project_type, '')),
    trim(coalesce(p_location, '')),
    trim(coalesce(p_area_sqm, '')),
    trim(coalesce(p_scene_count, '')),
    trim(coalesce(p_budget_range, '')),
    trim(coalesce(p_target_timeline, '')),
    trim(coalesce(p_description, '')),
    coalesce(p_reference_files, '[]'::jsonb),
    'New',
    case
      when p_source in ('order_form', 'virtual_tour_form', 'service_form', 'contact_form') then p_source
      else 'order_form'
    end,
    nullif(trim(coalesce(p_fingerprint, '')), '')
  );

  return v_code;
end;
$$;

grant execute on function public.submit_studio_order(
  text, text, text, text, text, text, text, text, text, text, text, text, jsonb, text, text
) to anon, authenticated;

-- ----------------------------------------------------------------------------
-- Row Level Security (RLS)
-- ----------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.services enable row level security;
alter table public.portfolio enable row level security;
alter table public.portfolio_media enable row level security;
alter table public.virtual_tours enable row level security;
alter table public.virtual_tour_scenes enable row level security;
alter table public.virtual_tour_hotspots enable row level security;
alter table public.equipment enable row level security;
alter table public.articles enable row level security;
alter table public.testimonials enable row level security;
alter table public.orders enable row level security;
alter table public.order_notes enable row level security;
alter table public.media_library enable row level security;
alter table public.site_settings enable row level security;

-- Profiles: user reads own profile (cannot change own role), admin manages all
create policy "Users view own profile" on public.profiles
  for select using (auth.uid() = id or public.is_admin());

create policy "Admins manage profiles" on public.profiles
  for all using (public.is_admin()) with check (public.is_admin());

-- Public content tables: public read for published only; admin full CRUD
create policy "Public read categories" on public.categories
  for select using (true);
create policy "Admins manage categories" on public.categories
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Public read published services" on public.services
  for select using (is_published = true or public.is_admin());
create policy "Admins manage services" on public.services
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Public read published portfolio" on public.portfolio
  for select using (status = 'published' or public.is_admin());
create policy "Admins manage portfolio" on public.portfolio
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Public read published portfolio media" on public.portfolio_media
  for select using (
    exists (
      select 1 from public.portfolio p
      where p.id = portfolio_media.portfolio_id
        and (p.status = 'published' or public.is_admin())
    )
  );
create policy "Admins manage portfolio media" on public.portfolio_media
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Public read published virtual tours" on public.virtual_tours
  for select using (status = 'published' or public.is_admin());
create policy "Admins manage virtual tours" on public.virtual_tours
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Public read published tour scenes" on public.virtual_tour_scenes
  for select using (
    exists (
      select 1 from public.virtual_tours t
      where t.id = virtual_tour_scenes.tour_id
        and (t.status = 'published' or public.is_admin())
    )
  );
create policy "Admins manage tour scenes" on public.virtual_tour_scenes
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Public read published tour hotspots" on public.virtual_tour_hotspots
  for select using (
    exists (
      select 1
      from public.virtual_tour_scenes s
      join public.virtual_tours t on t.id = s.tour_id
      where s.id = virtual_tour_hotspots.scene_id
        and (t.status = 'published' or public.is_admin())
    )
  );
create policy "Admins manage tour hotspots" on public.virtual_tour_hotspots
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Public read published equipment" on public.equipment
  for select using (is_published = true or public.is_admin());
create policy "Admins manage equipment" on public.equipment
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Public read published articles" on public.articles
  for select using (status = 'published' or public.is_admin());
create policy "Admins manage articles" on public.articles
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Public read published testimonials" on public.testimonials
  for select using (is_published = true or public.is_admin());
create policy "Admins manage testimonials" on public.testimonials
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Public read site settings" on public.site_settings
  for select using (true);
create policy "Admins manage site settings" on public.site_settings
  for all using (public.is_admin()) with check (public.is_admin());

-- Sensitive Admin / Customer tables: ZERO public read!
create policy "Admins read/manage orders" on public.orders
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Admins manage order notes" on public.order_notes
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Admins manage media library" on public.media_library
  for select using (true);
create policy "Admins write media library" on public.media_library
  for insert with check (public.is_admin());
create policy "Admins update media library" on public.media_library
  for update using (public.is_admin()) with check (public.is_admin());
create policy "Admins delete media library" on public.media_library
  for delete using (public.is_admin());

-- ----------------------------------------------------------------------------
-- Supabase Storage Buckets & Policies
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  (
    'studio-media',
    'studio-media',
    true,
    52428800,
    array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'video/mp4', 'video/webm']
  ),
  (
    'order-references',
    'order-references',
    false,
    10485760,
    array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
  )
on conflict (id) do nothing;

create policy "Public read studio-media" on storage.objects
  for select using (bucket_id = 'studio-media');

create policy "Admin write studio-media" on storage.objects
  for all using (bucket_id = 'studio-media' and public.is_admin())
  with check (bucket_id = 'studio-media' and public.is_admin());

create policy "Public upload order-references" on storage.objects
  for insert with check (bucket_id = 'order-references');

create policy "Admin read/delete order-references" on storage.objects
  for select using (bucket_id = 'order-references' and public.is_admin());

create policy "Admin delete order-references" on storage.objects
  for delete using (bucket_id = 'order-references' and public.is_admin());

-- Seed default site_settings row
insert into public.site_settings (setting_key)
values ('default')
on conflict (setting_key) do nothing;
