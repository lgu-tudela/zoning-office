
/**
 * Configurable Zoning & Locational Clearance Fee Schedule.
 *
 * IMPORTANT:
 * - Based strictly on the initial fee schedule document provided for LGU Tudela.
 * - Ambiguous boundary wording is preserved and requires office verification.
 * - All rules can be overridden dynamically from Supabase `fee_rules`.
 */

// ==========================================
// GENERAL SCHEDULE FEES
// ==========================================

export const GENERAL_FEE_ITEMS = [
  {
    key: 'application_fee',
    label: 'Application Fee',
    amount: 100,
    unit: 'fixed',
    note: 'General schedule fee',
  },
  {
    key: 'inspection_fee',
    label: 'Inspection Fee',
    amount: 150,
    unit: 'fixed',
    note: 'General schedule fee',
  },
  {
    key: 'filing_fee',
    label: 'Filing Fee',
    amount: 100,
    unit: 'fixed',
    note: 'General schedule fee',
  },
  {
    key: 'building_area_fee',
    label: 'Building Area Fee',
    amount: 3,
    unit: 'per_sqm',
    note: '₱3.00 per square meter (confirm applicability with Zoning Office)',
  },
];

// ==========================================
// OTHER FEES
// ==========================================

export const OTHER_FEES = {
  zoningCertification: 500,
  upLegalResearchRate: 0.01, // 1% of LC Fee
};

// ==========================================
// ESTIMATED PROJECT COST MULTIPLIER
// ==========================================

/**
 * Default construction cost multiplier per square meter.
 * This remains the default value when using the checkbox.
 */
export const ESTIMATED_COST_PER_SQM = 15000;

/**
 * Computes estimated project cost using building area
 * multiplied by the selected cost multiplier.
 *
 * @param {number|string} buildingArea - Building area in square meters.
 * @param {number|string} multiplier - Cost per square meter.
 * Defaults to ₱15,000.
 *
 * Example:
 * estimatedProjectCostFromArea(32)
 * Result: 480000
 *
 * estimatedProjectCostFromArea(32, 12000)
 * Result: 384000
 */
export function estimatedProjectCostFromArea(
  buildingArea,
  multiplier = ESTIMATED_COST_PER_SQM
) {
  const area = Number(buildingArea) || 0;
  const costMultiplier = Number(multiplier);

  if (area < 0 || costMultiplier < 0 || !Number.isFinite(costMultiplier)) {
    return 0;
  }

  return area * costMultiplier;
}

// ==========================================
// DEFAULT FEE RULES
// ==========================================

/**
 * Formula types:
 * - 'fixed': flat base_fee
 * - 'base_plus_excess_per_mille':
 *   base_fee + 0.001 * (cost - excess_threshold)
 *
 * Note: 1/10 of 1% = 0.1% = 0.001
 */

export const DEFAULT_FEE_RULES = [
  // ------------------------------------------
  // 1. SINGLE RESIDENTIAL STRUCTURE
  // ------------------------------------------

  {
    id: 'res-1',
    project_category: 'Single Residential Structure Attached or Detached',
    minimum_cost: 0,
    maximum_cost: 100000,
    min_inclusive: true,
    max_inclusive: true,
    base_fee: 200,
    formula_type: 'fixed',
    formula_value: 0,
    excess_threshold: 0,
    description: '₱100,000 and below: ₱200',
    is_active: true,
  },
  {
    id: 'res-2',
    project_category: 'Single Residential Structure Attached or Detached',
    minimum_cost: 100000,
    maximum_cost: 200000,
    min_inclusive: false,
    max_inclusive: true,
    base_fee: 400,
    formula_type: 'fixed',
    formula_value: 0,
    excess_threshold: 0,
    description: 'Over ₱100,000 to ₱200,000: ₱400',
    is_active: true,
  },
  {
    id: 'res-3',
    project_category: 'Single Residential Structure Attached or Detached',
    minimum_cost: 200000,
    maximum_cost: null,
    min_inclusive: false,
    max_inclusive: true,
    base_fee: 500,
    formula_type: 'base_plus_excess_per_mille',
    formula_value: 0.001,
    excess_threshold: 200000,
    description: 'Over ₱200,000: ₱500 + 1/10 of 1% of excess over ₱200,000',
    is_active: true,
  },

  // ------------------------------------------
  // 2. APARTMENTS / TOWNHOUSES
  // ------------------------------------------

  {
    id: 'apt-1',
    project_category: 'Apartments/Townhouses',
    minimum_cost: 0,
    maximum_cost: 500000,
    min_inclusive: true,
    max_inclusive: true,
    base_fee: 1000,
    formula_type: 'fixed',
    formula_value: 0,
    excess_threshold: 0,
    description: '₱500,000 and below: ₱1,000',
    is_active: true,
  },
  {
    id: 'apt-2',
    project_category: 'Apartments/Townhouses',
    minimum_cost: 500000,
    maximum_cost: 2000000,
    min_inclusive: false,
    max_inclusive: true,
    base_fee: 1500,
    formula_type: 'fixed',
    formula_value: 0,
    excess_threshold: 0,
    description: 'Over ₱500,000 to ₱2 Million: ₱1,500',
    is_active: true,
  },
  {
    id: 'apt-3',
    project_category: 'Apartments/Townhouses',
    minimum_cost: 2000000,
    maximum_cost: null,
    min_inclusive: false,
    max_inclusive: true,
    base_fee: 2500,
    formula_type: 'base_plus_excess_per_mille',
    formula_value: 0.001,
    excess_threshold: 2000000,
    description: 'Over ₱2 Million: ₱2,500 + 1/10 of 1% of excess over ₱2 Million',
    is_active: true,
  },

  // ------------------------------------------
  // 3. DORMITORIES
  // ------------------------------------------

  {
    id: 'dorm-1',
    project_category: 'Dormitories',
    minimum_cost: 0,
    maximum_cost: 2000000,
    min_inclusive: true,
    max_inclusive: true,
    base_fee: 2500,
    formula_type: 'fixed',
    formula_value: 0,
    excess_threshold: 0,
    description: '₱2 Million and below: ₱2,500',
    is_active: true,
  },
  {
    id: 'dorm-2',
    project_category: 'Dormitories',
    minimum_cost: 2000000,
    maximum_cost: null,
    min_inclusive: false,
    max_inclusive: true,
    base_fee: 2500,
    formula_type: 'base_plus_excess_per_mille',
    formula_value: 0.001,
    excess_threshold: 2000000,
    description: 'Over ₱2 Million: ₱2,500 + 1/10 of 1% of excess over ₱2 Million',
    is_active: true,
  },

  // ------------------------------------------
  // 4. INSTITUTIONAL
  // ------------------------------------------

  {
    id: 'inst-1',
    project_category: 'Institutional',
    minimum_cost: 0,
    maximum_cost: 2000000,
    min_inclusive: true,
    max_inclusive: false,
    base_fee: 2000,
    formula_type: 'fixed',
    formula_value: 0,
    excess_threshold: 0,
    description: 'Below ₱2 Million: ₱2,000',
    is_active: true,
  },
  {
    id: 'inst-2',
    project_category: 'Institutional',
    minimum_cost: 2000000,
    maximum_cost: null,
    min_inclusive: false,
    max_inclusive: true,
    base_fee: 2000,
    formula_type: 'base_plus_excess_per_mille',
    formula_value: 0.001,
    excess_threshold: 2000000,
    description: 'Over ₱2 Million: ₱2,000 + 1/10 of 1% of excess over ₱2 Million',
    is_active: true,
  },

  // ------------------------------------------
  // 5. COMMERCIAL, INDUSTRIAL AND AGR-INDUSTRIAL
  // ------------------------------------------

  {
    id: 'comm-1',
    project_category: 'Commercial, Industrial and Agr-Industrial',
    minimum_cost: 0,
    maximum_cost: 100000,
    min_inclusive: true,
    max_inclusive: false,
    base_fee: 1000,
    formula_type: 'fixed',
    formula_value: 0,
    excess_threshold: 0,
    description: 'Below ₱100,000: ₱1,000',
    is_active: true,
  },
  {
    id: 'comm-2',
    project_category: 'Commercial, Industrial and Agr-Industrial',
    minimum_cost: 100000,
    maximum_cost: 500000,
    min_inclusive: false,
    max_inclusive: true,
    base_fee: 1500,
    formula_type: 'fixed',
    formula_value: 0,
    excess_threshold: 0,
    description: 'Over ₱100,000 to ₱500,000: ₱1,500',
    is_active: true,
  },
  {
    id: 'comm-3',
    project_category: 'Commercial, Industrial and Agr-Industrial',
    minimum_cost: 500000,
    maximum_cost: 1000000,
    min_inclusive: false,
    max_inclusive: true,
    base_fee: 2000,
    formula_type: 'fixed',
    formula_value: 0,
    excess_threshold: 0,
    description: 'Over ₱500,000 to ₱1 Million: ₱2,000',
    is_active: true,
  },
  {
    id: 'comm-4',
    project_category: 'Commercial, Industrial and Agr-Industrial',
    minimum_cost: 1000000,
    maximum_cost: 2000000,
    min_inclusive: false,
    max_inclusive: true,
    base_fee: 3000,
    formula_type: 'fixed',
    formula_value: 0,
    excess_threshold: 0,
    description: 'Over ₱1 Million to ₱2 Million: ₱3,000',
    is_active: true,
  },
  {
    id: 'comm-5',
    project_category: 'Commercial, Industrial and Agr-Industrial',
    minimum_cost: 2000000,
    maximum_cost: null,
    min_inclusive: false,
    max_inclusive: true,
    base_fee: 5000,
    formula_type: 'base_plus_excess_per_mille',
    formula_value: 0.001,
    excess_threshold: 2000000,
    description: 'Over ₱2 Million: ₱5,000 + 1/10 of 1% of cost in excess of ₱2 Million',
    is_active: true,
  },

  // ------------------------------------------
  // 6. SPECIAL USES / SPECIAL PROJECTS
  // ------------------------------------------

  {
    id: 'spec-1',
    project_category: 'Special Uses/Special Projects',
    minimum_cost: 0,
    maximum_cost: 2000000,
    min_inclusive: true,
    max_inclusive: false,
    base_fee: 5000,
    formula_type: 'fixed',
    formula_value: 0,
    excess_threshold: 0,
    description: 'Below ₱2 Million: ₱5,000',
    is_active: true,
  },
  {
    id: 'spec-2',
    project_category: 'Special Uses/Special Projects',
    minimum_cost: 2000000,
    maximum_cost: null,
    min_inclusive: false,
    max_inclusive: true,
    base_fee: 5000,
    formula_type: 'base_plus_excess_per_mille',
    formula_value: 0.001,
    excess_threshold: 2000000,
    description: 'Over ₱2 Million: ₱5,000 + 1/10 of 1% of cost in excess of ₱2 Million',
    is_active: true,
  },
];

// ==========================================
// PROJECT CATEGORIES
// ==========================================

export const PROJECT_CATEGORIES = [
  'Single Residential Structure Attached or Detached',
  'Apartments/Townhouses',
  'Dormitories',
  'Institutional',
  'Commercial, Industrial and Agr-Industrial',
  'Special Uses/Special Projects',
  'Alteration/Expansion',
  'Zoning Certification (Other Certification)',
];
