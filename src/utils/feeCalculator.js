import { DEFAULT_FEE_RULES, GENERAL_FEE_ITEMS, OTHER_FEES } from '../config/fees.js';

/**
 * Computes an estimated Locational Clearance / Zoning fee breakdown
 * strictly from configurable fee rules without silently guessing ambiguous thresholds.
 *
 * @param {object} params
 * @param {string} params.category - Project category name
 * @param {string} [params.baseCategoryForAlteration] - Base category when category is Alteration/Expansion
 * @param {number} params.projectCost - Estimated project cost (or affected cost for alterations) in PHP
 * @param {number} [params.buildingArea=0] - Building floor area in square meters
 * @param {boolean} [params.includeGeneralFees=true] - Whether to include general fixed/area schedule fees
 * @param {boolean} [params.includeUpLegalResearch=true] - Whether to include 1% UP Legal Research Fee
 * @param {Array} [params.rules=DEFAULT_FEE_RULES] - Configurable rule list (local or from Supabase)
 * @returns {object} Detailed fee breakdown, warnings, and total estimate
 */
export function calculateEstimatedFees({
  category,
  baseCategoryForAlteration = 'Single Residential Structure Attached or Detached',
  projectCost = 0,
  buildingArea = 0,
  includeGeneralFees = true,
  includeUpLegalResearch = true,
  rules = DEFAULT_FEE_RULES,
}) {
  const cost = Number(projectCost) || 0;
  const area = Number(buildingArea) || 0;
  const warnings = [];
  const lineItems = [];

  if (!category) {
    return {
      lineItems: [],
      subtotalLcFee: 0,
      upLegalResearchFee: 0,
      generalFeesTotal: 0,
      totalEstimate: 0,
      matchedRule: null,
      warnings: ['Please select a project category to estimate fees.'],
      hasAmbiguity: false,
    };
  }

  // Case 1: Zoning Certification (Other Certification)
  if (category === 'Zoning Certification (Other Certification)') {
    lineItems.push({
      label: 'Zoning Certification Fee',
      detail: 'Fixed reference schedule fee',
      amount: OTHER_FEES.zoningCertification,
    });
    return {
      lineItems,
      subtotalLcFee: OTHER_FEES.zoningCertification,
      upLegalResearchFee: 0,
      generalFeesTotal: 0,
      totalEstimate: OTHER_FEES.zoningCertification,
      matchedRule: { description: 'Zoning Certification: ₱500' },
      warnings: [
        'Confirm whether additional filing/processing fees apply for standalone Zoning Certification.',
      ],
      hasAmbiguity: false,
    };
  }

  // Determine effective category for rule matching
  const isAlteration = category === 'Alteration/Expansion';
  const effectiveCategory = isAlteration ? baseCategoryForAlteration : category;

  if (isAlteration) {
    warnings.push(
      'Alteration/Expansion applies to affected areas/cost only using the same schedule as the original application category. Enter only the affected cost and affected area.'
    );
  }

  const categoryRules = (rules || DEFAULT_FEE_RULES).filter(
    (r) => r.is_active !== false && r.project_category === effectiveCategory
  );

  // Match bracket carefully without silently resolving open boundary gaps
  const matchedRule = categoryRules.find((rule) => {
    const min = Number(rule.minimum_cost ?? 0);
    const max = rule.maximum_cost === null || rule.maximum_cost === undefined ? null : Number(rule.maximum_cost);
    const minOk = rule.min_inclusive === false ? cost > min : cost >= min;
    const maxOk = max === null ? true : rule.max_inclusive === false ? cost < max : cost <= max;
    return minOk && maxOk;
  });

  let lcFee = 0;
  let hasAmbiguity = false;

  if (!matchedRule) {
    hasAmbiguity = true;
    warnings.push(
      `The entered cost (₱${cost.toLocaleString('en-PH')}) falls on an ambiguous threshold wording in the initial schedule (e.g., "Below" vs "Over" without an explicit rule for the exact boundary). Please verify the exact bracket directly with the Municipal Zoning Office.`
    );
  } else {
    if (matchedRule.formula_type === 'fixed') {
      lcFee = Number(matchedRule.base_fee) || 0;
    } else if (matchedRule.formula_type === 'base_plus_excess_per_mille') {
      const threshold = Number(matchedRule.excess_threshold ?? matchedRule.minimum_cost ?? 0);
      const rate = Number(matchedRule.formula_value ?? 0.001);
      const excess = Math.max(0, cost - threshold);
      lcFee = (Number(matchedRule.base_fee) || 0) + excess * rate;
    } else {
      hasAmbiguity = true;
      warnings.push(
        `Unsupported or custom formula type ("${matchedRule.formula_type}") requires manual assessment by the Municipal Zoning Office.`
      );
    }

    lineItems.push({
      label: isAlteration
        ? `Locational Clearance Fee (${effectiveCategory} — Affected Scope)`
        : `Locational Clearance Fee (${effectiveCategory})`,
      detail: matchedRule.description || 'Schedule bracket',
      amount: lcFee,
    });
  }

  // UP Legal Research Fee: 1% of LC Fee
  let upLegalResearchFee = 0;
  if (includeUpLegalResearch && lcFee > 0) {
    upLegalResearchFee = lcFee * OTHER_FEES.upLegalResearchRate;
    lineItems.push({
      label: 'UP Legal Research Fee (1% of LC Fee)',
      detail: '1% of computed Locational Clearance Fee',
      amount: upLegalResearchFee,
    });
  }

  // General Fees (Application, Inspection, Filing, Building Area)
  let generalFeesTotal = 0;
  if (includeGeneralFees) {
    for (const item of GENERAL_FEE_ITEMS) {
      if (item.unit === 'fixed') {
        generalFeesTotal += item.amount;
        lineItems.push({
          label: item.label,
          detail: item.note,
          amount: item.amount,
        });
      } else if (item.unit === 'per_sqm') {
        const areaAmount = area > 0 ? area * item.amount : 0;
        generalFeesTotal += areaAmount;
        lineItems.push({
          label: `${item.label} (${area} sq.m. × ₱${item.amount.toFixed(2)})`,
          detail: item.note,
          amount: areaAmount,
        });
      }
    }
    warnings.push(
      'General fees (Application, Inspection, Filing, and ₱3.00/sq.m. Building Area Fee) are included for reference. Confirm with the Municipal Zoning Office which general fees apply alongside your category bracket.'
    );
  }

  const totalEstimate = lcFee + upLegalResearchFee + generalFeesTotal;

  return {
    lineItems,
    subtotalLcFee: lcFee,
    upLegalResearchFee,
    generalFeesTotal,
    totalEstimate,
    matchedRule: matchedRule || null,
    warnings,
    hasAmbiguity,
  };
}
