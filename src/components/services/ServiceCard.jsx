import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, FileCheck2, Coins } from 'lucide-react';
import Card from '../common/Card';
import Button from '../common/Button';

export default function ServiceCard({ service }) {
  return (
    <Card className="flex flex-col justify-between h-full hover:border-forest-300 transition-colors">
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-lg font-bold text-forest-900">{service.service_name}</h3>
          <span className="shrink-0 rounded-full bg-forest-50 px-2.5 py-0.5 text-xs font-medium text-forest-800 border border-forest-200">
            Zoning Service
          </span>
        </div>

        <p className="text-sm leading-relaxed text-slate-600">{service.description}</p>

        <div className="space-y-2.5 border-t border-slate-100 pt-3 text-xs text-slate-600">
          <div className="flex items-start gap-2">
            <FileCheck2 className="h-4 w-4 shrink-0 text-forest-700 mt-0.5" aria-hidden="true" />
            <div>
              <span className="font-semibold text-slate-800">Requirements: </span>
              <span>{service.requirements}</span>
            </div>
          </div>

          <div className="flex items-start gap-2">
            <Coins className="h-4 w-4 shrink-0 text-gold-600 mt-0.5" aria-hidden="true" />
            <div>
              <span className="font-semibold text-slate-800">Fees: </span>
              <span>{service.fees_description}</span>
            </div>
          </div>

          <div className="flex items-start gap-2">
            <Clock className="h-4 w-4 shrink-0 text-slate-500 mt-0.5" aria-hidden="true" />
            <div>
              <span className="font-semibold text-slate-800">Processing Time: </span>
              <span>{service.processing_time}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 pt-4 border-t border-slate-100 flex flex-wrap items-center gap-2">
        {service.can_apply_online !== false ? (
          <Link
            to={`/apply?service=${encodeURIComponent(service.service_name)}`}
            className="flex-1"
          >
            <Button variant="primary" className="w-full">
              <span>Apply</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </Link>
        ) : (
          <Link to="/contact" className="flex-1">
            <Button variant="secondary" className="w-full">
              <span>Inquire at Office</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </Link>
        )}
      </div>
    </Card>
  );
}
