import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Printer, FileBadge, Save, History, FileDown } from 'lucide-react';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import FormInput from '../components/common/FormInput';
import OfficialDocumentTemplate from '../components/certificates/OfficialDocumentTemplate';
import {
  CLUP_ORDINANCE_PRESETS,
  DEFAULT_SIGNATORY,
  ZONE_CLASSIFICATIONS,
} from '../config/certificateTemplates';
import { fetchApplicationDetails } from '../services/applicationService';
import {
  fetchCertificateByApplicationId,
  fetchIssuedCertificates,
  saveIssuedCertificate,
} from '../services/certificateService';
import { isSupabaseConfigured } from '../lib/supabase';
import { useAuth } from '../hooks/useAuth';
import { formatDate } from '../utils/formatters';
import { exportCertificateToWord } from '../utils/wordExport';

const todayISO = () => new Date().toISOString().slice(0, 10);

function mapRecordToForm(record) {
  return {
    id: record.id,
    applicationId: record.application_id || null,
    templateType: record.template_type,
    clearanceSubtype: record.clearance_subtype || 'Permitted Use',
    barangay: record.barangay || '',
    tcArpNo: record.tc_arp_no || '',
    lotNo: record.lot_no || '',
    blockNo: record.block_no || '',
    surveyNo: record.survey_no || '',
    declaredOwner: record.declared_owner || '',
    propertyArea: record.property_area || '',
    boundaryNorth: record.boundary_north || '',
    boundarySouth: record.boundary_south || '',
    boundaryEast: record.boundary_east || '',
    boundaryWest: record.boundary_west || '',
    zoneClassification: record.zone_classification || ZONE_CLASSIFICATIONS[3],
    clupCitation: record.clup_citation || CLUP_ORDINANCE_PRESETS[0].certificationText,
    projectTitle: record.project_title || '',
    buildingArea: record.building_area || '',
    additionalNote: record.additional_note || 'The said area is permitted due to the position of the lot.',
    purposeText: record.purpose_text || '',
    issueDate: record.issue_date || todayISO(),
    signatoryName: record.signatory_name || DEFAULT_SIGNATORY.name,
    signatoryTitle: record.signatory_title || DEFAULT_SIGNATORY.title,
    orNumber: record.or_number || '',
    orDate: record.or_date || todayISO(),
    amountPaid: record.amount_paid != null ? String(record.amount_paid) : '500.00',
  };
}

export default function CertificateGenerator() {
  const [searchParams] = useSearchParams();
  const appId = searchParams.get('appId');
  const { profile } = useAuth();

  const [presetId, setPresetId] = useState(CLUP_ORDINANCE_PRESETS[0].id);
  const [loadedRef, setLoadedRef] = useState('');
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  const [savedList, setSavedList] = useState([]);
  const [exportWordOnPrint, setExportWordOnPrint] = useState(true);

  const [docData, setDocData] = useState({
    id: null,
    applicationId: appId || null,
    templateType: 'zoning_certification',
    clearanceSubtype: 'Permitted Use',
    barangay: 'Barangay Colambutan Bajo',
    tcArpNo: '',
    lotNo: '',
    blockNo: '',
    surveyNo: '',
    declaredOwner: '',
    propertyArea: '',
    boundaryNorth: '',
    boundarySouth: '',
    boundaryEast: '',
    boundaryWest: '',
    zoneClassification: ZONE_CLASSIFICATIONS[3],
    clupCitation: CLUP_ORDINANCE_PRESETS[0].certificationText,
    projectTitle: '',
    buildingArea: '',
    additionalNote: 'The said area is permitted due to the position of the lot.',
    purposeText: '',
    issueDate: todayISO(),
    signatoryName: DEFAULT_SIGNATORY.name,
    signatoryTitle: DEFAULT_SIGNATORY.title,
    orNumber: '',
    orDate: todayISO(),
    amountPaid: '500.00',
  });

  const loadSavedList = useCallback(async () => {
    if (!isSupabaseConfigured) return;
    try {
      const list = await fetchIssuedCertificates(10);
      setSavedList(list);
    } catch {
      // Ignore if table not yet migrated
    }
  }, []);

  useEffect(() => {
    loadSavedList();
  }, [loadSavedList]);

  useEffect(() => {
    if (!appId || !isSupabaseConfigured) return;

    async function loadFromApp() {
      try {
        if (isSupabaseConfigured) {
          const existing = await fetchCertificateByApplicationId(appId);
          if (existing) {
            setDocData(mapRecordToForm(existing));
            setLoadedRef(`Saved Certificate (${existing.declared_owner})`);
            return;
          }
        }

        const { application } = await fetchApplicationDetails(appId);
        if (!application) return;

        const isCert = String(application.project_type || '')
          .toLowerCase()
          .includes('certification');
        const preset =
          CLUP_ORDINANCE_PRESETS.find((p) => p.id === presetId) || CLUP_ORDINANCE_PRESETS[0];

        setLoadedRef(application.reference_number);
        setDocData((prev) => ({
          ...prev,
          applicationId: application.id,
          templateType: isCert ? 'zoning_certification' : 'locational_clearance',
          barangay: application.barangay?.startsWith('Barangay')
            ? application.barangay
            : `Barangay ${application.barangay || ''}`,
          tcArpNo: application.property_identification_number || '',
          lotNo: application.lot_number || '',
          blockNo: application.block_number || '',
          surveyNo: application.survey_number || '',
          declaredOwner: application.declared_owner || application.applicant_name || '',
          propertyArea: application.property_area ? String(application.property_area) : '',
          boundaryNorth: application.boundary_north || '',
          boundarySouth: application.boundary_south || '',
          boundaryEast: application.boundary_east || '',
          boundaryWest: application.boundary_west || '',
          projectTitle: application.project_name || '',
          buildingArea: application.building_area ? String(application.building_area) : '',
          clupCitation: isCert ? preset.certificationText : preset.clearanceText,
          amountPaid:
            application.assessed_fee != null
              ? String(application.assessed_fee)
              : application.estimated_fee != null
                ? String(application.estimated_fee)
                : isCert
                  ? '500.00'
                  : '',
        }));
      } catch (err) {
        setLoadError(err.message || 'Unable to load application data.');
      }
    }

    loadFromApp();
  }, [appId, presetId]);

  const handleTemplateSwitch = (newType) => {
    const preset =
      CLUP_ORDINANCE_PRESETS.find((p) => p.id === presetId) || CLUP_ORDINANCE_PRESETS[0];
    setDocData((prev) => ({
      ...prev,
      templateType: newType,
      clupCitation:
        newType === 'zoning_certification' ? preset.certificationText : preset.clearanceText,
      purposeText:
        newType === 'zoning_certification'
          ? 'This Certification is issued upon the request of the owner/applicant for submission to the concerned government agencies in support of applications for permits, clearances, and other lawful purposes.'
          : 'This clearance is issued for the purpose of applying for a building permit for the above-named property.',
    }));
  };

  const handlePresetChange = (newPresetId) => {
    setPresetId(newPresetId);
    const preset =
      CLUP_ORDINANCE_PRESETS.find((p) => p.id === newPresetId) || CLUP_ORDINANCE_PRESETS[0];
    setDocData((prev) => ({
      ...prev,
      clupCitation:
        prev.templateType === 'zoning_certification'
          ? preset.certificationText
          : preset.clearanceText,
    }));
  };

  const updateField = (field) => (e) => {
    setDocData((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSaveToSupabase = async () => {
    setSaving(true);
    setSaveMessage('');
    setLoadError('');
    try {
      const saved = await saveIssuedCertificate({
        ...docData,
        issuedBy: profile?.id || null,
      });
      setDocData(mapRecordToForm(saved));
      setSaveMessage('Certificate record saved to Supabase.');
      await loadSavedList();
    } catch (err) {
      setLoadError(err.message || 'Unable to save certificate to Supabase.');
    } finally {
      setSaving(false);
    }
  };

  const handlePrintAndExport = async () => {
    if (exportWordOnPrint) {
      await exportCertificateToWord(docData);
    }
    window.print();
  };

  return (
    <div className="space-y-6 print:space-y-0">
      <div className="flex flex-wrap items-center justify-between gap-4 no-print">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <FileBadge className="h-6 w-6 text-forest-700" aria-hidden="true" />
            <span>Official Certificate &amp; Clearance Generator</span>
          </h1>
          <p className="text-sm text-slate-600">
            Generate printable LGU Tudela Zoning Certifications and Locational Clearances (A4
            single page).
            {loadedRef ? ` Loaded: ${loadedRef}.` : ''}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {isSupabaseConfigured && (
            <Button variant="secondary" onClick={handleSaveToSupabase} disabled={saving}>
              <Save className="h-4 w-4" aria-hidden="true" />
              <span>{saving ? 'Saving...' : docData.id ? 'Update in Supabase' : 'Save to Supabase'}</span>
            </Button>
          )}
          <Button variant="secondary" onClick={() => exportCertificateToWord(docData)}>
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

      {loadError && (
        <Card className="border-red-200 bg-red-50 text-sm text-red-800 no-print">{loadError}</Card>
      )}
      {saveMessage && (
        <Card className="border-emerald-200 bg-emerald-50 text-sm text-emerald-900 no-print">
          {saveMessage}
        </Card>
      )}

      <div className="grid gap-6 xl:grid-cols-12 items-start">
        {/* Editor Controls */}
        <Card className="xl:col-span-5 space-y-4 no-print">
          <div className="flex gap-2 border-b border-slate-100 pb-3">
            <Button
              variant={docData.templateType === 'zoning_certification' ? 'primary' : 'secondary'}
              size="sm"
              className="flex-1"
              onClick={() => handleTemplateSwitch('zoning_certification')}
            >
              Zoning Certification
            </Button>
            <Button
              variant={docData.templateType === 'locational_clearance' ? 'primary' : 'secondary'}
              size="sm"
              className="flex-1"
              onClick={() => handleTemplateSwitch('locational_clearance')}
            >
              Locational Clearance
            </Button>
          </div>

          {docData.templateType === 'locational_clearance' && (
            <FormInput
              label="Clearance Subtitle"
              name="clearanceSubtype"
              value={docData.clearanceSubtype}
              onChange={updateField('clearanceSubtype')}
            />
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            <FormInput
              label="Barangay"
              name="cert_barangay"
              value={docData.barangay}
              onChange={updateField('barangay')}
            />
            <FormInput
              label="TC / ARP No."
              name="cert_tcarp"
              value={docData.tcArpNo}
              onChange={updateField('tcArpNo')}
              placeholder="e.g., 13-0014-00047"
            />
            <FormInput
              label="Lot No."
              name="cert_lot"
              value={docData.lotNo}
              onChange={updateField('lotNo')}
              placeholder="e.g., 3586-PART"
            />
            {docData.templateType === 'zoning_certification' ? (
              <FormInput
                label="Block No."
                name="cert_block"
                value={docData.blockNo}
                onChange={updateField('blockNo')}
                placeholder="e.g., 07"
              />
            ) : (
              <FormInput
                label="CAD / Survey No."
                name="cert_survey"
                value={docData.surveyNo}
                onChange={updateField('surveyNo')}
                placeholder="e.g., CAD 983 D"
              />
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <FormInput
              label="Declared Owner"
              name="cert_owner"
              value={docData.declaredOwner}
              onChange={updateField('declaredOwner')}
            />
            {docData.templateType === 'locational_clearance' && (
              <FormInput
                label="Lot Area (sq.m.)"
                name="cert_area"
                value={docData.propertyArea}
                onChange={updateField('propertyArea')}
              />
            )}
          </div>

          <div className="grid gap-3 grid-cols-2">
            <FormInput
              label="Boundary — North"
              name="b_north"
              value={docData.boundaryNorth}
              onChange={updateField('boundaryNorth')}
            />
            <FormInput
              label="Boundary — South"
              name="b_south"
              value={docData.boundarySouth}
              onChange={updateField('boundarySouth')}
            />
            <FormInput
              label="Boundary — East"
              name="b_east"
              value={docData.boundaryEast}
              onChange={updateField('boundaryEast')}
            />
            <FormInput
              label="Boundary — West"
              name="b_west"
              value={docData.boundaryWest}
              onChange={updateField('boundaryWest')}
            />
          </div>

          <FormInput
            label="Zone Classification"
            name="zoneClassification"
            as="select"
            value={docData.zoneClassification}
            onChange={updateField('zoneClassification')}
            options={ZONE_CLASSIFICATIONS}
          />

          <FormInput
            label="CLUP & Ordinance Citation Preset"
            name="clup_preset"
            as="select"
            value={presetId}
            onChange={(e) => handlePresetChange(e.target.value)}
            options={CLUP_ORDINANCE_PRESETS.map((p) => ({ value: p.id, label: p.label }))}
          />

          <FormInput
            label="CLUP / Ordinance Legal Text (Editable)"
            name="clupCitation"
            as="textarea"
            rows={3}
            value={docData.clupCitation}
            onChange={updateField('clupCitation')}
          />

          <div className="grid gap-3 sm:grid-cols-2">
            <FormInput
              label="Proposed Project / Use"
              name="projectTitle"
              value={docData.projectTitle}
              onChange={updateField('projectTitle')}
              placeholder="e.g., Poultry/Livestock Farm Project"
            />
            {docData.templateType === 'locational_clearance' && (
              <FormInput
                label="Floor Area (sq.m.)"
                name="buildingArea"
                value={docData.buildingArea}
                onChange={updateField('buildingArea')}
              />
            )}
          </div>

          {docData.templateType === 'locational_clearance' && (
            <FormInput
              label="Permitted Use Note"
              name="additionalNote"
              value={docData.additionalNote}
              onChange={updateField('additionalNote')}
            />
          )}

          <FormInput
            label="Purpose Statement"
            name="purposeText"
            as="textarea"
            rows={2}
            value={docData.purposeText}
            onChange={updateField('purposeText')}
          />

          <div className="grid gap-3 sm:grid-cols-3">
            <FormInput
              label="Date Issued"
              name="issueDate"
              type="date"
              value={docData.issueDate}
              onChange={updateField('issueDate')}
            />
            <FormInput
              label="O.R. Number"
              name="orNumber"
              value={docData.orNumber}
              onChange={updateField('orNumber')}
            />
            <FormInput
              label="O.R. Date"
              name="orDate"
              type="date"
              value={docData.orDate}
              onChange={updateField('orDate')}
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <FormInput
              label="Amount Paid (₱)"
              name="amountPaid"
              type="number"
              step="0.01"
              value={docData.amountPaid}
              onChange={updateField('amountPaid')}
            />
            <FormInput
              label="Signatory Name"
              name="signatoryName"
              value={docData.signatoryName}
              onChange={updateField('signatoryName')}
            />
            <FormInput
              label="Signatory Title"
              name="signatoryTitle"
              value={docData.signatoryTitle}
              onChange={updateField('signatoryTitle')}
            />
          </div>

          {savedList.length > 0 && (
            <div className="border-t border-slate-100 pt-4 space-y-2">
              <p className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <History className="h-3.5 w-3.5 text-forest-700" aria-hidden="true" />
                <span>Recent Saved Certificates (Supabase)</span>
              </p>
              <div className="space-y-1.5 max-h-48 overflow-y-auto">
                {savedList.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setDocData(mapRecordToForm(item));
                      setLoadedRef(item.declared_owner);
                      setSaveMessage('');
                    }}
                    className="w-full text-left rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs hover:border-forest-300 hover:bg-forest-50 transition-colors"
                  >
                    <p className="font-semibold text-slate-900">
                      {item.declared_owner} —{' '}
                      {item.template_type === 'zoning_certification'
                        ? 'Zoning Certification'
                        : 'Locational Clearance'}
                    </p>
                    <p className="text-slate-500">
                      {item.barangay} &bull; Issued {formatDate(item.issue_date)}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </Card>

        {/* Live Printable Document Preview */}
        <div className="xl:col-span-7 overflow-x-auto">
          <OfficialDocumentTemplate data={docData} />
        </div>
      </div>
    </div>
  );
}
