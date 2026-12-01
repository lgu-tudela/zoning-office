import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Printer, CheckSquare, ArrowRight, Info } from 'lucide-react';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { fetchRequirements } from '../services/catalogService';

export default function Requirements() {
  const [requirements, setRequirements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [checkedIds, setCheckedIds] = useState([]);

  useEffect(() => {
    fetchRequirements()
      .then(setRequirements)
      .finally(() => setLoading(false));
  }, []);

  const toggleCheck = (id) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2 max-w-2xl">
          <h1 className="text-3xl font-extrabold text-slate-900">
            Zoning / Locational Clearance Requirements
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Initial checklist based on the Municipal Zoning Office requirements document. Specific
            requirements remain configurable and subject to confirmation by the Municipal Zoning
            Office.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 no-print">
          <Button variant="secondary" onClick={() => window.print()}>
            <Printer className="h-4 w-4" aria-hidden="true" />
            <span>Print Checklist</span>
          </Button>
          <Link to="/apply">
            <Button variant="primary">
              <span>Apply Now</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </Link>
        </div>
      </header>

      <div className="rounded-xl border border-forest-200 bg-forest-50 p-4 text-xs text-forest-900 flex items-start gap-2.5">
        <Info className="h-4 w-4 shrink-0 text-forest-700 mt-0.5" aria-hidden="true" />
        <span>
          Use the checkboxes below to track your document preparation before printing or uploading
          your files online.
        </span>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading requirements checklist..." />
      ) : (
        <Card className="space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <CheckSquare className="h-5 w-5 text-forest-700" aria-hidden="true" />
              <span>Documentary Requirements Checklist</span>
            </h2>
            <span className="text-xs font-medium text-slate-500">
              {checkedIds.length} of {requirements.length} prepared
            </span>
          </div>

          <ol className="space-y-4">
            {requirements.map((req, index) => {
              const id = req.id || String(index);
              const isChecked = checkedIds.includes(id);
              const subItems = Array.isArray(req.sub_items) ? req.sub_items : [];
              return (
                <li
                  key={id}
                  className={`rounded-lg border p-4 transition-colors ${
                    isChecked ? 'border-forest-300 bg-forest-50/40' : 'border-slate-200 bg-white'
                  }`}
                >
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => toggleCheck(id)}
                      className="mt-1 h-4 w-4 rounded border-slate-300 text-forest-700 focus:ring-forest-600"
                    />
                    <div className="space-y-1.5 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-slate-900">
                          {index + 1}. {req.requirement_name}
                        </span>
                        {req.is_required && (
                          <span className="rounded bg-forest-100 px-2 py-0.5 text-[11px] font-semibold text-forest-800">
                            Required
                          </span>
                        )}
                      </div>
                      {req.description && (
                        <p className="text-xs text-slate-600">{req.description}</p>
                      )}
                      {subItems.length > 0 && (
                        <ul className="mt-2 grid gap-1 sm:grid-cols-2 text-xs text-slate-700 list-disc list-inside pl-1">
                          {subItems.map((sub) => (
                            <li key={sub}>{sub}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </label>
                </li>
              );
            })}
          </ol>
        </Card>
      )}
    </div>
  );
}
