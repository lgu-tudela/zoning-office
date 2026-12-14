import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Printer, FileDown, Calculator } from 'lucide-react';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import FormInput from '../components/common/FormInput';
import FeeComputationTemplate from '../components/certificates/FeeComputationTemplate';
import { DEFAULT_FEE_RULES, PROJECT_CATEGORIES } from '../config/fees';
import { DEFAULT_SIGNATORY } from '../config/certificateTemplates';
import { fetchActiveFeeRules } from '../services/feeService';
import { fetchApplicationDetails } from '../services/applicationService';
import { isSupabaseConfigured } from '../lib/supabase';
import { calculateEstimatedFees } from '../utils/feeCalculator';
import { exportFeeComputationToWord } from '../utils/wordExport';

const BASE_ALTERATION_CATEGORIES = PROJECT_CATEGORIES.filter(
  (c) => c !== 'Alteration/Expansion' && c !== 'Zoning Certification (Other Certification)'
);

const todayISO = () => new Date().toISOString().slice(0, 10);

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
    projectCost: '250000',
    buildingArea: '80',
    includeGeneralFees: true,
    includeUpLegalResearch: true,
    signatoryName: DEFAULT_SIGNATORY.name,
    signatoryTitle: DEFAULT_SIGNATORY.title,
  });

  useEffect(() => {
    fetchActiveFeeRules().then(setRules);
  }, []);

  useEffect(() => {
    if (!appId || !isSupabaseConfigured) return;
    fetchApplicationDetails(appId)
      .then(({ application }) => {
        if (!application) return;
        setLoadedRef(application.reference_number);
        setForm((prev) => ({
          ...prev,
          applicantName: application.applicant_name || '',
          dateApplied: application.created_at ? application.created_at.slice(0, 10) : todayISO(),
          address: application.address || application.property_location || '',
          projectCategory: PROJECT_CATEGORIES.includes(application.project_category)
            ? application.project_category
            : PROJECT_CATEGORIES[0],
          projectCost: application.project_cost != null ? String(application.project_cost) : '0',
          buildingArea: application.building_area != null ? String(application.building_area) : '0',
        }));
      })
      .catch(() => {});
  }, [appId]);

  const computation = useMemo(
    () =>
      calculateEstimatedFees({
        category: form.projectCategory,
        baseCategoryForAlteration: form.baseCategoryForAlteration,
        projectCost: Number(form.projectCost || 0),
        buildingArea: Number(form.buildingArea || 0),
        includeGeneralFees: form.includeGeneralFees,
        includeUpLegalResearch: form.includeUpLegalResearch,
        rules,
      }),
    [form, rules]
  );

  const handlePrintAndExport = async () => {
    if (exportWordOnPrint) {
      await exportFeeComputationToWord(form, computation);
    }
    window.print();
  };

  return (
    <div className="space-y-6 print:space-y-0">
      <div className="flex flex-wrap items-center justify-between gap-4 no-print">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Calculator className="h-6 w-6 text-forest-700" aria-hidden="true" />
            <span>Fee Computation Sheet (Ready to Print)</span>
          </h1>
          <p className="text-sm text-slate-600">
            Official LGU Tudela fee computation sheet with live calculated values.
            {loadedRef ? ` Pre-filled from ${loadedRef}.` : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            onClick={() => exportFeeComputationToWord(form, computation)}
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

      <div className="flex justify-end no-print">
        <label className="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
          <input
            type="checkbox"
            checked={exportWordOnPrint}
            onChange={(e) => setExportWordOnPrint(e.target.checked)}
            className="h-3.5 w-3.5 rounded border-slate-300 text-forest-700"
          />
          <span>Also download Word (.doc) file when Print is clicked</span>
        </label>
      </div>

      <div className="grid gap-6 xl:grid-cols-12 items-start">
        {/* Controls */}
        <Card className="xl:col-span-4 space-y-4 no-print">
          <FormInput
            label="Name of Applicant"
            name="fee_applicant"
            value={form.applicantName}
            onChange={(e) => setForm({ ...form, applicantName: e.target.value })}
            placeholder="Juan Dela Cruz"
          />
          <FormInput
            label="Date Applied"
            name="fee_date"
            type="date"
            value={form.dateApplied}
            onChange={(e) => setForm({ ...form, dateApplied: e.target.value })}
          />
          <FormInput
            label="Address"
            name="fee_address"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            placeholder="Barangay, Tudela, Misamis Occidental"
          />
          <FormInput
            label="Project Category"
            name="fee_category"
            as="select"
            value={form.projectCategory}
            onChange={(e) => setForm({ ...form, projectCategory: e.target.value })}
            options={PROJECT_CATEGORIES}
          />
          {form.projectCategory === 'Alteration/Expansion' && (
            <FormInput
              label="Original / Base Category"
              name="fee_base_cat"
              as="select"
              value={form.baseCategoryForAlteration}
              onChange={(e) => setForm({ ...form, baseCategoryForAlteration: e.target.value })}
              options={BASE_ALTERATION_CATEGORIES}
            />
          )}
          <div className="grid grid-cols-2 gap-3">
            <FormInput
              label="Project Cost (₱)"
              name="fee_cost"
              type="number"
              min="0"
              value={form.projectCost}
              onChange={(e) => setForm({ ...form, projectCost: e.target.value })}
            />
            <FormInput
              label="Building Area (sq.m.)"
              name="fee_area"
              type="number"
              min="0"
              value={form.buildingArea}
              onChange={(e) => setForm({ ...form, buildingArea: e.target.value })}
            />
          </div>

          <div className="space-y-2 text-xs">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.includeGeneralFees}
                onChange={(e) => setForm({ ...form, includeGeneralFees: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 text-forest-700"
              />
              <span>Include General Fees (A, B, C &amp; D ₱3/sq.m.)</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.includeUpLegalResearch}
                onChange={(e) => setForm({ ...form, includeUpLegalResearch: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 text-forest-700"
              />
              <span>Include UP Legal Research Fee (1% of LC Fee)</span>
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <FormInput
              label="Prepared By (Name)"
              name="fee_sig_name"
              value={form.signatoryName}
              onChange={(e) => setForm({ ...form, signatoryName: e.target.value })}
            />
            <FormInput
              label="Title"
              name="fee_sig_title"
              value={form.signatoryTitle}
              onChange={(e) => setForm({ ...form, signatoryTitle: e.target.value })}
            />
          </div>
        </Card>

        {/* Live A4 Sheet */}
        <div className="xl:col-span-8 overflow-x-auto">
          <FeeComputationTemplate data={form} computation={computation} />
        </div>
      </div>
    </div>
  );
}
