import React, { useEffect, useMemo, useState } from 'react';
import { Calculator, AlertTriangle, Info } from 'lucide-react';
import Card from '../components/common/Card';
import FormInput from '../components/common/FormInput';
import {
  DEFAULT_FEE_RULES,
  ESTIMATED_COST_PER_SQM,
  estimatedProjectCostFromArea,
  GENERAL_FEE_ITEMS,
  OTHER_FEES,
  PROJECT_CATEGORIES,
} from '../config/fees';
import { SITE_CONFIG } from '../config/site';
import { fetchActiveFeeRules } from '../services/feeService';
import { calculateEstimatedFees } from '../utils/feeCalculator';
import { formatPHP } from '../utils/formatters';

const BASE_ALTERATION_CATEGORIES = PROJECT_CATEGORIES.filter(
  (c) => c !== 'Alteration/Expansion' && c !== 'Zoning Certification (Other Certification)'
);

export default function Fees() {
  const [rules, setRules] = useState(DEFAULT_FEE_RULES);
  const [category, setCategory] = useState(PROJECT_CATEGORIES[0]);
  const [baseCategoryForAlteration, setBaseCategoryForAlteration] = useState(
    BASE_ALTERATION_CATEGORIES[0]
  );
  const [buildingArea, setBuildingArea] = useState('80');
  const projectCost = estimatedProjectCostFromArea(buildingArea);
  const [includeGeneralFees, setIncludeGeneralFees] = useState(true);
  const [includeUpLegalResearch, setIncludeUpLegalResearch] = useState(true);

  useEffect(() => {
    fetchActiveFeeRules().then(setRules);
  }, []);

  const estimate = useMemo(
    () =>
      calculateEstimatedFees({
        category,
        baseCategoryForAlteration,
        projectCost,
        buildingArea: Number(buildingArea || 0),
        includeGeneralFees,
        includeUpLegalResearch,
        rules,
      }),
    [
      category,
      baseCategoryForAlteration,
      projectCost,
      buildingArea,
      includeGeneralFees,
      includeUpLegalResearch,
      rules,
    ]
  );

  // Group schedule rules by category for clear reference tables
  const groupedSchedule = useMemo(() => {
    const map = new Map();
    (rules || DEFAULT_FEE_RULES).forEach((rule) => {
      if (!map.has(rule.project_category)) {
        map.set(rule.project_category, []);
      }
      map.get(rule.project_category).push(rule);
    });
    return Array.from(map.entries());
  }, [rules]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <header className="max-w-3xl space-y-2">
        <h1 className="text-3xl font-extrabold text-slate-900">
          Zoning Clearance Fees &amp; Computation
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          Reference fee schedule and configurable estimator for Locational Clearances and Zoning
          Certifications.
        </p>
      </header>

      {/* Official Disclaimer Banner */}
      <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950 flex items-start gap-3">
        <AlertTriangle className="h-5 w-5 shrink-0 text-amber-700 mt-0.5" aria-hidden="true" />
        <p className="font-medium">{SITE_CONFIG.legalDisclaimers.feeEstimate}</p>
      </div>

      {/* Fee Calculator */}
      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-2 space-y-5">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Calculator className="h-5 w-5 text-forest-700" aria-hidden="true" />
            <h2 className="text-lg font-bold text-slate-900">Fee Calculator</h2>
          </div>

          <FormInput
            label="Project Category"
            name="calc_category"
            as="select"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            options={PROJECT_CATEGORIES}
          />

          {category === 'Alteration/Expansion' && (
            <FormInput
              label="Original / Base Category (for Alteration/Expansion)"
              name="calc_base_category"
              as="select"
              value={baseCategoryForAlteration}
              onChange={(e) => setBaseCategoryForAlteration(e.target.value)}
              options={BASE_ALTERATION_CATEGORIES}
              helpText="Alteration/Expansion uses affected areas/cost only under the original category schedule."
            />
          )}

          {category !== 'Zoning Certification (Other Certification)' && (
            <>
              <FormInput
                label={
                  category === 'Alteration/Expansion'
                    ? 'Affected Building Area (sq.m.)'
                    : 'Building Area (sq.m.)'
                }
                name="calc_area"
                type="number"
                min="0"
                step="1"
                value={buildingArea}
                onChange={(e) => setBuildingArea(e.target.value)}
                helpText="Used to compute estimated cost and the ₱3.00/sq.m. Building Area Fee, if applicable."
              />

              <FormInput
                label={
                  category === 'Alteration/Expansion'
                    ? 'Affected Project Cost (₱)'
                    : 'Estimated Project Cost (₱)'
                }
                name="calc_cost"
                type="number"
                value={projectCost}
                readOnly
                helpText={`Automatically computed as Building Area × ₱${ESTIMATED_COST_PER_SQM.toLocaleString('en-PH')}/sq.m.`}
              />

              <div className="space-y-2 pt-1 text-xs">
                <label className="flex items-center gap-2 cursor-pointer text-slate-700">
                  <input
                    type="checkbox"
                    checked={includeUpLegalResearch}
                    onChange={(e) => setIncludeUpLegalResearch(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-forest-700 focus:ring-forest-600"
                  />
                  <span>Include UP Legal Research Fee (1% of LC Fee)</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer text-slate-700">
                  <input
                    type="checkbox"
                    checked={includeGeneralFees}
                    onChange={(e) => setIncludeGeneralFees(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-forest-700 focus:ring-forest-600"
                  />
                  <span>
                    Include General Fees (Application, Inspection, Filing &amp; Area Fee)
                  </span>
                </label>
              </div>
            </>
          )}
        </Card>

        {/* Breakdown Panel */}
        <Card className="lg:col-span-3 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <h2 className="text-lg font-bold text-slate-900">Estimated Fee Breakdown</h2>
              <span className="text-xs font-semibold uppercase tracking-wider text-forest-700">
                Configurable Schedule
              </span>
            </div>

            {estimate.warnings.map((warn, idx) => (
              <div
                key={idx}
                className={`rounded-lg border p-3 text-xs flex items-start gap-2 ${
                  estimate.hasAmbiguity && idx === 0
                    ? 'border-red-200 bg-red-50 text-red-900'
                    : 'border-slate-200 bg-slate-50 text-slate-700'
                }`}
              >
                <Info className="h-4 w-4 shrink-0 mt-0.5 text-forest-700" aria-hidden="true" />
                <span>{warn}</span>
              </div>
            ))}

            <div className="divide-y divide-slate-100">
              {estimate.lineItems.map((item, idx) => (
                <div key={idx} className="flex items-start justify-between gap-4 py-2.5 text-sm">
                  <div>
                    <p className="font-medium text-slate-800">{item.label}</p>
                    <p className="text-xs text-slate-500">{item.detail}</p>
                  </div>
                  <span className="font-semibold text-slate-900 shrink-0">
                    {formatPHP(item.amount)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-forest-900 p-4 text-white flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-gold-300">
                Total Estimated Amount
              </p>
              <p className="text-xs text-forest-200">
                Subject to Municipal Zoning Office verification
              </p>
            </div>
            <span className="text-2xl font-extrabold text-white">
              {formatPHP(estimate.totalEstimate)}
            </span>
          </div>
        </Card>
      </div>

      {/* Reference Schedule Tables */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-slate-900">Initial Reference Fee Schedule</h2>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <h3 className="text-base font-bold text-forest-900 mb-3">General Fees</h3>
            <ul className="divide-y divide-slate-100 text-sm">
              {GENERAL_FEE_ITEMS.map((item) => (
                <li key={item.key} className="flex items-center justify-between py-2">
                  <span className="text-slate-700">{item.label}</span>
                  <span className="font-semibold text-slate-900">
                    {formatPHP(item.amount)}
                    {item.unit === 'per_sqm' ? ' / sq.m.' : ''}
                  </span>
                </li>
              ))}
              <li className="flex items-center justify-between py-2">
                <span className="text-slate-700">Zoning Certification</span>
                <span className="font-semibold text-slate-900">
                  {formatPHP(OTHER_FEES.zoningCertification)}
                </span>
              </li>
              <li className="flex items-center justify-between py-2">
                <span className="text-slate-700">UP Legal Research Fee</span>
                <span className="font-semibold text-slate-900">1% of LC Fee</span>
              </li>
            </ul>
          </Card>

          <Card>
            <h3 className="text-base font-bold text-forest-900 mb-3">
              Alteration / Expansion &amp; Other Certifications
            </h3>
            <ul className="space-y-3 text-sm text-slate-700">
              <li>
                <span className="font-semibold text-slate-900">Alteration / Expansion:</span>{' '}
                Affected areas/cost only, computed using the same schedule as the original
                application category.
              </li>
              <li>
                <span className="font-semibold text-slate-900">Other Certification:</span> Zoning
                Certification — {formatPHP(OTHER_FEES.zoningCertification)}.
              </li>
              <li className="rounded-lg bg-slate-50 border border-slate-200 p-3 text-xs text-slate-600">
                <strong>Note on Threshold Wording:</strong> Certain brackets in the initial fee
                schedule state “Below” and “Over” a boundary value (e.g., ₱2,000,000 or ₱100,000)
                without specifying the exact boundary amount. Confirm exact boundary assessment with
                the Municipal Zoning Office.
              </li>
            </ul>
          </Card>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {groupedSchedule.map(([catName, catRules]) => (
            <Card key={catName}>
              <h3 className="text-base font-bold text-forest-900 mb-3">{catName}</h3>
              <ul className="space-y-2 text-sm text-slate-700">
                {catRules.map((rule) => (
                  <li
                    key={rule.id}
                    className="rounded-lg bg-slate-50 px-3 py-2 border border-slate-100"
                  >
                    {rule.description}
                  </li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
