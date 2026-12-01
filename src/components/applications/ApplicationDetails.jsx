import React from 'react';
import StatusBadge from '../common/StatusBadge';
import { formatDateTime, formatPHP } from '../../utils/formatters';

export default function ApplicationDetails({ application }) {
  if (!application) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-forest-700">
            Reference Number
          </p>
          <h2 className="text-xl font-bold text-slate-900 font-mono">
            {application.reference_number}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Submitted {formatDateTime(application.created_at)}
          </p>
        </div>
        <StatusBadge status={application.status} />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-2 text-sm">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Applicant Information
          </h3>
          <p>
            <span className="font-medium text-slate-600">Full Name:</span>{' '}
            <span className="text-slate-900">{application.applicant_name}</span>
          </p>
          <p>
            <span className="font-medium text-slate-600">Contact Number:</span>{' '}
            <span className="text-slate-900">{application.contact_number}</span>
          </p>
          <p>
            <span className="font-medium text-slate-600">Email:</span>{' '}
            <span className="text-slate-900">{application.email}</span>
          </p>
          <p>
            <span className="font-medium text-slate-600">Address:</span>{' '}
            <span className="text-slate-900">{application.address}</span>
          </p>
        </div>

        <div className="space-y-2 text-sm">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Property Information
          </h3>
          <p>
            <span className="font-medium text-slate-600">Location:</span>{' '}
            <span className="text-slate-900">{application.property_location}</span>
          </p>
          <p>
            <span className="font-medium text-slate-600">Barangay:</span>{' '}
            <span className="text-slate-900">{application.barangay}</span>
          </p>
          <p>
            <span className="font-medium text-slate-600">Lot / Block / Survey:</span>{' '}
            <span className="text-slate-900">
              Lot {application.lot_number}
              {application.block_number ? `, Block ${application.block_number}` : ''}
              {application.survey_number ? `, Survey ${application.survey_number}` : ''}
            </span>
          </p>
          {application.property_identification_number && (
            <p>
              <span className="font-medium text-slate-600">PIN:</span>{' '}
              <span className="text-slate-900">{application.property_identification_number}</span>
            </p>
          )}
          <p>
            <span className="font-medium text-slate-600">Property Area:</span>{' '}
            <span className="text-slate-900">{application.property_area} sq.m.</span>
          </p>
          <p>
            <span className="font-medium text-slate-600">Ownership:</span>{' '}
            <span className="text-slate-900">{application.property_ownership}</span>
          </p>
        </div>
      </div>

      <div className="space-y-2 text-sm border-t border-slate-100 pt-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Project Details &amp; Assessment
        </h3>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <p>
            <span className="font-medium text-slate-600">Project Name:</span>{' '}
            <span className="text-slate-900">{application.project_name}</span>
          </p>
          <p>
            <span className="font-medium text-slate-600">Service / Type:</span>{' '}
            <span className="text-slate-900">{application.project_type}</span>
          </p>
          <p>
            <span className="font-medium text-slate-600">Category:</span>{' '}
            <span className="text-slate-900">{application.project_category}</span>
          </p>
          <p>
            <span className="font-medium text-slate-600">Declared Cost:</span>{' '}
            <span className="text-slate-900">{formatPHP(application.project_cost)}</span>
          </p>
          <p>
            <span className="font-medium text-slate-600">Building Area:</span>{' '}
            <span className="text-slate-900">{application.building_area} sq.m.</span>
          </p>
          <p>
            <span className="font-medium text-slate-600">Portal Fee Estimate:</span>{' '}
            <span className="text-slate-900">
              {application.estimated_fee != null ? formatPHP(application.estimated_fee) : '—'}
            </span>
          </p>
        </div>
        <p className="pt-1">
          <span className="font-medium text-slate-600">Project Description:</span>{' '}
          <span className="text-slate-900">{application.project_description}</span>
        </p>
      </div>
    </div>
  );
}
