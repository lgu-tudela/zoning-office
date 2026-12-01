-- ============================================================================
-- Optional Initial Seed Data for Services, Fee Rules, and Requirements
-- Run after schema.sql and policies.sql if you want the database pre-populated.
-- ============================================================================

insert into public.services (service_name, slug, description, requirements, fees_description, processing_time, can_apply_online, is_active)
values
  (
    'Zoning / Locational Clearance',
    'locational-clearance',
    'Required clearance verifying that a proposed building, structure, or land development conforms with the Municipal Zoning Ordinance and Comprehensive Land Use Plan.',
    'Notarized Application Form, Proof of Ownership, Barangay Clearance, MTO Official Receipt, Current Real Estate Tax Receipt/Tax Clearance, Bill of Materials, and Architectural Plans/Specifications.',
    'Computed based on project category, project cost, building area, and applicable general fees. Subject to official assessment by the Municipal Zoning Office.',
    '3-5 minutes',
    true,
    true
  ),
  (
    'Zoning Certification',
    'zoning-certification',
    'Official certification stating the current zoning classification of a specific parcel or property based on the municipal zoning map and records.',
    'Request/Application Form, Proof of Ownership or Tax Declaration, Vicinity/Location Plan, and Official Receipt.',
    'Initial reference fee: ₱500.00 (subject to official confirmation and assessment).',
    '3-5 minutes',
    true,
    true
  ),
  (
    'Zoning Verification',
    'zoning-verification',
    'Verification of allowable land uses, setback rules, and zoning compliance status for proposed businesses, lot subdivisions, or property transactions.',
    'Lot/Survey information, Vicinity Map, and Identification/Authorization documents',
    'Free of charge.',
    '3-5 minutes',
    true,
    true
  ),
  (
    'Land-Use Inquiry',
    'land-use-inquiry',
    'Formal inquiry regarding land-use regulations, permitted or conditional uses, and development restrictions for a specific location in Tudela.',
    'Written inquiry details, Property Location/Barangay, and Vicinity Map if available',
    'Free of charge.',
    '3-5 minutes',
    true,
    true
  ),
  (
    'Zoning Map Request',
    'zoning-map-request',
    'Request for official zoning map extracts or land-use reference maps for planning, research, or project preparation purposes.',
    'Written request specifying purpose and target area/barangay',
    'Fee depends on the requested map.',
    '3-5 minutes',
    false,
    true
  ),
  (
    'Development Project Inquiry',
    'development-project-inquiry',
    'Pre-application consultation and regulatory inquiry for commercial, industrial, institutional, or multi-unit residential development projects.',
    'Project concept brief, Site Location/Vicinity Map, and Preliminary Site Plan',
    'Free of charge.',
    '3-5 minutes',
    true,
    true
  )
on conflict (slug) do nothing;

-- Keep fee notes in sync if these services were already seeded
update public.services
set fees_description = 'Free of charge.'
where slug in ('zoning-verification', 'land-use-inquiry', 'development-project-inquiry');

update public.services
set fees_description = 'Fee depends on the requested map.'
where slug = 'zoning-map-request';

insert into public.fee_rules (project_category, minimum_cost, maximum_cost, min_inclusive, max_inclusive, base_fee, formula_type, formula_value, excess_threshold, description)
values
  ('Single Residential Structure Attached or Detached', 0, 100000, true, true, 200, 'fixed', 0, 0, '₱100,000 and below: ₱200'),
  ('Single Residential Structure Attached or Detached', 100000, 200000, false, true, 400, 'fixed', 0, 0, 'Over ₱100,000 to ₱200,000: ₱400'),
  ('Single Residential Structure Attached or Detached', 200000, null, false, true, 500, 'base_plus_excess_per_mille', 0.001, 200000, 'Over ₱200,000: ₱500 + 1/10 of 1% of excess over ₱200,000'),
  ('Apartments/Townhouses', 0, 500000, true, true, 1000, 'fixed', 0, 0, '₱500,000 and below: ₱1,000'),
  ('Apartments/Townhouses', 500000, 2000000, false, true, 1500, 'fixed', 0, 0, 'Over ₱500,000 to ₱2 Million: ₱1,500'),
  ('Apartments/Townhouses', 2000000, null, false, true, 2500, 'base_plus_excess_per_mille', 0.001, 2000000, 'Over ₱2 Million: ₱2,500 + 1/10 of 1% of excess over ₱2 Million'),
  ('Dormitories', 0, 2000000, true, true, 2500, 'fixed', 0, 0, '₱2 Million and below: ₱2,500'),
  ('Dormitories', 2000000, null, false, true, 2500, 'base_plus_excess_per_mille', 0.001, 2000000, 'Over ₱2 Million: ₱2,500 + 1/10 of 1% of excess over ₱2 Million'),
  ('Institutional', 0, 2000000, true, false, 2000, 'fixed', 0, 0, 'Below ₱2 Million: ₱2,000'),
  ('Institutional', 2000000, null, false, true, 2000, 'base_plus_excess_per_mille', 0.001, 2000000, 'Over ₱2 Million: ₱2,000 + 1/10 of 1% of excess over ₱2 Million'),
  ('Commercial, Industrial and Agr-Industrial', 0, 100000, true, false, 1000, 'fixed', 0, 0, 'Below ₱100,000: ₱1,000'),
  ('Commercial, Industrial and Agr-Industrial', 100000, 500000, false, true, 1500, 'fixed', 0, 0, 'Over ₱100,000 to ₱500,000: ₱1,500'),
  ('Commercial, Industrial and Agr-Industrial', 500000, 1000000, false, true, 2000, 'fixed', 0, 0, 'Over ₱500,000 to ₱1 Million: ₱2,000'),
  ('Commercial, Industrial and Agr-Industrial', 1000000, 2000000, false, true, 3000, 'fixed', 0, 0, 'Over ₱1 Million to ₱2 Million: ₱3,000'),
  ('Commercial, Industrial and Agr-Industrial', 2000000, null, false, true, 5000, 'base_plus_excess_per_mille', 0.001, 2000000, 'Over ₱2 Million: ₱5,000 + 1/10 of 1% of cost in excess of ₱2 Million'),
  ('Special Uses/Special Projects', 0, 2000000, true, false, 5000, 'fixed', 0, 0, 'Below ₱2 Million: ₱5,000'),
  ('Special Uses/Special Projects', 2000000, null, false, true, 5000, 'base_plus_excess_per_mille', 0.001, 2000000, 'Over ₱2 Million: ₱5,000 + 1/10 of 1% of cost in excess of ₱2 Million');
