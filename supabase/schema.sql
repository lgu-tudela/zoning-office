-- ============================================================================
-- Municipal Zoning Services Portal (LGU Tudela, Misamis Occidental)
-- Database Schema (Supabase PostgreSQL)
-- ============================================================================

create extension if not exists "pgcrypto";

-- Helper trigger function for updated_at timestamps
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- 1. Staff Profiles (linked to auth.users; no public self-registration)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null unique,
  role text not null check (role in ('Administrator', 'Zoning Staff')) default 'Zoning Staff',
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

-- 2. Services Catalog
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  service_name text not null,
  slug text unique,
  description text not null,
  requirements text,
  fees_description text,
  processing_time text default '[Placeholder: Subject to official confirmation]',
  can_apply_online boolean not null default true,
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists trg_services_updated_at on public.services;
create trigger trg_services_updated_at
before update on public.services
for each row execute function public.set_updated_at();

-- 3. Configurable Requirements
create table if not exists public.requirements (
  id uuid primary key default gen_random_uuid(),
  service_id uuid references public.services(id) on delete set null,
  requirement_name text not null,
  description text,
  sub_items jsonb not null default '[]'::jsonb,
  is_required boolean not null default true,
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists trg_requirements_updated_at on public.requirements;
create trigger trg_requirements_updated_at
before update on public.requirements
for each row execute function public.set_updated_at();

-- 4. Configurable Fee Rules
create table if not exists public.fee_rules (
  id uuid primary key default gen_random_uuid(),
  project_category text not null,
  minimum_cost numeric(14,2) not null default 0,
  maximum_cost numeric(14,2),
  min_inclusive boolean not null default true,
  max_inclusive boolean not null default true,
  base_fee numeric(14,2) not null default 0,
  formula_type text not null check (formula_type in ('fixed', 'base_plus_excess_per_mille')),
  formula_value numeric(10,6) not null default 0,
  excess_threshold numeric(14,2) not null default 0,
  description text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists trg_fee_rules_updated_at on public.fee_rules;
create trigger trg_fee_rules_updated_at
before update on public.fee_rules
for each row execute function public.set_updated_at();

-- 5. Applications
create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  reference_number text not null unique,
  applicant_name text not null,
  contact_number text not null,
  email text not null,
  address text not null,
  property_location text not null,
  barangay text not null,
  lot_number text not null,
  block_number text,
  survey_number text,
  property_identification_number text,
  property_area numeric(12,2) not null check (property_area > 0),
  property_ownership text not null,
  project_name text not null,
  project_type text not null,
  project_category text not null,
  project_cost numeric(14,2) not null check (project_cost >= 0),
  building_area numeric(12,2) not null default 0 check (building_area >= 0),
  project_description text not null,
  estimated_fee numeric(14,2),
  assessed_fee numeric(14,2),
  assessment_notes text,
  missing_requirements jsonb not null default '[]'::jsonb,
  status text not null default 'Submitted' check (
    status in (
      'Submitted',
      'Under Review',
      'Pending Requirements',
      'For Inspection',
      'For Assessment',
      'Approved',
      'Rejected',
      'Ready for Release',
      'Released'
    )
  ),
  admin_remarks text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_applications_reference_number on public.applications (reference_number);
create index if not exists idx_applications_status on public.applications (status);
create index if not exists idx_applications_created_at on public.applications (created_at desc);

drop trigger if exists trg_applications_updated_at on public.applications;
create trigger trg_applications_updated_at
before update on public.applications
for each row execute function public.set_updated_at();

-- 6. Application Documents
create table if not exists public.application_documents (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.applications(id) on delete cascade,
  document_type text not null,
  file_path text not null,
  original_filename text not null,
  file_size bigint,
  mime_type text,
  uploaded_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_application_documents_app_id on public.application_documents (application_id);

-- 7. Application Status History
create table if not exists public.application_status_history (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.applications(id) on delete cascade,
  previous_status text,
  new_status text not null,
  remarks text,
  updated_by uuid references public.profiles(id) on delete set null,
  updated_by_name text,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_status_history_app_id on public.application_status_history (application_id);

-- 8. Announcements
create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  content text not null,
  image_path text,
  is_published boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists trg_announcements_updated_at on public.announcements;
create trigger trg_announcements_updated_at
before update on public.announcements
for each row execute function public.set_updated_at();

-- 9. Zoning Map Layers (for future QGIS GeoJSON integration)
create table if not exists public.zoning_map_layers (
  id uuid primary key default gen_random_uuid(),
  layer_name text not null,
  classification_code text,
  color_hex text default '#2a6b4c',
  description text,
  data_path text,
  geojson_data jsonb,
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists trg_zoning_map_layers_updated_at on public.zoning_map_layers;
create trigger trg_zoning_map_layers_updated_at
before update on public.zoning_map_layers
for each row execute function public.set_updated_at();
