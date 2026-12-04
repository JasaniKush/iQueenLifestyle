-- ---------------------------------------------------------------------------
-- Phase 2: Additional tables (if not already present from 0001) and strict RLS policies
-- ---------------------------------------------------------------------------

-- Profiles (ensure exists with correct constraints)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  contact_person text not null,
  phone text,
  company_id uuid references public.companies (id) on delete set null,
  role text not null default 'buyer' check (role in ('buyer', 'admin', 'super_admin')),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected', 'suspended')),
  status_note text,
  approved_at timestamptz,
  approved_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists profiles_status_idx on public.profiles (status);
create index if not exists profiles_role_idx on public.profiles (role);
create index if not exists profiles_company_idx on public.profiles (company_id);

-- Companies
create table if not exists public.companies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  country text not null,
  business_type text not null,
  website text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
-- Indexes already exist from 0001, but ensure they're here too
create index if not exists companies_name_idx on public.companies (lower(name));

-- Catalogue uploads
create table if not exists public.catalogue_uploads (
  id uuid primary key default gen_random_uuid(),
  uploaded_by uuid not null references public.profiles (id) on delete restrict,
  file_name text not null,
  file_type text not null check (file_type in ('pdf', 'jpg', 'jpeg', 'png', 'webp', 'xls', 'xlsx', 'csv', 'zip', 'mp4')),
  file_size_bytes bigint,
  storage_path text not null,
  status text not null default 'uploaded' check (status in ('uploaded', 'processing', 'completed', 'failed')),
  error_message text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists catalogue_uploads_status_idx on public.catalogue_uploads (status);

-- Processing jobs
create table if not exists public.processing_jobs (
  id uuid primary key default gen_random_uuid(),
  upload_id uuid not null references public.catalogue_uploads (id) on delete cascade,
  status text not null default 'queued' check (status in ('queued', 'running', 'completed', 'failed', 'cancelled')),
  stage text,
  progress integer not null default 0 check (progress between 0 and 100),
  attempts integer not null default 0,
  products_found integer not null default 0,
  error_message text,
  started_at timestamptz,
  finished_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists processing_jobs_upload_idx on public.processing_jobs (upload_id);
create index if not exists processing_jobs_status_idx on public.processing_jobs (status);

-- Products with structured fashion fields
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  sku text unique,
  title text not null,
  category text,
  subcategory text,
  short_description text,
  description text,
  fabric text,
  pattern text,
  neckline text,
  sleeve_type text,
  sleeve_length text,
  garment_length text,
  garment_height text,
  measurement_unit text not null default 'cm' check (measurement_unit in ('cm', 'in')),
  measurements jsonb not null default '{}'::jsonb,
  features text[] not null default '{}',
  keywords text[] not null default '{}',
  extra_specs jsonb not null default '{}'::jsonb,
  field_meta jsonb not null default '{}'::jsonb,
  status text not null default 'draft' check (status in ('processing', 'pending_review', 'draft', 'published', 'archived')),
  source_upload_id uuid references public.catalogue_uploads (id) on delete set null,
  duplicate_of uuid references public.products (id) on delete set null,
  view_count integer not null default 0,
  moq integer,
  price_min numeric(12, 2),
  price_max numeric(12, 2),
  price_currency text check (price_currency in ('USD', 'EUR', 'GBP', 'INR')),
  published_at timestamptz,
  published_by uuid references public.profiles (id) on delete set null,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists products_status_idx on public.products (status);
create index if not exists products_category_idx on public.products (category);
create index if not exists products_title_trgm on public.products using gin (to_tsvector('simple', coalesce(title, '') || ' ' || coalesce(sku, '')));
create index if not exists products_keywords_idx on public.products using gin (keywords);

-- Product images
create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  storage_path text not null,
  alt_text text,
  sort_order integer not null default 0,
  is_primary boolean not null default false,
  source_upload_id uuid references public.catalogue_uploads (id) on delete set null,
  source_page integer,
  created_at timestamptz not null default now()
);
create index if not exists product_images_product_idx on public.product_images (product_id, sort_order);

-- Product variants
create table if not exists public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  colour text,
  size text,
  variant_sku text unique,
  moq integer,
  price numeric(12, 2),
  price_currency text check (price_currency in ('USD', 'EUR', 'GBP', 'INR')),
  stock_quantity integer,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (product_id, colour, size)
);
create index if not exists product_variants_product_idx on public.product_variants (product_id);

-- Collections
create table if not exists public.collections (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  description text,
  cover_image_path text,
  display_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Collection products
create table if not exists public.collection_products (
  collection_id uuid not null references public.collections (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete cascade,
  sort_order integer not null default 0,
  primary key (collection_id, product_id)
);
create index if not exists collection_products_product_idx on public.collection_products (product_id);

-- Buyer favorites
create table if not exists public.buyer_favorites (
  buyer_id uuid not null references public.profiles (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (buyer_id, product_id)
);

-- Enquiries (RFQ)
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique default ('IQ-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8))),
  buyer_id uuid not null references public.profiles (id) on delete restrict,
  company_id uuid references public.companies (id) on delete set null,
  destination_country text,
  message text,
  status text not null default 'new' check (status in ('new', 'under_review', 'contacted', 'quotation_sent', 'negotiation', 'converted', 'closed')),
  internal_notes text,
  quoted_total numeric(14, 2),
  quote_currency text check (quote_currency in ('USD', 'EUR', 'GBP', 'INR')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists enquiries_buyer_idx on public.enquiries (buyer_id);
create index if not exists enquiries_status_idx on public.enquiries (status);

-- Enquiry items
create table if not exists public.enquiry_items (
  id uuid primary key default gen_random_uuid(),
  enquiry_id uuid not null references public.enquiries (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete restrict,
  variant_id uuid references public.product_variants (id) on delete set null,
  colour text,
  size text,
  quantity integer not null check (quantity > 0),
  note text,
  created_at timestamptz not null default now()
);
create index if not exists enquiry_items_enquiry_idx on public.enquiry_items (enquiry_id);

-- Admin activity logs
create table if not exists public.admin_activity_logs (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid references public.profiles (id) on delete set null,
  action text not null,
  entity_type text,
  entity_id uuid,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists admin_activity_logs_created_idx on public.admin_activity_logs (created_at desc);

-- Site settings
create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  is_public boolean not null default false,
  updated_by uuid references public.profiles (id) on delete set null,
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Updated-at triggers (for all tables, idempotent via if not exists check)
-- ---------------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array[
    'companies', 'profiles', 'catalogue_uploads', 'processing_jobs', 'products',
    'product_variants', 'collections', 'enquiries', 'site_settings',
    'buyer_favorites', 'enquiry_items', 'admin_activity_logs'
  ] loop
    -- Only create trigger if it doesn't already exist (idempotent across migrations)
    if not exists (select 1 from pg_trigger where tgname = t '_set_updated_at') then
      execute format('create trigger %I_set_updated_at before update on public.%I for each row execute function public.set_updated_at()', t, t);
    end if;
  end loop;
end $$;

-- ---------------------------------------------------------------------------
-- Row Level Security policies
-- ---------------------------------------------------------------------------

-- Enable RLS on all tables (idempotent)
alter table if public.companies enable row level security;
alter table if public.profiles enable row level security;
alter table if public.catalogue_uploads enable row level security;
alter table if public.processing_jobs enable row level security;
alter table if public.products enable row level security;
alter table if public.product_images enable row level security;
alter table if public.product_variants enable row level security;
alter table if public.collections enable row level security;
alter table if public.collection_products enable row level security;
alter table if public.buyer_favorites enable row level security;
alter table if public.enquiries enable row level security;
alter table if public.enquiry_items enable row level security;
alter table if public.admin_activity_logs enable row level security;
alter table if public.site_settings enable row level security;

-- profiles
create policy if not exists profiles_select_own on public.profiles for select using (id = auth.uid());
create policy if not exists profiles_update_own on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());
create policy if not exists profiles_select_admin on public.profiles for select using (public.is_admin());
create policy if not exists profiles_update_admin on public.profiles for update using (public.is_admin()) with check (public.is_admin());

-- companies
create policy if not exists companies_select_own on public.companies for select
  using (id in (select company_id from public.profiles where id = auth.uid()));
create policy if not exists companies_update_own on public.companies for update
  using (id in (select company_id from public.profiles where id = auth.uid()))
  with check (id in (select company_id from public.profiles where id = auth.uid()));
create policy if not exists companies_update_admin on public.companies for update using (public.is_admin()) with check (public.is_admin());

-- admin-only tables
create policy if not exists uploads_admin_all on public.catalogue_uploads for all using (public.is_admin()) with check (public.is_admin());
create policy if not exists jobs_admin_all on public.processing_jobs for all using (public.is_admin()) with check (public.is_admin());
create policy if not exists logs_admin_select on public.admin_activity_logs for select using (public.is_admin());
create policy if not exists logs_admin_insert on public.admin_activity_logs for insert with check (public.is_admin());

-- products: approved buyers see published; admins see and manage everything
create policy if not exists products_select_buyer on public.products for select
  using (status = 'published' and public.is_approved_buyer());
create policy if not exists products_admin_all on public.products for all using (public.is_admin()) with check (public.is_admin());

create policy if not exists product_images_select_buyer on public.product_images for select
  using (public.is_approved_buyer() and exists (
    select 1 from public.products p where p.id = product_id and p.status = 'published'));
create policy if not exists product_images_admin_all on public.product_images for all using (public.is_admin()) with check (public.is_admin());

create policy if not exists product_variants_select_buyer on public.product_variants for select
  using (is_active and public.is_approved_buyer() and exists (
    select 1 from public.products p where p.id = product_id and p.status = 'published'));
create policy if not exists product_variants_admin_all on public.product_variants for all using (public.is_admin()) with check (public.is_admin());

-- collections: only published collections visible to approved buyers
create policy if not exists collections_select_published on public.collections for select
  using (is_published and public.is_approved_buyer());
create policy if not exists collections_admin_all on public.collections for all using (public.is_admin()) with check (public.is_admin());

create policy if not exists collection_products_select_buyer on public.collection_products for select
  using (public.is_approved_buyer() and exists (
    select 1 from public.collections c where c.id = collection_id and c.is_published));
create policy if not exists collection_products_admin_all on public.collection_products for all using (public.is_admin()) with check (public.is_admin());

-- favourites: buyers can CRUD their own favorites; admins can read
create policy if not exists favorites_own_all on public.buyer_favorites for all
  using (buyer_id = auth.uid() and public.is_approved_buyer())
  with check (buyer_id = auth.uid() and public.is_approved_buyer());
create policy if not exists favorites_admin_select on public.buyer_favorites for select using (public.is_admin());

-- enquiries
create policy if not exists enquiries_select_own on public.enquiries for select using (buyer_id = auth.uid());
create policy if not exists enquiries_insert_own on public.enquiries for insert
  with check (buyer_id = auth.uid() and public.is_approved_buyer() and status = 'new');
create policy if not exists enquiries_admin_all on public.enquiries for all using (public.is_admin()) with check (public.is_admin());

create policy if not exists enquiry_items_select_own on public.enquiry_items for select
  using (exists (select 1 from public.enquiries e where e.id = enquiry_id and e.buyer_id = auth.uid()));
create policy if not exists enquiry_items_insert_own on public.enquiry_items for insert
  with check (public.is_approved_buyer() and exists (
    select 1 from public.enquiries e where e.id = enquiry_id and e.buyer_id = auth.uid() and e.status = 'new'));
create policy if not exists enquiry_items_admin_all on public.enquiry_items for all using (public.is_admin()) with check (public.is_admin());

-- site settings: public rows readable by anyone, everything else admin only
create policy if not exists settings_select_public on public.site_settings for select using (is_public);
create policy if not exists settings_admin_all on public.site_settings for all using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- Storage: private buckets (policies for reading product images use signed URLs
-- generated server-side after an approved-buyer check; direct access is denied).
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public) values
  ('catalogue-uploads', 'catalogue-uploads', false),
  ('product-images', 'product-images', false)
on conflict (id) do nothing;

create policy if not exists storage_admin_all on storage.objects for all
  using (bucket_id in ('catalogue-uploads', 'product-images') and public.is_admin())
  with check (bucket_id in ('catalogue-uploads', 'product-images') and public.is_admin());

create policy if not exists storage_buyer_read_product_images on storage.objects for select
  using (bucket_id = 'product-images' and public.is_approved_buyer());

-- ---------------------------------------------------------------------------
-- Helper functions (ensure they exist, idempotent)
-- ---------------------------------------------------------------------------
-- is_admin() and is_approved_buyer() are expected to exist from 0001_init.sql.
-- If they need to be recreated safely:
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role in ('admin', 'super_admin') and status = 'approved'
  );
$$;

create or replace function public.is_approved_buyer()
returns boolean language sql stable security definer set search_path = public as$$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and status = 'approved'
  );
$$;