import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, Shield, Users, MapPin, Phone, Mail, Clock, CheckCircle } from 'lucide-react';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import { SITE_CONFIG } from '../config/site';
import { fetchServices } from '../services/catalogService';

export default function About() {
  const [services, setServices] = useState([]);

  useEffect(() => {
    fetchServices().then(setServices);
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <header className="max-w-3xl space-y-3">
        <span className="text-xs font-bold uppercase tracking-wider text-forest-700">
          {SITE_CONFIG.lguName} &bull; {SITE_CONFIG.province}
        </span>
        <h1 className="text-3xl font-extrabold text-slate-900 sm:text-4xl">
          About the {SITE_CONFIG.officeName}
        </h1>
        <p className="text-base text-slate-600 leading-relaxed">
          Learn about the Municipal Zoning Office’s role in guiding orderly development, land-use
          compliance, and locational clearances across the Municipality of Tudela.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="space-y-3">
          <div className="flex items-center gap-2.5 text-forest-800">
            <Building2 className="h-5 w-5" aria-hidden="true" />
            <h2 className="text-lg font-bold text-slate-900">Office Introduction</h2>
          </div>
          <p className="text-sm leading-relaxed text-slate-700">
            {SITE_CONFIG.officeDescriptionPlaceholder}
          </p>
        </Card>

        <Card className="space-y-3">
          <div className="flex items-center gap-2.5 text-forest-800">
            <Shield className="h-5 w-5" aria-hidden="true" />
            <h2 className="text-lg font-bold text-slate-900">Mandate &amp; Responsibilities</h2>
          </div>
          <p className="text-sm leading-relaxed text-slate-700">{SITE_CONFIG.mandatePlaceholder}</p>
        </Card>
      </div>

      {/* Services Provided */}
      <Card className="space-y-4">
        <h2 className="text-xl font-bold text-slate-900">Services Provided</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((svc) => (
            <div
              key={svc.id || svc.service_name}
              className="flex items-start gap-2.5 rounded-lg border border-slate-100 bg-slate-50 p-3.5"
            >
              <CheckCircle className="h-4 w-4 shrink-0 text-forest-700 mt-0.5" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-slate-900">{svc.service_name}</p>
                <p className="text-xs text-slate-600 mt-0.5 line-clamp-2">{svc.description}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="pt-2">
          <Link to="/services">
            <Button variant="secondary">Explore Full Service Details</Button>
          </Link>
        </div>
      </Card>

      {/* Personnel */}
      <Card className="space-y-4">
        <div className="flex items-center gap-2.5">
          <Users className="h-5 w-5 text-forest-700" aria-hidden="true" />
          <h2 className="text-xl font-bold text-slate-900">
            Office Personnel
          </h2>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {SITE_CONFIG.personnelPlaceholders.map((person) => (
            <div
              key={person.role}
              className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-1.5"
            >
              <p className="text-xs font-semibold uppercase tracking-wider text-forest-700">
                {person.role}
              </p>
              <p className="text-sm font-bold text-slate-900">{person.name}</p>
              <p className="text-xs text-slate-600">{person.details}</p>
            </div>
          ))}
        </div>
      </Card>

      {/* Office Location, Contact & Hours */}
      <Card className="bg-forest-900 text-white border-forest-800">
        <h2 className="text-xl font-bold text-white mb-4">
          Office Location, Contact Details &amp; Hours (Placeholders)
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 text-sm text-forest-100">
          <div className="flex items-start gap-2.5">
            <MapPin className="h-4 w-4 shrink-0 text-gold-400 mt-0.5" aria-hidden="true" />
            <div>
              <p className="text-xs font-semibold text-gold-300">Office Location</p>
              <p className="mt-0.5">{SITE_CONFIG.addressPlaceholder}</p>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <Phone className="h-4 w-4 shrink-0 text-gold-400 mt-0.5" aria-hidden="true" />
            <div>
              <p className="text-xs font-semibold text-gold-300">Contact Number</p>
              <p className="mt-0.5">{SITE_CONFIG.contactNumberPlaceholder}</p>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <Mail className="h-4 w-4 shrink-0 text-gold-400 mt-0.5" aria-hidden="true" />
            <div>
              <p className="text-xs font-semibold text-gold-300">Email Address</p>
              <p className="mt-0.5 break-all">{SITE_CONFIG.emailPlaceholder}</p>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <Clock className="h-4 w-4 shrink-0 text-gold-400 mt-0.5" aria-hidden="true" />
            <div>
              <p className="text-xs font-semibold text-gold-300">Office Hours</p>
              <p className="mt-0.5">{SITE_CONFIG.officeHoursPlaceholder}</p>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
