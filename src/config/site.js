/**
 * Centralized LGU & Municipal Zoning Office site configuration.
 * All official details below use editable placeholders until verified
 * and supplied by the Local Government Unit of Tudela, Misamis Occidental.
 */
export const SITE_CONFIG = {
  officeName: 'Municipal Zoning Office',
  lguName: 'Local Government Unit of Tudela',
  province: 'Misamis Occidental, Philippines',
  portalTitle: 'Municipal Zoning Services Portal',
  shortTagline:
    'Official digital portal placeholder for zoning information, clearance applications, and land-use services.',
  officeDescriptionPlaceholder:
    'The Municipal Zoning Office of the Local Government Unit of Tudela, Misamis Occidental, headed by the Municipal Zoning Administrator, is the primary regulatory arm responsible for enforcing the municipality’s Comprehensive Land Use Plan (CLUP) and Zoning Ordinance. The office ensures that all physical developments, land uses, and structural constructions across Tudela’s 33 barangays align with sustainable urban planning, environmental safety, and municipal growth standards.',
  mandatePlaceholder:
    'Pursuant to Republic Act No. 7160, DHSUD guidelines, and Municipal Ordinance No. 22-15 (approved November 13, 2024), the Municipal Zoning Office of LGU Tudela, Misamis Occidental enforces the municipalitys Comprehensive Land Use Plan (CLUP)—adopted via SB Resolution No. 22-277 (September 26, 2022) and approved by the Sangguniang Panlalawigan under SP Resolution No. 01-2025 (January 14, 2025). Led by the Municipal Zoning Administrator, the office regulates land use across all 33 barangays by issuing Locational Clearances and Zoning Certifications, conducting site inspections, verifying permit compliance, and enforcing zoning laws alongside the MPDO and Sangguniang Bayan.',
  addressPlaceholder: 'Municipal Hall Building, Tudela, Misamis Occidental 7202',
  googleMapsUrl: 'https://maps.app.goo.gl/nwjg4NuP6VtNEsJB6',
  contactNumberPlaceholder: '(088) XXX-XXXX / +63 9XX-XXX-XXXX',
  emailPlaceholder: 'quitorianoarchimedez@gmail.com',
  officeHoursPlaceholder: 'Monday – Friday, 8:00 AM – 5:00 PM (Excluding Holidays)',
  mapCenterPlaceholder: {
    // Approximate general center for Tudela, Misamis Occidental for initial map viewport only
    lat: 8.2414,
    lng: 123.8442,
    zoom: 13,
    note: 'Viewport centered on Tudela, Misamis Occidental area. Official municipal boundary and parcel GIS coordinates must be supplied via QGIS GeoJSON.',
  },
  personnelPlaceholders: [
    {
      role: 'Zoning Administrator / Officer',
      name: 'Archimedez Quitoriano',
      details: 'Oversees zoning compliance, locational clearance evaluation, and land-use enforcement.',
    },
    {
      role: 'IT Specialist',
      name: 'Kristel Anne P. Bation',
      details: 'Conducts site inspections, lot verification, and preliminary document review.',
    },
    {
      role: 'GIS Specilist',
      name: 'Daryl M. Verano',
      details: 'Handles application intake, official receipt verification, and clearance release.',
    },
  ],
  legalDisclaimers: {
    applicationSubmission:
      'Online submission of an application and supporting documents does not automatically constitute approval or issuance of a Zoning/Locational Clearance. All applications undergo official verification, inspection, and assessment by the Municipal Zoning Office.',
    feeEstimate:
      'Fees displayed are estimates based on the available fee schedule. Final fees are subject to verification and assessment by the Municipal Zoning Office.',
    zoningMap:
      'Displayed zoning layers and boundaries are placeholders for demonstration and development only. Official zoning classifications must be verified directly with the Municipal Zoning Office and officially adopted QGIS/CLUP GIS datasets.',
  },
};

export const APPLICATION_STATUSES = [
  'Submitted',
  'Under Review',
  'Pending Requirements',
  'For Inspection',
  'For Assessment',
  'Approved',
  'Rejected',
  'Ready for Release',
  'Released',
];

export const DOCUMENT_TYPES = [
  { key: 'application_form', label: 'Notarized Application Form', required: true },
  { key: 'proof_of_ownership', label: 'Proof of Ownership (Title / Deed / Tax Dec / Lease)', required: true },
  { key: 'barangay_clearance', label: 'Barangay Clearance', required: true },
  { key: 'real_estate_tax_receipt', label: 'Current Real Estate Tax Receipt / Tax Clearance', required: true },
  { key: 'bill_of_materials', label: 'Bill of Materials', required: true },
  { key: 'architectural_plans', label: 'Architectural Plans and Specifications', required: true },
  { key: 'other_supporting_documents', label: 'Other Supporting Documents', required: false },
];

export const PLACEHOLDER_ANNOUNCEMENTS = [
  {
    id: 'placeholder-1',
    title: 'Online Zoning Services Portal Pilot Launch',
    content:
      'Official advisories, public notices, and application schedules from the Municipal Zoning Office of LGU Tudela will appear here once published by authorized office staff.',
    published_at: null,
    is_published: true,
    isPlaceholder: true,
  },
  {
    id: 'placeholder-2',
    title: 'Verification of Documentary Requirements',
    content:
      'Applicants are advised to review the Zoning/Locational Clearance requirements checklist prior to submitting documents online or visiting the Municipal Zoning Office.',
    published_at: null,
    is_published: true,
    isPlaceholder: true,
  },
];
