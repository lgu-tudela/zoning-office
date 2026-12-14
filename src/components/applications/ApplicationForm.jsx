import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, AlertTriangle, Info, Send, Copy, Check } from 'lucide-react';
import Card from '../common/Card';
import Button from '../common/Button';
import FormInput from '../common/FormInput';
import DocumentUpload from './DocumentUpload';
import { SITE_CONFIG } from '../../config/site';
import { ESTIMATED_COST_PER_SQM, estimatedProjectCostFromArea, PROJECT_CATEGORIES } from '../../config/fees';
import { calculateEstimatedFees } from '../../utils/feeCalculator';
import { formatPHP } from '../../utils/formatters';
import { validateApplicationForm } from '../../utils/validation';
import { submitApplication } from '../../services/applicationService';
import { fetchActiveRequirements } from '../../services/requirementService';
import { isSupabaseConfigured } from '../../lib/supabase';

const PROJECT_TYPES = [
  'Zoning / Locational Clearance',
  'Zoning Certification',
  'Zoning Verification',
  'Land-Use Inquiry',
  'Development Project Inquiry',
];

export default function ApplicationForm({ initialService = '', feeRules }) {
  const [formData, setFormData] = useState({
    applicant_name: '',
    contact_number: '',
    email: '',
    address: '',
    property_location: '',
    barangay: '',
    lot_number: '',
    block_number: '',
    survey_number: '',
    property_identification_number: '',
    property_area: '',
    property_ownership: '',
    project_name: '',
    project_type: PROJECT_TYPES.includes(initialService)
      ? initialService
      : 'Zoning / Locational Clearance',
    project_category: PROJECT_CATEGORIES[0],
    project_cost: '',
    building_area: '',
    project_description: '',
  });

  const [filesByType, setFilesByType] = useState({});
  const [errors, setErrors] = useState({});
  const [acknowledgedNotice, setAcknowledgedNotice] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [progress, setProgress] = useState(null);
  const [submitError, setSubmitError] = useState('');
  const [submittedRecord, setSubmittedRecord] = useState(null);
  const [copiedRef, setCopiedRef] = useState(false);

  // Requirements loaded from the database (managed in Admin > Requirements)
  const [requirements, setRequirements] = useState([]);
  const [reqLoading, setReqLoading] = useState(true);
  const [reqError, setReqError] = useState('');

  useEffect(() => {
    let cancelled = false;
    setReqLoading(true);
    setReqError('');

    fetchActiveRequirements(formData.project_type)
      .then((list) => {
        if (cancelled) return;
        setRequirements(list);
        // Drop files and errors for requirements that no longer apply
        const valid = new Set(list.map((r) => r.key));
        setFilesByType((prev) =>
          Object.fromEntries(Object.entries(prev).filter(([k]) => valid.has(k)))
        );
        setErrors((prev) =>
          Object.fromEntries(
            Object.entries(prev).filter(
              ([k]) => !k.startsWith('doc_') || valid.has(k.replace('doc_', ''))
            )
          )
        );
      })
      .catch((err) => {
        if (cancelled) return;
        setRequirements([]);
        setReqError(err.message || 'Failed to load documentary requirements.');
      })
      .finally(() => {
        if (!cancelled) setReqLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [formData.project_type]);

  const feeEstimate = useMemo(() => {
    const cost = Number(formData.project_cost);
    if (!formData.project_category || Number.isNaN(cost) || formData.project_cost === '') {
      return null;
    }
    return calculateEstimatedFees({
      category: formData.project_category,
      projectCost: cost,
      buildingArea: Number(formData.building_area || 0),
      rules: feeRules,
    });
  }, [formData.project_category, formData.project_cost, formData.building_area, feeRules]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      const next = { ...prev, [name]: value };
      if (name === 'building_area') {
        next.project_cost =
          value === '' ? '' : String(estimatedProjectCostFromArea(value));
      }
      return next;
    });
    if (errors[name] || (name === 'building_area' && errors.project_cost)) {
      setErrors((prev) => ({
        ...prev,
        [name]: undefined,
        ...(name === 'building_area' ? { project_cost: undefined } : {}),
      }));
    }
  };

  const handleFileSelect = (docType, file, fileError) => {
    setFilesByType((prev) => ({ ...prev, [docType]: file }));
    setErrors((prev) => ({ ...prev, [`doc_${docType}`]: fileError || undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');

    if (reqLoading || reqError) {
      setSubmitError(
        reqError
          ? 'Documentary requirements could not be loaded. Please reload the page and try again.'
          : 'Documentary requirements are still loading. Please wait a moment.'
      );
      return;
    }

    // Run the existing field validation, then replace its document checks
    // (which rely on the old hardcoded list) with checks on the live requirements.
    const baseErrors = validateApplicationForm(formData, filesByType) || {};
    const validationErrors = Object.fromEntries(
      Object.entries(baseErrors).filter(([key]) => !key.startsWith('doc_'))
    );

    requirements.forEach((req) => {
      const file = filesByType[req.key];
      if (req.required && !file) {
        validationErrors[`doc_${req.key}`] = `${req.label} is required.`;
      } else if (errors[`doc_${req.key}`]) {
        // keep file-level errors such as wrong type or file too large
        validationErrors[`doc_${req.key}`] = errors[`doc_${req.key}`];
      }
    });

    if (!acknowledgedNotice) {
      validationErrors.acknowledgedNotice =
        'Please acknowledge that online submission does not automatically approve or issue a clearance.';
    }

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setSubmitting(true);
    setProgress({ stage: 'starting', current: 0, total: 0, filename: 'Preparing submission...' });

    try {
      // Only send files that belong to currently enabled requirements
      const validKeys = new Set(requirements.map((r) => r.key));
      const filesToSend = Object.fromEntries(
        Object.entries(filesByType).filter(([k, f]) => validKeys.has(k) && f)
      );

      const payload = {
        ...formData,
        project_cost: estimatedProjectCostFromArea(formData.building_area),
        estimated_fee: feeEstimate ? feeEstimate.totalEstimate : null,
      };
      const result = await submitApplication(payload, filesToSend, setProgress);
      setSubmittedRecord(result);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setSubmitError(err.message || 'An error occurred while submitting your application.');
    } finally {
      setSubmitting(false);
      setProgress(null);
    }
  };

  const handleCopyRef = async () => {
    if (!submittedRecord?.reference_number) return;
    try {
      await navigator.clipboard.writeText(submittedRecord.reference_number);
      setCopiedRef(true);
      setTimeout(() => setCopiedRef(false), 2500);
    } catch {
      // Clipboard API may be restricted in some browsers; ignore cleanly
    }
  };

  if (submittedRecord) {
    return (
      <Card className="border-forest-300 bg-white">
        <div className="flex flex-col items-center text-center py-6 space-y-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-forest-100 text-forest-800">
            <CheckCircle2 className="h-9 w-9" aria-hidden="true" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900">Application Submitted</h2>
          <p className="max-w-xl text-sm text-slate-600">
            Your zoning application and supporting documents have been recorded. Keep your reference
            number and email address to track the status of your request.
          </p>

          <div className="rounded-xl border border-forest-200 bg-forest-50 px-6 py-4 flex flex-col items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-forest-700">
              Application Reference Number
            </span>
            <div className="flex items-center gap-3">
              <span className="text-2xl font-bold font-mono text-forest-950">
                {submittedRecord.reference_number}
              </span>
              <button
                type="button"
                onClick={handleCopyRef}
                className="inline-flex items-center gap-1 rounded-md border border-forest-300 bg-white px-2.5 py-1 text-xs font-medium text-forest-800 hover:bg-forest-100"
              >
                {copiedRef ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copiedRef ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          </div>

          <div className="max-w-xl rounded-lg border border-amber-200 bg-amber-50 p-4 text-left text-xs text-amber-900">
            <strong>Important Reminder:</strong> {SITE_CONFIG.legalDisclaimers.applicationSubmission}
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              to={`/track?ref=${encodeURIComponent(submittedRecord.reference_number)}`}
            >
              <Button variant="primary">Track Application Status</Button>
            </Link>
            <Button
              variant="secondary"
              onClick={() => {
                setSubmittedRecord(null);
                setFilesByType({});
                setAcknowledgedNotice(false);
              }}
            >
              Submit Another Application
            </Button>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-8">
      {!isSupabaseConfigured && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950 flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 shrink-0 text-amber-700 mt-0.5" aria-hidden="true" />
          <div>
            <p className="font-semibold">Supabase Backend Not Yet Configured</p>
            <p className="mt-0.5 text-xs text-amber-900">
              Form validation and fee estimation work locally, while live submission and document
              uploads require configuring <code>VITE_SUPABASE_URL</code> and{' '}
              <code>VITE_SUPABASE_PUBLISHABLE_KEY</code> in your <code>.env</code> file.
            </p>
          </div>
        </div>
      )}

      {submitError && (
        <div
          className="rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-900 flex items-start gap-3"
          role="alert"
        >
          <AlertTriangle className="h-5 w-5 shrink-0 text-red-700 mt-0.5" aria-hidden="true" />
          <div>
            <p className="font-semibold">Submission Failed</p>
            <p className="mt-0.5">{submitError}</p>
          </div>
        </div>
      )}

      {Object.values(errors).some(Boolean) && (
        <div
          className="rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-900"
          role="alert"
        >
          Please review and correct the highlighted required fields before submitting.
        </div>
      )}

      {/* 1. Applicant Information */}
      <Card>
        <h2 className="text-lg font-bold text-forest-900 border-b border-slate-100 pb-3 mb-5">
          1. Applicant Information
        </h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <FormInput
            label="Full Name"
            name="applicant_name"
            value={formData.applicant_name}
            onChange={handleChange}
            placeholder="Juan Dela Cruz"
            required
            error={errors.applicant_name}
          />
          <FormInput
            label="Contact Number"
            name="contact_number"
            type="tel"
            value={formData.contact_number}
            onChange={handleChange}
            placeholder="+63 9XX XXX XXXX"
            required
            error={errors.contact_number}
          />
          <FormInput
            label="Email Address"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="applicant@example.com"
            required
            helpText="Required for secure application status tracking."
            error={errors.email}
          />
          <FormInput
            label="Complete Address"
            name="address"
            value={formData.address}
            onChange={handleChange}
            placeholder="Purok / Street, Barangay, Municipality, Province"
            required
            error={errors.address}
          />
        </div>
      </Card>

      {/* 2. Property Information */}
      <Card>
        <h2 className="text-lg font-bold text-forest-900 border-b border-slate-100 pb-3 mb-5">
          2. Property Information
        </h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <FormInput
            label="Property Location"
            name="property_location"
            value={formData.property_location}
            onChange={handleChange}
            placeholder="Sitio / Street / Highway"
            required
            error={errors.property_location}
          />
          <FormInput
            label="Barangay (Tudela)"
            name="barangay"
            value={formData.barangay}
            onChange={handleChange}
            placeholder="Enter Barangay name"
            required
            error={errors.barangay}
          />
          <FormInput
            label="Lot Number"
            name="lot_number"
            value={formData.lot_number}
            onChange={handleChange}
            placeholder="e.g., Lot 1234"
            required
            error={errors.lot_number}
          />
          <FormInput
            label="Block Number (if applicable)"
            name="block_number"
            value={formData.block_number}
            onChange={handleChange}
            placeholder="e.g., Block 5"
          />
          <FormInput
            label="Survey Number (if applicable)"
            name="survey_number"
            value={formData.survey_number}
            onChange={handleChange}
            placeholder="e.g., Psd-10-XXXXXX"
          />
          <FormInput
            label="Property Identification Number (PIN, if applicable)"
            name="property_identification_number"
            value={formData.property_identification_number}
            onChange={handleChange}
            placeholder="Tax Declaration / ARP / PIN"
          />
          <FormInput
            label="Property Area (sq.m.)"
            name="property_area"
            type="number"
            min="0.01"
            step="0.01"
            value={formData.property_area}
            onChange={handleChange}
            placeholder="e.g., 250"
            required
            error={errors.property_area}
          />
          <FormInput
            label="Property Ownership Information"
            name="property_ownership"
            value={formData.property_ownership}
            onChange={handleChange}
            placeholder="e.g., Titled Owner / Lessee with Owner Authorization"
            required
            error={errors.property_ownership}
          />
        </div>
      </Card>

      {/* 3. Project Information */}
      <Card>
        <h2 className="text-lg font-bold text-forest-900 border-b border-slate-100 pb-3 mb-5">
          3. Project Information
        </h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <FormInput
            label="Project Name"
            name="project_name"
            value={formData.project_name}
            onChange={handleChange}
            placeholder="e.g., Two-Storey Residential Building"
            required
            error={errors.project_name}
          />
          <FormInput
            label="Project / Application Type"
            name="project_type"
            as="select"
            value={formData.project_type}
            onChange={handleChange}
            options={PROJECT_TYPES}
            required
            error={errors.project_type}
          />
          <FormInput
            label="Project Category"
            name="project_category"
            as="select"
            value={formData.project_category}
            onChange={handleChange}
            options={PROJECT_CATEGORIES}
            required
            error={errors.project_category}
          />
          <div className="grid grid-cols-2 gap-3">
            <FormInput
              label="Building Area (sq.m.)"
              name="building_area"
              type="number"
              min="0"
              step="0.01"
              value={formData.building_area}
              onChange={handleChange}
              placeholder="e.g., 85"
              required
              error={errors.building_area}
            />
            <FormInput
              label="Estimated Cost (₱)"
              name="project_cost"
              type="number"
              value={formData.project_cost}
              readOnly
              required
              error={errors.project_cost}
              helpText={`Automatically computed as Building Area × ₱${ESTIMATED_COST_PER_SQM.toLocaleString('en-PH')}/sq.m.`}
            />
          </div>
          <div className="sm:col-span-2">
            <FormInput
              label="Project Description"
              name="project_description"
              as="textarea"
              rows={3}
              value={formData.project_description}
              onChange={handleChange}
              placeholder="Describe the proposed structure, land use, number of floors, or development scope..."
              required
              error={errors.project_description}
            />
          </div>
        </div>

        {feeEstimate && (
          <div className="mt-5 rounded-lg border border-forest-200 bg-forest-50 p-4 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-semibold text-forest-900">
                Preliminary Fee Estimate (Reference Only):
              </span>
              <span className="text-lg font-bold text-forest-900">
                {formatPHP(feeEstimate.totalEstimate)}
              </span>
            </div>
            <p className="mt-1 text-xs text-forest-800">
              {SITE_CONFIG.legalDisclaimers.feeEstimate}
            </p>
          </div>
        )}
      </Card>

      {/* 4. Document Uploads (driven by Admin > Requirements) */}
      <Card>
        <h2 className="text-lg font-bold text-forest-900 border-b border-slate-100 pb-3 mb-2">
          4. Documentary Requirements Upload
        </h2>
        <p className="text-xs text-slate-600 mb-5">
          Upload clear scanned copies or photos (PDF, JPG, or PNG; maximum 10 MB per file). Original
          and notarized hard copies may still be required for verification by the Municipal Zoning
          Office.
        </p>

        <div className="space-y-3">
          {reqLoading && (
            <p className="text-sm text-slate-500">Loading requirements for this service...</p>
          )}

          {!reqLoading && reqError && (
            <p className="text-sm text-red-600" role="alert">
              {reqError}
            </p>
          )}

          {!reqLoading && !reqError && requirements.length === 0 && (
            <p className="text-sm text-slate-500">
              No documentary requirements are currently listed for this service.
            </p>
          )}

          {!reqLoading &&
            !reqError &&
            requirements.map((doc) => (
              <DocumentUpload
                key={doc.key}
                docType={doc.key}
                label={doc.label}
                description={doc.description}
                subItems={doc.subItems}
                required={doc.required}
                file={filesByType[doc.key] || null}
                onFileSelect={handleFileSelect}
                error={errors[`doc_${doc.key}`]}
              />
            ))}
        </div>
      </Card>

      {/* 5. Disclaimer & Submit */}
      <Card className="bg-slate-50">
        <div className="flex items-start gap-3">
          <Info className="h-5 w-5 shrink-0 text-forest-700 mt-0.5" aria-hidden="true" />
          <div className="space-y-3 text-sm text-slate-700">
            <p>{SITE_CONFIG.legalDisclaimers.applicationSubmission}</p>
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={acknowledgedNotice}
                onChange={(e) => {
                  setAcknowledgedNotice(e.target.checked);
                  if (errors.acknowledgedNotice) {
                    setErrors((prev) => ({ ...prev, acknowledgedNotice: undefined }));
                  }
                }}
                className="mt-1 h-4 w-4 rounded border-slate-300 text-forest-700 focus:ring-forest-600"
              />
              <span className="font-medium text-slate-900">
                I confirm that the submitted information and documents are accurate, and I
                understand that online submission does not automatically constitute approval or
                issuance of a Zoning/Locational Clearance.
              </span>
            </label>
            {errors.acknowledgedNotice && (
              <p className="text-xs font-medium text-red-600" role="alert">
                {errors.acknowledgedNotice}
              </p>
            )}
          </div>
        </div>

        {submitting && progress && (
          <div className="mt-4 rounded-lg border border-forest-200 bg-white p-3 text-xs text-forest-900">
            <p className="font-semibold">
              {progress.stage === 'uploading'
                ? `Uploading document ${progress.current} of ${progress.total}: ${progress.filename}`
                : progress.filename}
            </p>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-forest-100">
              <div
                className="h-full bg-forest-700 transition-all"
                style={{
                  width:
                    progress.total > 0
                      ? `${Math.round((progress.current / progress.total) * 100)}%`
                      : '50%',
                }}
              />
            </div>
          </div>
        )}

        <div className="mt-6 flex justify-end">
          <Button type="submit" size="lg" disabled={submitting || reqLoading}>
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>{submitting ? 'Submitting Application...' : 'Submit Application'}</span>
          </Button>
        </div>
      </Card>
    </form>
  );
}
