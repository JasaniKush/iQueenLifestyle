-- iQueen Lifestyle — initial schema, RLS and auth triggers
-- Run in the Supabase SQL editor or via `supabase db push`.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Shared helpers
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- ---------------------------------------------------------------------------
-- companies + profiles
-- ---------------------------------------------------------------------------
create table public.companies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  country text not null,
  business_type text not null,
  website text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.profiles (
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
create index profiles_status_idx on public.profiles (status);
create index profiles_role_idx on public.profiles (role);
create index profiles_company_idx on public.profiles (company_id);

-- Role helpers (SECURITY DEFINER so they can be used inside RLS policies
-- without recursing into profiles' own policies).
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role in ('admin', 'super_admin') and status = 'approved'
  );
$$;

create or replace function public.is_approved_buyer()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and status = 'approved'
  );
$$;

-- Create company + profile when a user signs up. Role and status are ALWAYS
-- forced to buyer/pending here; client-supplied metadata is never trusted for them.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  new_company_id uuid;
  meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
begin
  insert into public.companies (name, country, business_type, website)
  values (
    coalesce(nullif(meta->>'company_name', ''), 'Unknown company'),
    coalesce(nullif(meta->>'country', ''), 'Unknown'),
    coalesce(nullif(meta->>'business_type', ''), 'Other'),
    nullif(meta->>'website', '')
  )
  returning id into new_company_id;

  insert into public.profiles (id, email, contact_person, phone, company_id, role, status)
  values (
    new.id,
    new.email,
    coalesce(nullif(meta->>'contact_person', ''), 'Unknown'),
    nullif(meta->>'phone', ''),
    new_company_id,
    'buyer',
    'pending'
  );
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Stop users from changing their own role/status/approval fields.
create or replace function public.protect_profile_privileged_columns()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then
    if new.role is distinct from old.role
       or new.status is distinct from old.status
       or new.status_note is distinct from old.status_note
       or new.approved_at is distinct from old.approved_at
       or new.approved_by is distinct from old.approved_by
       or new.email is distinct from old.email then
      raise exception 'Not allowed to change privileged profile fields';
    end if;
  elsif new.status is distinct from old.status and new.status = 'approved' then
    new.approved_at = now();
    new.approved_by = auth.uid();
  end if;
  return new;
end $$;

create trigger profiles_protect_columns
  before update on public.profiles
  for each row execute function public.protect_profile_privileged_columns();

-- ---------------------------------------------------------------------------
-- Catalogue uploads + processing jobs (used from Phase 4)
-- ---------------------------------------------------------------------------
create table public.catalogue_uploads (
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
create index catalogue_uploads_status_idx on public.catalogue_uploads (status);

create table public.processing_jobs (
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
create index processing_jobs_upload_idx on public.processing_jobs (upload_id);
create index processing_jobs_status_idx on public.processing_jobs (status);

-- ---------------------------------------------------------------------------
-- Products
-- ---------------------------------------------------------------------------
create table public.products (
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
  measurements jsonb not null default '{}'::jsonb,  -- {"bust": "...", "waist": "...", "hip": "...", ...}
  features text[] not null default '{}',
  keywords text[] not null default '{}',
  extra_specs jsonb not null default '{}'::jsonb,
  -- Per-field AI provenance: { "fabric": { value, confidence, source, source_ref, page, verification, admin_value } }
  field_meta jsonb not null default '{}'::jsonb,
  status text not null default 'draft' check (status in ('processing', 'pending_review', 'draft', 'published', 'archived')),
  source_upload_id uuid references public.catalogue_uploads (id) on delete set null,
  duplicate_of uuid references public.products (id) on delete set null,
  view_count integer not null default 0,
  -- Reserved for future quotation features. Never exposed publicly in this release.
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
create index products_status_idx on public.products (status);
create index products_category_idx on public.products (category);
create index products_title_trgm on public.products using gin (to_tsvector('simple', coalesce(title, '') || ' ' || coalesce(sku, '')));
create index products_keywords_idx on public.products using gin (keywords);

create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  storage_path text not null,        -- path inside the private "product-images" bucket
  alt_text text,
  sort_order integer not null default 0,
  is_primary boolean not null default false,
  source_upload_id uuid references public.catalogue_uploads (id) on delete set null,
  source_page integer,
  created_at timestamptz not null default now()
);
create index product_images_product_idx on public.product_images (product_id, sort_order);

create table public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  colour text,
  size text,
  variant_sku text unique,
  -- Reserved for future use
  moq integer,
  price numeric(12, 2),
  price_currency text check (price_currency in ('USD', 'EUR', 'GBP', 'INR')),
  stock_quantity integer,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (product_id, colour, size)
);
create index product_variants_product_idx on public.product_variants (product_id);

-- ---------------------------------------------------------------------------
-- Collections
-- ---------------------------------------------------------------------------
create table public.collections (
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

create table public.collection_products (
  collection_id uuid not null references public.collections (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete cascade,
  sort_order integer not null default 0,
  primary key (collection_id, product_id)
);
create index collection_products_product_idx on public.collection_products (product_id);

-- ---------------------------------------------------------------------------
-- Buyer favourites, enquiries (RFQ)
-- ---------------------------------------------------------------------------
create table public.buyer_favorites (
  buyer_id uuid not null references public.profiles (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (buyer_id, product_id)
);

create table public.enquiries (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique default ('IQ-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8))),
  buyer_id uuid not null references public.profiles (id) on delete restrict,
  company_id uuid references public.companies (id) on delete set null,
  destination_country text,
  message text,
  status text not null default 'new' check (status in ('new', 'under_review', 'contacted', 'quotation_sent', 'negotiation', 'converted', 'closed')),
  internal_notes text,
  -- Reserved for future quotation management
  quoted_total numeric(14, 2),
  quote_currency text check (quote_currency in ('USD', 'EUR', 'GBP', 'INR')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index enquiries_buyer_idx on public.enquiries (buyer_id);
create index enquiries_status_idx on public.enquiries (status);

create table public.enquiry_items (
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
create index enquiry_items_enquiry_idx on public.enquiry_items (enquiry_id);

-- ---------------------------------------------------------------------------
-- Logs, settings, public contact form
-- ---------------------------------------------------------------------------
create table public.admin_activity_logs (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid references public.profiles (id) on delete set null,
  action text not null,
  entity_type text,
  entity_id uuid,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index admin_activity_logs_created_idx on public.admin_activity_logs (created_at desc);

create table public.site_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  is_public boolean not null default false,
  updated_by uuid references public.profiles (id) on delete set null,
  updated_at timestamptz not null default now()
);

-- Extra table (not in the original 14): messages from the public contact form.
create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  company text,
  email text not null,
  phone text,
  country text,
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- updated_at triggers
-- ---------------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array[
    'companies', 'profiles', 'catalogue_uploads', 'processing_jobs', 'products',
    'product_variants', 'collections', 'enquiries', 'site_settings'
  ] loop
    execute format('create trigger %I_set_updated_at before update on public.%I for each row execute function public.set_updated_at()', t, t);
  end loop;
end $$;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.companies enable row level security;
alter table public.profiles enable row level security;
alter table public.catalogue_uploads enable row level security;
alter table public.processing_jobs enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.product_variants enable row level security;
alter table public.collections enable row level security;
alter table public.collection_products enable row level security;
alter table public.buyer_favorites enable row level security;
alter table public.enquiries enable row level security;
alter table public.enquiry_items enable row level security;
alter table public.admin_activity_logs enable row level security;
alter table public.site_settings enable row level security;
alter table public.contact_messages enable row level security;

-- profiles
create policy profiles_select_own on public.profiles for select using (id = auth.uid());
create policy profiles_select_admin on public.profiles for select using (public.is_admin());
create policy profiles_update_own on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());
create policy profiles_update_admin on public.profiles for update using (public.is_admin()) with check (public.is_admin());

-- companies
create policy companies_select_own on public.companies for select
  using (id in (select company_id from public.profiles where id = auth.uid()));
create policy companies_select_admin on public.companies for select using (public.is_admin());
create policy companies_update_own on public.companies for update
  using (id in (select company_id from public.profiles where id = auth.uid()))
  with check (id in (select company_id from public.profiles where id = auth.uid()));
create policy companies_update_admin on public.companies for update using (public.is_admin()) with check (public.is_admin());

-- admin-only tables
create policy uploads_admin_all on public.catalogue_uploads for all using (public.is_admin()) with check (public.is_admin());
create policy jobs_admin_all on public.processing_jobs for all using (public.is_admin()) with check (public.is_admin());
create policy logs_admin_select on public.admin_activity_logs for select using (public.is_admin());
create policy logs_admin_insert on public.admin_activity_logs for insert with check (public.is_admin());

-- products: approved buyers see published; admins see and manage everything
create policy products_select_buyer on public.products for select
  using (status = 'published' and public.is_approved_buyer());
create policy products_admin_all on public.products for all using (public.is_admin()) with check (public.is_admin());

create policy product_images_select_buyer on public.product_images for select
  using (public.is_approved_buyer() and exists (
    select 1 from public.products p where p.id = product_id and p.status = 'published'));
create policy product_images_admin_all on public.product_images for all using (public.is_admin()) with check (public.is_admin());

create policy product_variants_select_buyer on public.product_variants for select
  using (is_active and public.is_approved_buyer() and exists (
    select 1 from public.products p where p.id = product_id and p.status = 'published'));
create policy product_variants_admin_all on public.product_variants for all using (public.is_admin()) with check (public.is_admin());

-- collections
create policy collections_select_published on public.collections for select
  using (is_published and public.is_approved_buyer());
create policy collections_admin_all on public.collections for all using (public.is_admin()) with check (public.is_admin());

create policy collection_products_select_buyer on public.collection_products for select
  using (public.is_approved_buyer() and exists (
    select 1 from public.collections c where c.id = collection_id and c.is_published));
create policy collection_products_admin_all on public.collection_products for all using (public.is_admin()) with check (public.is_admin());

-- favourites
create policy favorites_own_all on public.buyer_favorites for all
  using (buyer_id = auth.uid() and public.is_approved_buyer())
  with check (buyer_id = auth.uid() and public.is_approved_buyer());
create policy favorites_admin_select on public.buyer_favorites for select using (public.is_admin());

-- enquiries
create policy enquiries_select_own on public.enquiries for select using (buyer_id = auth.uid());
create policy enquiries_insert_own on public.enquiries for insert
  with check (buyer_id = auth.uid() and public.is_approved_buyer() and status = 'new');
create policy enquiries_admin_all on public.enquiries for all using (public.is_admin()) with check (public.is_admin());

create policy enquiry_items_select_own on public.enquiry_items for select
  using (exists (select 1 from public.enquiries e where e.id = enquiry_id and e.buyer_id = auth.uid()));
create policy enquiry_items_insert_own on public.enquiry_items for insert
  with check (public.is_approved_buyer() and exists (
    select 1 from public.enquiries e where e.id = enquiry_id and e.buyer_id = auth.uid() and e.status = 'new'));
create policy enquiry_items_admin_all on public.enquiry_items for all using (public.is_admin()) with check (public.is_admin());

-- site settings: public rows readable by anyone, everything else admin only
create policy settings_select_public on public.site_settings for select using (is_public);
create policy settings_admin_all on public.site_settings for all using (public.is_admin()) with check (public.is_admin());

-- contact form: anyone may submit, only admins may read
create policy contact_insert_anyone on public.contact_messages for insert
  with check (char_length(name) between 1 and 200 and char_length(message) between 1 and 5000);
create policy contact_admin_all on public.contact_messages for all using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- Storage: private buckets (policies for reading product images use signed URLs
-- generated server-side after an approved-buyer check; direct access is denied).
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public) values
  ('catalogue-uploads', 'catalogue-uploads', false),
  ('product-images', 'product-images', false)
on conflict (id) do nothing;

create policy storage_admin_all on storage.objects for all
  using (bucket_id in ('catalogue-uploads', 'product-images') and public.is_admin())
  with check (bucket_id in ('catalogue-uploads', 'product-images') and public.is_admin());

create policy storage_buyer_read_product_images on storage.objects for select
  using (bucket_id = 'product-images' and public.is_approved_buyer());
