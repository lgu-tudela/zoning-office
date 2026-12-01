import React from 'react';
import { Link } from 'react-router-dom';
import { Search, Eye } from 'lucide-react';
import Card from '../components/common/Card';
import StatusBadge from '../components/common/StatusBadge';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { useApplications } from '../hooks/useApplications';
import { APPLICATION_STATUSES } from '../config/site';
import { formatDate } from '../utils/formatters';

export default function Applications() {
  const {
    applications,
    loading,
    error,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
  } = useApplications();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Applications Management</h1>
        <p className="text-sm text-slate-600">
          Search, filter, and open submitted zoning applications for document verification and
          status updates.
        </p>
      </div>

      <Card padding="p-4">
        <div className="grid gap-3 md:grid-cols-3">
          <div className="relative md:col-span-2">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by reference number, applicant name, project, or barangay..."
              aria-label="Search applications"
              className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-4 py-2 text-sm text-slate-900 focus:border-forest-600 focus:outline-none focus:ring-2 focus:ring-forest-600"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-forest-600 focus:outline-none focus:ring-2 focus:ring-forest-600"
          >
            <option value="ALL">All Statuses</option>
            {APPLICATION_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </Card>

      {error && (
        <Card className="border-red-200 bg-red-50 text-sm text-red-800">{error}</Card>
      )}

      <Card padding="p-0" className="overflow-hidden">
        {loading ? (
          <div className="p-8">
            <LoadingSpinner label="Loading applications..." />
          </div>
        ) : applications.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No applications matched the current filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-600">
                <tr>
                  <th className="px-4 py-3">Reference No.</th>
                  <th className="px-4 py-3">Applicant</th>
                  <th className="px-4 py-3">Project / Category</th>
                  <th className="px-4 py-3">Barangay</th>
                  <th className="px-4 py-3">Submitted</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {applications.map((app) => (
                  <tr key={app.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-forest-900">
                      {app.reference_number}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900">{app.applicant_name}</p>
                      <p className="text-xs text-slate-500">{app.email}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-800">{app.project_name}</p>
                      <p className="text-xs text-slate-500">{app.project_category}</p>
                    </td>
                    <td className="px-4 py-3 text-slate-700">{app.barangay}</td>
                    <td className="px-4 py-3 text-xs text-slate-500">
                      {formatDate(app.created_at)}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={app.status} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        to={`/admin/applications/${app.id}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-forest-300 bg-white px-2.5 py-1.5 text-xs font-medium text-forest-800 hover:bg-forest-50"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Review</span>
                      </Link>
                    </td>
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
