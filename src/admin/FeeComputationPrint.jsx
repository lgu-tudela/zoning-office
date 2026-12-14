
import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Printer, FileDown, Calculator } from 'lucide-react';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import FormInput from '../components/common/FormInput';
import FeeComputationTemplate from '../components/certificates/FeeComputationTemplate';
import {
  DEFAULT_FEE_RULES,
  PROJECT_CATEGORIES,
  ESTIMATED_COST_PER_SQM,
  estimatedProjectCostFromArea,
} from '../config/fees';
import { DEFAULT_SIGNATORY } from '../config/certificateTemplates';
import { fetchActiveFeeRules } from '../services/feeService';
import { fetchApplicationDetails } from '../services/applicationService';
import { isSupabaseConfigured } from '../lib/supabase';
import { calculateEstimatedFees } from '../utils/feeCalculator';
import { exportFeeComputationToWord } from '../utils/wordExport';

const BASE_ALTERATION_CATEGORIES = PROJECT_CATEGORIES.filter(
  (c) =>
    c !== 'Alteration/Expansion' &&
    c !== 'Zoning Certification (Other Certification)'
);

const todayISO = () => new Date().toISOString().slice(0, 10);

const formatPeso = (amount) =>
  Number(amount || 0).toLocaleString('en-PH', {
    style: 'currency',
    currency: 'PHP',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

export default function FeeComputationPrint() {
  const [searchParams] = useSearchParams();
  const appId = searchParams.get('appId');

  const [rules, setRules] = useState(DEFAULT_FEE_RULES);
  const [exportWordOnPrint, setExportWordOnPrint] = useState(true);
  const [loadedRef, setLoadedRef] = useState('');

  const [form, setForm] = useState({
    applicantName: '',
    dateApplied: todayISO(),
    address: '',
    projectCategory: PROJECT_CATEGORIES[0],
    baseCategoryForAlteration: BASE_ALTERATION_CATEGORIES[0],
    buildingArea: '80',

    // Multiplier settings
    useDefaultMultiplier: true,
    customMultiplier: '',

    includeGeneralFees: true,
    includeUpLegalResearch: true,
    signatoryName: DEFAULT_SIGNATORY.name,
    signatoryTitle: DEFAULT_SIGNATORY.title,
  });

  // Determine which multiplier to use.
  const activeMultiplier = useMemo(() => {
    if (form.useDefaultMultiplier) {
      return ESTIMATED_COST_PER_SQM;
    }

    return Math.max(0, Number(form.customMultiplier) || 0);
  }, [form.useDefaultMultiplier, form.customMultiplier]);

  // Load active fee rules from Supabase when available.
  useEffect(() => {
    fetchActiveFeeRules()
      .then((activeRules) => {
        if (activeRules?.length) {
          setRules(activeRules);
        }
      })
      .catch(() => {
        setRules(DEFAULT_FEE_RULES);
      });
  }, []);

  // Load application information when an application ID is provided.
  useEffect(() => {
    if (!appId || !isSupabaseConfigured) return;

    fetchApplicationDetails(appId)
      .then(({ application }) => {
        if (!application) return;

        setLoadedRef(application.reference_number || '');

        setForm((prev) => ({
          ...prev,
          applicantName: application.applicant_name || '',
          dateApplied: application.created_at
            ? application.created_at.slice(0, 10)
            : todayISO(),
          address:
            application.address ||
            application.property_location ||
            '',
          projectCategory: PROJECT_CATEGORIES.includes(
            application.project_category
          )
            ? application.project_category
            : PROJECT_CATEGORIES[0],
          buildingArea:
            application.building_area != null
              ? String(application.building_area)
              : '0',
        }));
      })
      .catch((error) => {
        console.error('Unable to load application details:', error);
      });
  }, [appId]);

  // Calculate project cost using the selected multiplier.
  const projectCost = useMemo(
    () =>
      estimatedProjectCostFromArea(
        form.buildingArea,
        activeMultiplier
      ),
    [form.buildingArea, activeMultiplier]
  );

  // Include computed project cost in the form passed to exports.
  const exportForm = useMemo(
    () => ({
      ...form,
      projectCost: String(projectCost),
      costMultiplier: String(activeMultiplier),
    }),
    [form, projectCost, activeMultiplier]
  );

  // Calculate fees using the same calculator and rules.
  const computation = useMemo(
    () =>
      calculateEstimatedFees({
        category: form.projectCategory,
        baseCategoryForAlteration: form.baseCategoryForAlteration,
        projectCost,
        buildingArea: Number(form.buildingArea || 0),
        includeGeneralFees: form.includeGeneralFees,
        includeUpLegalResearch: form.includeUpLegalResearch,
        rules,
      }),
    [form, projectCost, rules]
  );

  const handlePrintAndExport = async () => {
    if (exportWordOnPrint) {
      await exportFeeComputationToWord(exportForm, computation);
    }

    window.print();
  };

  return (
    <div className="space-y-6 print:space-y-0">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 no-print">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Calculator
              className="h-6 w-6 text-forest-700"
              aria-hidden="true"
            />
            <span>Fee Computation Sheet (Ready to Print)</span>
          </h1>

          <p className="text-sm text-slate-600">
            Official LGU Tudela fee computation sheet with live calculated
            values.
            {loadedRef ? ` Pre-filled from ${loadedRef}.` : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            onClick={() =>
              exportFeeComputationToWord(exportForm, computation)
            }
          >
            <FileDown className="h-4 w-4" aria-hidden="true" />
            <span>Save as Word (.doc)</span>
          </Button>

          <Button onClick={handlePrintAndExport}>
            <Printer className="h-4 w-4" aria-hidden="true" />
            <span>Print / Save as PDF</span>
          </Button>
        </div>
      </div>

      {/* Word Export Option */}
      <div className="flex justify-end no-print">
        <label className="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
          <input
            type="checkbox"
            checked={exportWordOnPrint}
            onChange={(e) => setExportWordOnPrint(e.target.checked)}
            className="h-3.5 w-3.5 rounded border-slate-300 text-forest-700"
          />
          <span>
            Also download Word (.doc) file when Print is clicked
          </span>
        </label>
      </div>

      <div className="grid gap-6 xl:grid-cols-12 items-start">
        {/* Controls */}
        <Card className="xl:col-span-4 space-y-4 no-print">
          <FormInput
            label="Name of Applicant"
            name="fee_applicant"
            value={form.applicantName}
            onChange={(e) =>
              setForm({ ...form, applicantName: e.target.value })
            }
            placeholder="Juan Dela Cruz"
          />

          <FormInput
            label="Date Applied"
            name="fee_date"
            type="date"
            value={form.dateApplied}
            onChange={(e) =>
              setForm({ ...form, dateApplied: e.target.value })
            }
          />

          <FormInput
            label="Address"
            name="fee_address"
            value={form.address}
            onChange={(e) =>
              setForm({ ...form, address: e.target.value })
            }
            placeholder="Barangay, Tudela, Misamis Occidental"
          />

          <FormInput
            label="Project Category"
            name="fee_category"
            as="select"
            value={form.projectCategory}
            onChange={(e) =>
              setForm({ ...form, projectCategory: e.target.value })
            }
            options={PROJECT_CATEGORIES}
          />

          {form.projectCategory === 'Alteration/Expansion' && (
            <FormInput
              label="Original / Base Category"
              name="fee_base_cat"
              as="select"
              value={form.baseCategoryForAlteration}
              onChange={(e) =>
                setForm({
                  ...form,
                  baseCategoryForAlteration: e.target.value,
                })
              }
              options={BASE_ALTERATION_CATEGORIES}
            />
          )}

          <FormInput
            label="Building Area (sq.m.)"
            name="fee_area"
            type="number"
            min="0"
            value={form.buildingArea}
            onChange={(e) =>
              setForm({ ...form, buildingArea: e.target.value })
            }
          />

          {/* Multiplier Settings */}
          <div className="rounded-lg border border-slate-200 p-3 space-y-3">
            <p className="text-sm font-semibold text-slate-800">
              Estimated Cost Multiplier
            </p>

            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={form.useDefaultMultiplier}
                onChange={(e) =>
                  setForm({
                    ...form,
                    useDefaultMultiplier: e.target.checked,
                  })
                }
                className="h-4 w-4 rounded border-slate-300 text-forest-700"
              />

              <span>
                Use default multiplier (₱
                {ESTIMATED_COST_PER_SQM.toLocaleString('en-PH')}/sq.m.)
              </span>
            </label>

            {!form.useDefaultMultiplier && (
              <FormInput
                label="Custom Multiplier (₱ per sq.m.)"
                name="fee_custom_multiplier"
                type="number"
                min="0"
                value={form.customMultiplier}
                onChange={(e) =>
                  setForm({
                    ...form,
                    customMultiplier: e.target.value,
                  })
                }
                placeholder="Enter custom multiplier"
              />
            )}

            <div className="rounded-md bg-slate-50 p-3 space-y-1">
              <p className="text-xs font-medium text-slate-600">
                Estimated Project Cost
              </p>

              <p className="text-xl font-bold text-forest-700">
                {formatPeso(projectCost)}
              </p>

              <p className="text-xs text-slate-500">
                {Number(form.buildingArea || 0).toLocaleString('en-PH')} sq.m.
                × {formatPeso(activeMultiplier)} per sq.m.
              </p>
            </div>
          </div>

          {/* Additional Fee Options */}
          <div className="space-y-2 text-xs">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.includeGeneralFees}
                onChange={(e) =>
                  setForm({
                    ...form,
                    includeGeneralFees: e.target.checked,
                  })
                }
                className="h-4 w-4 rounded border-slate-300 text-forest-700"
              />

              <span>
                Include General Fees (Application, Inspection, Filing and
                Building Area Fee)
              </span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.includeUpLegalResearch}
                onChange={(e) =>
                  setForm({
                    ...form,
                    includeUpLegalResearch: e.target.checked,
                  })
                }
                className="h-4 w-4 rounded border-slate-300 text-forest-700"
              />

              <span>
                Include UP Legal Research Fee (1% of LC Fee)
              </span>
            </label>
          </div>

          {/* Signatory */}
          <div className="grid grid-cols-2 gap-3">
            <FormInput
              label="Prepared By (Name)"
              name="fee_sig_name"
              value={form.signatoryName}
              onChange={(e) =>
                setForm({ ...form, signatoryName: e.target.value })
              }
            />

            <FormInput
              label="Title"
              name="fee_sig_title"
              value={form.signatoryTitle}
              onChange={(e) =>
                setForm({ ...form, signatoryTitle: e.target.value })
              }
            />
          </div>
        </Card>

        {/* Live A4 Sheet */}
        <div className="xl:col-span-8 overflow-x-auto">
          <FeeComputationTemplate
            data={exportForm}
            computation={computation}
          />
        </div>
      </div>
    </div>
  );
}
