/**
 * Default configurable services catalog.
 * Unverified processing times and service fees intentionally remain placeholders
 * until confirmed by the Municipal Zoning Office of Tudela.
 */
export const DEFAULT_SERVICES = [
  {
    id: 'svc-locational-clearance',
    service_name: 'Zoning / Locational Clearance',
    slug: 'locational-clearance',
    description:
      'Required clearance verifying that a proposed building, structure, or land development conforms with the Municipal Zoning Ordinance and Comprehensive Land Use Plan.',
    requirements:
      'Notarized Application Form, Proof of Ownership, Barangay Clearance, MTO Official Receipt, Current Real Estate Tax Receipt/Tax Clearance, Bill of Materials, and Architectural Plans/Specifications.',
    fees_description:
      'Computed based on project category, project cost, building area, and applicable general fees. Subject to official assessment by the Municipal Zoning Office.',
    processing_time: '3-5 minutes',
    is_active: true,
    can_apply_online: true,
  },
  {
    id: 'svc-zoning-certification',
    service_name: 'Zoning Certification',
    slug: 'zoning-certification',
    description:
      'Official certification stating the current zoning classification of a specific parcel or property based on the municipal zoning map and records.',
    requirements:
      'Request/Application Form, Proof of Ownership or Tax Declaration, Vicinity/Location Plan, and Official Receipt. Additional documents may be requested upon verification.',
    fees_description: 'Initial reference fee: ₱500.00 (subject to official confirmation and assessment).',
    processing_time: '3-5 minutes',
    is_active: true,
    can_apply_online: true,
  },
  {
    id: 'svc-zoning-verification',
    service_name: 'Zoning Verification',
    slug: 'zoning-verification',
    description:
      'Verification of allowable land uses, setback rules, and zoning compliance status for proposed businesses, lot subdivisions, or property transactions.',
    requirements:
      'Lot/Survey information, Vicinity Map, and Identification/Authorization documents',
    fees_description: 'Free of charge.',
    processing_time: `3-5 minutes`,
    is_active: true,
    can_apply_online: true,
  },
  {
    id: 'svc-land-use-inquiry',
    service_name: 'Land-Use Inquiry',
    slug: 'land-use-inquiry',
    description:
      'Formal inquiry regarding land-use regulations, permitted or conditional uses, and development restrictions for a specific location in Tudela.',
    requirements:
      'Written inquiry details, Property Location/Barangay, and Vicinity Map if available',
    fees_description: 'Free of charge.',
    processing_time: '3-5 minutes',
    is_active: true,
    can_apply_online: true,
  },
  {
    id: 'svc-zoning-map-request',
    service_name: 'Zoning Map Request',
    slug: 'zoning-map-request',
    description:
      'Request for official zoning map extracts or land-use reference maps for planning, research, or project preparation purposes.',
    requirements:
      'Written request specifying purpose and target area/barangay — subject to office confirmation',
    fees_description: 'Fee depends on the requested map.',
    processing_time: '3-5 minutes',
    is_active: true,
    can_apply_online: false,
  },
  {
    id: 'svc-development-project-inquiry',
    service_name: 'Development Project Inquiry',
    slug: 'development-project-inquiry',
    description:
      'Pre-application consultation and regulatory inquiry for commercial, industrial, institutional, or multi-unit residential development projects.',
    requirements:
      'Project concept brief, Site Location/Vicinity Map, and Preliminary Site Plan',
    fees_description: 'Free of charge.',
    processing_time: '3-5 minutes',
    is_active: true,
    can_apply_online: true,
  },
];
