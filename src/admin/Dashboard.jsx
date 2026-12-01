import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Clock, SearchCheck, CheckCircle2, XCircle, PackageCheck } from 'lucide-react';
import Card from '../components/common/Card';
import StatusBadge from '../components/common/StatusBadge';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { useApplications } from '../hooks/useApplications';
import { APPLICATION_STATUSES } from '../config/site';
import { formatDate } from '../utils/formatters';

export default function Dashboard() {
  const { applications, loading, error } = useApplications();

  const stats = useMemo(() => {
    const countBy = (status) => applications.filter((a) => a.status === status).length;
    const pendingCount =
      countBy('Submitted') +
      countBy('Pending Requirements') +
      countBy('For Inspection') +
      countBy('For Assessment');

    return [
      { label: 'Total Applications', value: applications.length, icon: FileText, color: 'text-forest-800 bg-forest-50' },
      { label: 'Pending Action', value: pendingCount, icon: Clock, color: 'text-amber-800 bg-amber-50' },
      { label: 'Under Review', value: countBy('Under Review'), icon: SearchCheck, color: 'text-blue-800 bg-blue-50' },
      { label: 'Approved', value: countBy('Approved'), icon: CheckCircle2, color: 'text-emerald-800 bg-emerald-50' },
      { label: 'Rejected', value: countBy('Rejected'), icon: XCircle, color: 'text-red-800 bg-red-50' },
      { label: 'Ready for Release', value: countBy('Ready for Release'), icon: PackageCheck, color: 'text-gold-800 bg-gold-50' },
    ];
  }, [applications]);

  const statusBreakdown = useMemo(
    () =>
      APPLICATION_STATUSES.map((status) => ({
        status,
        count: applications.filter((a) => a.status === status).length,
      })),
    [applications]
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Admin Dashboard Overview</h1>
        <p className="text-sm text-slate-600">
          Monitor zoning applications, review queues, and portal status breakdowns.
        </p>
      </div>

      {error && (
        <Card className="border-red-200 bg-red-50 text-sm text-red-800">{error}</Card>
      )}

      {loading ? (
        <LoadingSpinner label="Loading dashboard metrics..." />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {stats.map((item) => {
              const Icon = item.icon;
              return (
                <Card key={item.label} padding="p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-medium text-slate-500">{item.label}</p>
                      <p className="mt-1 text-3xl font-extrabold text-slate-900">{item.value}</p>
                    </div>
                    <div className={`rounded-xl p-3 ${item.color}`}>
                      <Icon className="h-6 w-6" aria-hidden="true" />
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {/* Recent Applications */}
            <Card className="lg:col-span-2">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                <h2 className="text-base font-bold text-slate-900">Recent Applications</h2>
                <Link
                  to="/admin/applications"
                  className="text-xs font-semibold text-forest-800 hover:underline"
                >
                  View All &rarr;
                </Link>
              </div>
              {applications.length === 0 ? (
                <p className="text-sm text-slate-500 py-6 text-center">
                  No applications recorded yet.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
                      <tr>
                        <th className="py-2 pr-4">Reference</th>
                        <th className="py-2 pr-4">Applicant</th>
                        <th className="py-2 pr-4">Date</th>
                        <th className="py-2">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {applications.slice(0, 8).map((app) => (
                        <tr key={app.id} className="hover:bg-slate-50">
                          <td className="py-2.5 pr-4 font-mono text-xs font-semibold text-forest-900">
                            <Link
                              to={`/admin/applications/${app.id}`}
                              className="hover:underline"
                            >
                              {app.reference_number}
                            </Link>
                          </td>
                          <td className="py-2.5 pr-4 text-slate-800">{app.applicant_name}</td>
                          <td className="py-2.5 pr-4 text-xs text-slate-500">
                            {formatDate(app.created_at)}
                          </td>
                          <td className="py-2.5">
                            <StatusBadge status={app.status} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>

            {/* Status Breakdown */}
            <Card>
              <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3 mb-4">
                Status Breakdown
              </h2>
              <ul className="space-y-2.5 text-sm">
                {statusBreakdown.map((item) => (
                  <li key={item.status} className="flex items-center justify-between">
                    <StatusBadge status={item.status} />
                    <span className="font-bold text-slate-800">{item.count}</span>
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
