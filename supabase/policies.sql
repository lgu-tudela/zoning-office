-- ============================================================================
-- Municipal Zoning Services Portal (LGU Tudela, Misamis Occidental)
-- Row Level Security (RLS), Storage Policies, and Secure RPC Functions
-- ============================================================================

-- Helper functions for RBAC checks (SECURITY DEFINER avoids recursive RLS reads)
create or replace function public.is_zoning_staff()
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
      and is_active = true
      and role in ('Administrator', 'Zoning Staff')
  );
$$;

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
      and is_active = true
      and role = 'Administrator'
  );
$$;

-- Enable RLS on every table
alter table public.profiles enable row level security;
alter table public.services enable row level security;
alter table public.requirements enable row level security;
alter table public.fee_rules enable row level security;
alter table public.applications enable row level security;
alter table public.application_documents enable row level security;
alter table public.application_status_history enable row level security;
alter table public.announcements enable row level security;
alter table public.zoning_map_layers enable row level security;

-- ----------------------------------------------------------------------------
-- PROFILES (Staff accounts only; never publicly readable or self-assignable)
-- ----------------------------------------------------------------------------
drop policy if exists "Staff can read own profile" on public.profiles;
create policy "Staff can read own profile"
on public.profiles for select
to authenticated
using (id = auth.uid() or public.is_admin());

drop policy if exists "Only admins can insert profiles" on public.profiles;
create policy "Only admins can insert profiles"
on public.profiles for insert
to authenticated
with check (public.is_admin());

drop policy if exists "Only admins can update profiles" on public.profiles;
create policy "Only admins can update profiles"
on public.profiles for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "Only admins can delete profiles" on public.profiles;
create policy "Only admins can delete profiles"
on public.profiles for delete
to authenticated
using (public.is_admin());

-- ----------------------------------------------------------------------------
-- PUBLIC REFERENCE TABLES (Read-only for public; staff/admin write access)
-- ----------------------------------------------------------------------------
drop policy if exists "Public reads active services" on public.services;
create policy "Public reads active services"
on public.services for select
using (is_active = true or public.is_zoning_staff());

drop policy if exists "Staff manages services" on public.services;
create policy "Staff manages services"
on public.services for all
to authenticated
using (public.is_zoning_staff())
with check (public.is_zoning_staff());

drop policy if exists "Public reads active requirements" on public.requirements;
create policy "Public reads active requirements"
on public.requirements for select
using (is_active = true or public.is_zoning_staff());

drop policy if exists "Staff manages requirements" on public.requirements;
create policy "Staff manages requirements"
on public.requirements for all
to authenticated
using (public.is_zoning_staff())
with check (public.is_zoning_staff());

drop policy if exists "Public reads active fee rules" on public.fee_rules;
create policy "Public reads active fee rules"
on public.fee_rules for select
using (is_active = true or public.is_zoning_staff());

drop policy if exists "Only admins manage fee rules" on public.fee_rules;
create policy "Only admins manage fee rules"
on public.fee_rules for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "Public reads published announcements" on public.announcements;
create policy "Public reads published announcements"
on public.announcements for select
using (is_published = true or public.is_zoning_staff());

drop policy if exists "Staff manages announcements" on public.announcements;
create policy "Staff manages announcements"
on public.announcements for all
to authenticated
using (public.is_zoning_staff())
with check (public.is_zoning_staff());

drop policy if exists "Public reads active map layers" on public.zoning_map_layers;
create policy "Public reads active map layers"
on public.zoning_map_layers for select
using (is_active = true or public.is_zoning_staff());

drop policy if exists "Staff manages map layers" on public.zoning_map_layers;
create policy "Staff manages map layers"
on public.zoning_map_layers for all
to authenticated
using (public.is_zoning_staff())
with check (public.is_zoning_staff());

-- ----------------------------------------------------------------------------
-- APPLICATIONS, DOCUMENTS & HISTORY (Strictly private; staff-only SELECT)
-- Public submits and tracks via SECURITY DEFINER RPC functions below.
-- ----------------------------------------------------------------------------
drop policy if exists "Staff reads applications" on public.applications;
create policy "Staff reads applications"
on public.applications for select
to authenticated
using (public.is_zoning_staff());

drop policy if exists "Staff updates applications" on public.applications;
create policy "Staff updates applications"
on public.applications for update
to authenticated
using (public.is_zoning_staff())
with check (public.is_zoning_staff());

drop policy if exists "Staff reads application documents" on public.application_documents;
create policy "Staff reads application documents"
on public.application_documents for select
to authenticated
using (public.is_zoning_staff());

drop policy if exists "Staff reads status history" on public.application_status_history;
create policy "Staff reads status history"
on public.application_status_history for select
to authenticated
using (public.is_zoning_staff());

drop policy if exists "Staff inserts status history" on public.application_status_history;
create policy "Staff inserts status history"
on public.application_status_history for insert
to authenticated
with check (public.is_zoning_staff());

-- ----------------------------------------------------------------------------
-- SECURE PUBLIC RPC FUNCTIONS
-- ----------------------------------------------------------------------------

-- 1. Submit application without granting anon SELECT on applications table
create or replace function public.submit_zoning_application(
  p_reference_number text,
  p_applicant_name text,
  p_contact_number text,
  p_email text,
  p_address text,
  p_property_location text,
  p_barangay text,
  p_lot_number text,
  p_block_number text,
  p_survey_number text,
  p_property_identification_number text,
  p_property_area numeric,
  p_property_ownership text,
  p_project_name text,
  p_project_type text,
  p_project_category text,
  p_project_cost numeric,
  p_building_area numeric,
  p_project_description text,
  p_estimated_fee numeric,
  p_documents jsonb default '[]'::jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_app_id uuid;
  v_doc jsonb;
begin
  if coalesce(trim(p_applicant_name), '') = '' or coalesce(trim(p_email), '') = '' then
    raise exception 'Applicant name and email are required.';
  end if;

  insert into public.applications (
    reference_number,
    applicant_name,
    contact_number,
    email,
    address,
    property_location,
    barangay,
    lot_number,
    block_number,
    survey_number,
    property_identification_number,
    property_area,
    property_ownership,
    project_name,
    project_type,
    project_category,
    project_cost,
    building_area,
    project_description,
    estimated_fee,
    status
  )
  values (
    trim(p_reference_number),
    trim(p_applicant_name),
    trim(p_contact_number),
    lower(trim(p_email)),
    trim(p_address),
    trim(p_property_location),
    trim(p_barangay),
    trim(p_lot_number),
    nullif(trim(coalesce(p_block_number, '')), ''),
    nullif(trim(coalesce(p_survey_number, '')), ''),
    nullif(trim(coalesce(p_property_identification_number, '')), ''),
    p_property_area,
    trim(p_property_ownership),
    trim(p_project_name),
    trim(p_project_type),
    trim(p_project_category),
    p_project_cost,
    coalesce(p_building_area, 0),
    trim(p_project_description),
    p_estimated_fee,
    'Submitted'
  )
  returning id into v_app_id;

  insert into public.application_status_history (
    application_id,
    previous_status,
    new_status,
    remarks,
    updated_by_name
  )
  values (
    v_app_id,
    null,
    'Submitted',
    'Application submitted via Online Portal.',
    'Online Portal'
  );

  if jsonb_typeof(p_documents) = 'array' then
    for v_doc in select * from jsonb_array_elements(p_documents)
    loop
      insert into public.application_documents (
        application_id,
        document_type,
        file_path,
        original_filename,
        file_size,
        mime_type
      )
      values (
        v_app_id,
        coalesce(v_doc->>'document_type', 'other_supporting_documents'),
        v_doc->>'file_path',
        v_doc->>'original_filename',
        nullif(v_doc->>'file_size', '')::bigint,
        v_doc->>'mime_type'
      );
    end loop;
  end if;

  return jsonb_build_object(
    'id', v_app_id,
    'reference_number', trim(p_reference_number),
    'status', 'Submitted'
  );
end;
$$;

grant execute on function public.submit_zoning_application(
  text, text, text, text, text, text, text, text, text, text, text,
  numeric, text, text, text, text, numeric, numeric, text, numeric, jsonb
) to anon, authenticated;

-- 2. Track application securely by requiring BOTH reference number and applicant email
--    Returns non-sensitive status metadata only (no PII or document links exposed).
create or replace function public.track_application(
  p_reference_number text,
  p_email text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_app record;
  v_history jsonb;
begin
  select
    id,
    reference_number,
    project_type,
    project_category,
    project_name,
    barangay,
    status,
    admin_remarks,
    missing_requirements,
    created_at,
    updated_at
  into v_app
  from public.applications
  where upper(reference_number) = upper(trim(p_reference_number))
    and lower(email) = lower(trim(p_email))
  limit 1;

  if not found then
    return null;
  end if;

  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'previous_status', previous_status,
        'new_status', new_status,
        'remarks', remarks,
        'created_at', created_at
      )
      order by created_at asc
    ),
    '[]'::jsonb
  )
  into v_history
  from public.application_status_history
  where application_id = v_app.id;

  return jsonb_build_object(
    'reference_number', v_app.reference_number,
    'project_type', v_app.project_type,
    'project_category', v_app.project_category,
    'project_name', v_app.project_name,
    'barangay', v_app.barangay,
    'status', v_app.status,
    'admin_remarks', v_app.admin_remarks,
    'missing_requirements', coalesce(v_app.missing_requirements, '[]'::jsonb),
    'created_at', v_app.created_at,
    'updated_at', v_app.updated_at,
    'history', v_history
  );
end;
$$;

grant execute on function public.track_application(text, text) to anon, authenticated;

-- ----------------------------------------------------------------------------
-- SUPABASE STORAGE BUCKET & POLICIES (Private Bucket for Application Files)
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'application-documents',
  'application-documents',
  false,
  10485760,
  array['application/pdf', 'image/jpeg', 'image/png']
)
on conflict (id) do nothing;

-- Public applicants may upload files ONLY into folders prefixed with TUD-ZNG-
drop policy if exists "Public uploads application documents" on storage.objects;
create policy "Public uploads application documents"
on storage.objects for insert
to anon, authenticated
with check (
  bucket_id = 'application-documents'
  and name like 'TUD-ZNG-%'
);

-- Only authenticated Zoning Staff / Admins can view or download stored documents
drop policy if exists "Staff reads application storage documents" on storage.objects;
create policy "Staff reads application storage documents"
on storage.objects for select
to authenticated
using (
  bucket_id = 'application-documents'
  and public.is_zoning_staff()
);
