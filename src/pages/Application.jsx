import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import ApplicationForm from '../components/applications/ApplicationForm';
import { fetchActiveFeeRules } from '../services/feeService';
import { DEFAULT_FEE_RULES } from '../config/fees';

export default function Application() {
  const [searchParams] = useSearchParams();
  const initialService = searchParams.get('service') || '';
  const [feeRules, setFeeRules] = useState(DEFAULT_FEE_RULES);

  useEffect(() => {
    fetchActiveFeeRules().then(setFeeRules);
  }, []);

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-extrabold text-slate-900">
          Online Zoning / Locational Clearance Application
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          Complete the form below and attach your supporting documents. Before submitting, review
          the{' '}
          <Link to="/requirements" className="font-semibold text-forest-800 underline">
            Requirements Checklist
          </Link>{' '}
          and{' '}
          <Link to="/fees" className="font-semibold text-forest-800 underline">
            Fee Calculator
          </Link>
          .
        </p>
      </header>

      <ApplicationForm initialService={initialService} feeRules={feeRules} />
    </div>
  );
}
