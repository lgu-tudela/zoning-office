import React from 'react';
import { Calendar, Clock, AlertTriangle, CheckCircle2, MessageSquare } from 'lucide-react';
import Card from '../common/Card';
import StatusBadge from '../common/StatusBadge';
import { formatDateTime } from '../../utils/formatters';

export default function ApplicationStatus({ result }) {
  if (!result) return null;

  const missingReqs = Array.isArray(result.missing_requirements)
    ? result.missing_requirements
    : [];
  const history = Array.isArray(result.history) ? result.history : [];

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between border-b border-slate-100 pb-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-forest-700">
              Application Reference Number
            </p>
            <h2 className="mt-1 text-2xl font-bold text-slate-900 font-mono">
              {result.reference_number}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {result.project_name} &bull; {result.project_type}
            </p>
          </div>
          <div className="sm:text-right">
            <p className="text-xs text-slate-500 mb-1">Current Status</p>
            <StatusBadge status={result.status} />
          </div>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 text-sm">
          <div>
            <p className="text-xs font-medium text-slate-500">Project Category</p>
            <p className="mt-0.5 font-medium text-slate-800">{result.project_category || '—'}</p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Barangay</p>
            <p className="mt-0.5 font-medium text-slate-800">{result.barangay || '—'}</p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              Date Submitted
            </p>
            <p className="mt-0.5 font-medium text-slate-800">{formatDateTime(result.created_at)}</p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              Last Updated
            </p>
            <p className="mt-0.5 font-medium text-slate-800">{formatDateTime(result.updated_at)}</p>
          </div>
        </div>

        {/* Office Remarks */}
        <div className="mt-6 rounded-lg border border-slate-200 bg-slate-50 p-4">
          <h3 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-forest-700" aria-hidden="true" />
            Remarks from the Municipal Zoning Office
          </h3>
          <p className="mt-1.5 text-sm text-slate-700">
            {result.admin_remarks
              ? result.admin_remarks
              : 'No additional remarks posted yet. Your application is queued for office review.'}
          </p>
        </div>

        {/* Missing Requirements */}
        {missingReqs.length > 0 && (
          <div className="mt-4 rounded-lg border border-amber-300 bg-amber-50 p-4">
            <h3 className="text-sm font-semibold text-amber-900 flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-700" aria-hidden="true" />
              Missing or Pending Requirements
            </h3>
            <ul className="mt-2 list-disc list-inside space-y-1 text-sm text-amber-900">
              {missingReqs.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </div>
        )}
      </Card>

      {/* Status Timeline */}
      <Card>
        <h3 className="text-base font-bold text-slate-900 mb-4">Status History</h3>
        {history.length === 0 ? (
          <p className="text-sm text-slate-500">No status history entries recorded yet.</p>
        ) : (
          <ol className="relative border-l-2 border-forest-200 ml-3 space-y-5">
            {history.map((entry, idx) => (
              <li key={idx} className="ml-5">
                <span className="absolute -left-2.5 flex h-5 w-5 items-center justify-center rounded-full bg-forest-700 text-white ring-4 ring-white">
                  <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={entry.new_status} />
                  <span className="text-xs text-slate-500">{formatDateTime(entry.created_at)}</span>
                </div>
                {entry.remarks && <p className="mt-1.5 text-sm text-slate-700">{entry.remarks}</p>}
              </li>
            ))}
          </ol>
        )}
      </Card>
    </div>
  );
}
