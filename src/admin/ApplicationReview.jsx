import React, { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, FileText, ExternalLink, Save, History, FileBadge, Printer } from 'lucide-react';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import FormInput from '../components/common/FormInput';
import StatusBadge from '../components/common/StatusBadge';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ApplicationDetails from '../components/applications/ApplicationDetails';
import { APPLICATION_STATUSES, DOCUMENT_TYPES } from '../config/site';
import {
  fetchApplicationDetails,
  getSignedDocumentUrl,
  updateApplicationReview,
} from '../services/applicationService';
import { useAuth } from '../hooks/useAuth';
import { formatDateTime } from '../utils/formatters';

export default function ApplicationReview() {
  const { id } = useParams();
  const { profile } = useAuth();

  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');

  const [status, setStatus] = useState('Submitted');
  const [adminRemarks, setAdminRemarks] = useState('');
  const [missingReqsText, setMissingReqsText] = useState('');
  const [assessedFee, setAssessedFee] = useState('');
  const [assessmentNotes, setAssessmentNotes] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchApplicationDetails(id);
      setDetails(data);
      const app = data.application;
      setStatus(app.status || 'Submitted');
      setAdminRemarks(app.admin_remarks || '');
      setMissingReqsText(
        Array.isArray(app.missing_requirements) ? app.missing_requirements.join('\n') : ''
      );
      setAssessedFee(app.assessed_fee ?? '');
      setAssessmentNotes(app.assessment_notes || '');
    } catch (err) {
      setError(err.message || 'Failed to load application details.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const handleOpenDocument = async (filePath) => {
    try {
      const signedUrl = await getSignedDocumentUrl(filePath);
      window.open(signedUrl, '_blank', 'noopener,noreferrer');
    } catch (err) {
      alert(err.message || 'Unable to generate temporary document link.');
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!details?.application) return;
    setSaving(true);
    setSaveMessage('');
    setError('');

    const missingList = missingReqsText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    try {
      await updateApplicationReview({
        applicationId: details.application.id,
        previousStatus: details.application.status,
        newStatus: status,
        adminRemarks,
        missingRequirements: missingList,
        assessedFee,
        assessmentNotes,
        updatedBy: profile?.id,
        updatedByName: profile?.full_name || profile?.email,
      });
      setSaveMessage('Application review and status history updated.');
      await load();
    } catch (err) {
      setError(err.message || 'Unable to update application.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading application review..." />;
  if (error && !details) {
    return (
      <Card className="border-red-200 bg-red-50 text-sm text-red-800">{error}</Card>
    );
  }

  const docLabelMap = Object.fromEntries(DOCUMENT_TYPES.map((d) => [d.key, d.label]));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/admin/applications"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-forest-800 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Applications</span>
        </Link>
        <div className="flex flex-wrap gap-2">
          <Link to={`/admin/fee-computation?appId=${details.application.id}`}>
            <Button variant="secondary" size="sm">
              <Printer className="h-4 w-4" aria-hidden="true" />
              <span>Print Fee Computation Sheet</span>
            </Button>
          </Link>
          <Link to={`/admin/certificates?appId=${details.application.id}`}>
            <Button variant="accent" size="sm">
              <FileBadge className="h-4 w-4" aria-hidden="true" />
              <span>Generate Official Certificate / Clearance</span>
            </Button>
          </Link>
        </div>
      </div>

      {error && (
        <Card className="border-red-200 bg-red-50 text-sm text-red-800">{error}</Card>
      )}
      {saveMessage && (
        <Card className="border-emerald-200 bg-emerald-50 text-sm text-emerald-900">
          {saveMessage}
        </Card>
      )}

      <Card>
        <ApplicationDetails application={details.application} />
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Uploaded Documents */}
        <Card className="space-y-4">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <FileText className="h-5 w-5 text-forest-700" aria-hidden="true" />
            <span>Uploaded Supporting Documents</span>
          </h2>
          {details.documents.length === 0 ? (
            <p className="text-sm text-slate-500">No files attached to this application.</p>
          ) : (
            <ul className="space-y-2.5">
              {details.documents.map((doc) => (
                <li
                  key={doc.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900">
                      {docLabelMap[doc.document_type] || doc.document_type}
                    </p>
                    <p className="truncate text-slate-500">{doc.original_filename}</p>
                  </div>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => handleOpenDocument(doc.file_path)}
                  >
                    <span>View</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </Card>

        {/* Status & Assessment Form */}
        <Card>
          <h2 className="text-base font-bold text-slate-900 mb-4">
            Status Update &amp; Office Assessment
          </h2>
          <form onSubmit={handleSave} className="space-y-4">
            <FormInput
              label="Application Status"
              name="review_status"
              as="select"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              options={APPLICATION_STATUSES}
            />

            <FormInput
              label="Official Assessed Fee (₱)"
              name="assessed_fee"
              type="number"
              min="0"
              step="0.01"
              value={assessedFee}
              onChange={(e) => setAssessedFee(e.target.value)}
              placeholder="Enter final verified fee amount"
            />

            <FormInput
              label="Assessment / Inspection Notes"
              name="assessment_notes"
              as="textarea"
              rows={2}
              value={assessmentNotes}
              onChange={(e) => setAssessmentNotes(e.target.value)}
              placeholder="Internal inspection findings, OR reference, or zoning notes..."
            />

            <FormInput
              label="Public Remarks (visible on applicant tracking)"
              name="admin_remarks"
              as="textarea"
              rows={3}
              value={adminRemarks}
              onChange={(e) => setAdminRemarks(e.target.value)}
              placeholder="Remarks or instructions for the applicant..."
            />

            <FormInput
              label="Missing Requirements (one per line, visible on tracking)"
              name="missing_requirements"
              as="textarea"
              rows={3}
              value={missingReqsText}
              onChange={(e) => setMissingReqsText(e.target.value)}
              placeholder="e.g., Updated Tax Clearance&#10;Signed Vicinity Map"
            />

            <Button type="submit" disabled={saving} className="w-full">
              <Save className="h-4 w-4" aria-hidden="true" />
              <span>{saving ? 'Saving Review...' : 'Save Status Update'}</span>
            </Button>
          </form>
        </Card>
      </div>

      {/* Audit Trail */}
      <Card className="space-y-4">
        <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <History className="h-5 w-5 text-forest-700" aria-hidden="true" />
          <span>Status Change Audit Trail</span>
        </h2>
        {details.history.length === 0 ? (
          <p className="text-sm text-slate-500">No history entries recorded.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 text-slate-500 uppercase">
                <tr>
                  <th className="py-2 pr-4">Date &amp; Time</th>
                  <th className="py-2 pr-4">Previous</th>
                  <th className="py-2 pr-4">New Status</th>
                  <th className="py-2 pr-4">Updated By</th>
                  <th className="py-2">Remarks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {details.history.map((h) => (
                  <tr key={h.id}>
                    <td className="py-2.5 pr-4 text-slate-600">{formatDateTime(h.created_at)}</td>
                    <td className="py-2.5 pr-4">{h.previous_status || '—'}</td>
                    <td className="py-2.5 pr-4">
                      <StatusBadge status={h.new_status} />
                    </td>
                    <td className="py-2.5 pr-4 font-medium text-slate-800">
                      {h.updated_by_name || 'System'}
                    </td>
                    <td className="py-2.5 text-slate-700">{h.remarks || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
