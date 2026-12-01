import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, Clock, Map as MapIcon, Info, ExternalLink } from 'lucide-react';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import { SITE_CONFIG } from '../config/site';

export default function Contact() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      <header className="max-w-2xl space-y-2">
        <h1 className="text-3xl font-extrabold text-slate-900">Contact the Zoning Office</h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          Reach out to the {SITE_CONFIG.officeName}, {SITE_CONFIG.lguName}, {SITE_CONFIG.province}.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="space-y-5">
          <div>
            <h2 className="text-xl font-bold text-forest-900">{SITE_CONFIG.officeName}</h2>
            <p className="text-sm font-medium text-slate-600">
              {SITE_CONFIG.lguName}, {SITE_CONFIG.province}
            </p>
          </div>

          <ul className="space-y-4 text-sm text-slate-700 pt-2">
            <li className="flex items-start gap-3">
              <MapPin className="h-5 w-5 shrink-0 text-forest-700 mt-0.5" aria-hidden="true" />
              <div>
                <p className="font-semibold text-slate-900">Office Address</p>
                <p>{SITE_CONFIG.addressPlaceholder}</p>
                <a
                  href={SITE_CONFIG.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-flex items-center gap-1 text-sm font-medium text-forest-800 hover:text-forest-600"
                >
                  <span>View on Google Maps</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <Phone className="h-5 w-5 shrink-0 text-forest-700 mt-0.5" aria-hidden="true" />
              <div>
                <p className="font-semibold text-slate-900">Contact Number</p>
                <p>{SITE_CONFIG.contactNumberPlaceholder}</p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <Mail className="h-5 w-5 shrink-0 text-forest-700 mt-0.5" aria-hidden="true" />
              <div>
                <p className="font-semibold text-slate-900">Email Address</p>
                <p className="break-all">{SITE_CONFIG.emailPlaceholder}</p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <Clock className="h-5 w-5 shrink-0 text-forest-700 mt-0.5" aria-hidden="true" />
              <div>
                <p className="font-semibold text-slate-900">Office Hours</p>
                <p>{SITE_CONFIG.officeHoursPlaceholder}</p>
              </div>
            </li>
          </ul>
        </Card>

        <Card className="flex flex-col justify-between bg-slate-50 space-y-4">
          <div className="space-y-3">
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <MapIcon className="h-5 w-5 text-forest-700" aria-hidden="true" />
              <span>Office Location Map</span>
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Open the Municipal Hall location in Google Maps for directions.
            </p>
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <iframe
                title="Municipal Hall, Tudela on Google Maps"
                src={`https://maps.google.com/maps?q=${encodeURIComponent(
                  SITE_CONFIG.addressPlaceholder
                )}&z=16&output=embed`}
                className="h-64 w-full"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
              <a
                href={SITE_CONFIG.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 border-t border-slate-200 px-4 py-3 text-sm font-semibold text-forest-800 hover:bg-forest-50"
              >
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
                <span>Open in Google Maps</span>
              </a>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
