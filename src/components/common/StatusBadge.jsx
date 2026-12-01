import React from 'react';

const STATUS_STYLES = {
  Submitted: 'bg-slate-100 text-slate-800 border-slate-300',
  'Under Review': 'bg-blue-50 text-blue-800 border-blue-200',
  'Pending Requirements': 'bg-amber-50 text-amber-800 border-amber-300',
  'For Inspection': 'bg-indigo-50 text-indigo-800 border-indigo-200',
  'For Assessment': 'bg-purple-50 text-purple-800 border-purple-200',
  Approved: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Rejected: 'bg-red-50 text-red-800 border-red-200',
  'Ready for Release': 'bg-gold-100 text-gold-900 border-gold-300',
  Released: 'bg-forest-100 text-forest-900 border-forest-300',
};

export default function StatusBadge({ status }) {
  const classes = STATUS_STYLES[status] || 'bg-slate-100 text-slate-700 border-slate-300';
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${classes}`}
    >
      {status || 'Unknown'}
    </span>
  );
}
