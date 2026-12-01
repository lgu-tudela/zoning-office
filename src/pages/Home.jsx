import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FileCheck2,
  Award,
  ClipboardList,
  Calculator,
  Search,
  Map as MapIcon,
  ArrowRight,
  MapPin,
  Phone,
  Mail,
  Clock,
  Megaphone,
  Building2,
} from 'lucide-react';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import ServiceList from '../components/services/ServiceList';
import { SITE_CONFIG } from '../config/site';
import { fetchServices } from '../services/catalogService';
import { useAnnouncements } from '../hooks/useAnnouncements';
import { formatDate } from '../utils/formatters';

const QUICK_ACCESS = [
  {
    title: 'Zoning / Locational Clearance',
    desc: 'Apply online for building and land-use locational clearance.',
    to: '/apply?service=Zoning%20%2F%20Locational%20Clearance',
    icon: FileCheck2,
  },
  {
    title: 'Zoning Certification',
    desc: 'Request official zoning classification certification.',
    to: '/apply?service=Zoning%20Certification',
    icon: Award,
  },
  {
    title: 'Requirements Checklist',
    desc: 'View and print required documents before filing.',
    to: '/requirements',
    icon: ClipboardList,
  },
  {
    title: 'Fees & Computation',
    desc: 'Browse the fee schedule and compute estimated clearance fees.',
    to: '/fees',
    icon: Calculator,
  },
  {
    title: 'Application Tracking',
    desc: 'Check real-time review status using your reference number.',
    to: '/track',
    icon: Search,
  },
  {
    title: 'Interactive Zoning Map',
    desc: 'Explore Tudela zoning layers and land-use map.',
    to: '/zoning-map',
    icon: MapIcon,
  },
];

const APPLICATION_STEPS = [
  {
    step: '01',
    title: 'Review Requirements & Fees',
    detail:
      'Check the documentary checklist and compute an estimated fee for your project category.',
  },
  {
    step: '02',
    title: 'Submit Application Online',
    detail:
      'Complete the application form, upload scanned requirements, and receive your reference number.',
  },
  {
    step: '03',
    title: 'Office Review & Inspection',
    detail:
      'Zoning personnel review your submission, verify site compliance, and issue assessment details.',
  },
  {
    step: '04',
    title: 'Assessment & Clearance Release',
    detail:
      'Settle official fees at the Municipal Treasurer’s Office (MTO) and claim your approved clearance.',
  },
];

export default function Home() {
  const [services, setServices] = useState([]);
  const { announcements } = useAnnouncements();

  useEffect(() => {
    fetchServices().then((data) => setServices(data.slice(0, 3)));
  }, []);

  return (
    <div>
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-forest-950 via-forest-900 to-forest-800 text-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="max-w-3xl space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-gold-400/40 bg-forest-800/80 px-3.5 py-1 text-xs font-semibold text-gold-300">
              <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{SITE_CONFIG.lguName}, Misamis Occidental</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
              {SITE_CONFIG.officeName}
            </h1>
            <p className="text-base leading-relaxed text-forest-100 sm:text-lg">
              Welcome to the Municipal Zoning Services Portal of Tudela, Misamis Occidental. Access
              zoning requirements, fee schedules, interactive land-use mapping, online clearance
              applications, and real-time application tracking in one accessible platform.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link to="/apply">
                <Button variant="accent" size="lg">
                  <span>Apply for a Zoning Service</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </Link>
              <Link to="/zoning-map">
                <Button
                  variant="secondary"
                  size="lg"
                  className="border-white/30 bg-white/10 text-white hover:bg-white/20"
                >
                  <MapIcon className="h-4 w-4" aria-hidden="true" />
                  <span>View Zoning Map</span>
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Access Cards */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-slate-900">Quick Access Services</h2>
          <p className="mt-1 text-sm text-slate-600">
            Jump directly to the most requested Municipal Zoning Office tools and guides.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {QUICK_ACCESS.map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.title} to={item.to} className="group">
                <Card className="h-full transition-all group-hover:border-forest-400 group-hover:shadow-md">
                  <div className="flex items-start gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-forest-50 text-forest-800 border border-forest-200 group-hover:bg-forest-800 group-hover:text-gold-300 transition-colors">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div className="space-y-1">
                      <h3 className="text-base font-bold text-slate-900 group-hover:text-forest-800">
                        {item.title}
                      </h3>
                      <p className="text-xs leading-relaxed text-slate-600">{item.desc}</p>
                    </div>
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      </section>

      {/* About the Zoning Office */}
      <section className="bg-white border-y border-slate-200">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
            <div className="space-y-4">
              <span className="text-xs font-bold uppercase tracking-wider text-forest-700">
                About the Office
              </span>
              <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
                Promoting Orderly Land Use &amp; Sustainable Development in Tudela
              </h2>
              <p className="text-sm leading-relaxed text-slate-600">
                The Municipal Zoning Office assists residents, property owners, businesses, and
                developers in ensuring proposed structures and land uses align with local zoning
                regulations.
              </p>
              <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4 text-xs text-slate-600">
                {SITE_CONFIG.officeDescriptionPlaceholder}
              </div>
              <div className="pt-1">
                <Link to="/about">
                  <Button variant="secondary">
                    <span>Read More About the Office</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </Link>
              </div>
            </div>

            {/* Application Process Steps */}
            <div className="rounded-2xl bg-forest-50 border border-forest-200 p-6 sm:p-8">
              <h3 className="text-lg font-bold text-forest-950 mb-5">
                Step-by-Step Application Process
              </h3>
              <div className="space-y-4">
                {APPLICATION_STEPS.map((s) => (
                  <div key={s.step} className="flex items-start gap-3.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-forest-800 text-xs font-bold text-gold-300">
                      {s.step}
                    </span>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">{s.title}</h4>
                      <p className="text-xs leading-relaxed text-slate-600 mt-0.5">{s.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Services */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Featured Zoning Services</h2>
            <p className="mt-1 text-sm text-slate-600">
              Clearances, certifications, and land-use inquiries available through the office.
            </p>
          </div>
          <Link to="/services" className="text-sm font-semibold text-forest-800 hover:underline">
            View All Services &rarr;
          </Link>
        </div>
        <ServiceList services={services} />
      </section>

      {/* Announcements & Contact Summary */}
      <section className="bg-white border-t border-slate-200">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-3">
            {/* Latest Announcements */}
            <div className="lg:col-span-2 space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                  <Megaphone className="h-5 w-5 text-forest-700" aria-hidden="true" />
                  <span>Latest Announcements</span>
                </h2>
                <Link
                  to="/announcements"
                  className="text-sm font-semibold text-forest-800 hover:underline"
                >
                  All Advisories &rarr;
                </Link>
              </div>
              <div className="space-y-4">
                {announcements.slice(0, 2).map((item) => (
                  <Card key={item.id} padding="p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-base font-bold text-slate-900">{item.title}</h3>
                      <span className="text-xs text-slate-500">
                       
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">{item.content}</p>
                  </Card>
                ))}
              </div>
            </div>

            {/* Contact Card */}
            <Card className="bg-forest-900 text-white border-forest-800 flex flex-col justify-between">
              <div className="space-y-4">
                <h2 className="text-xl font-bold text-white">Contact the Zoning Office</h2>
               
                <ul className="space-y-3 text-sm text-forest-100 pt-2">
                  <li className="flex items-start gap-2.5">
                    <MapPin className="h-4 w-4 shrink-0 text-gold-400 mt-0.5" aria-hidden="true" />
                    <span>{SITE_CONFIG.addressPlaceholder}</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Phone className="h-4 w-4 shrink-0 text-gold-400 mt-0.5" aria-hidden="true" />
                    <span>{SITE_CONFIG.contactNumberPlaceholder}</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Mail className="h-4 w-4 shrink-0 text-gold-400 mt-0.5" aria-hidden="true" />
                    <span className="break-all">{SITE_CONFIG.emailPlaceholder}</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Clock className="h-4 w-4 shrink-0 text-gold-400 mt-0.5" aria-hidden="true" />
                    <span>{SITE_CONFIG.officeHoursPlaceholder}</span>
                  </li>
                </ul>
              </div>
              <div className="mt-6">
                <Link to="/contact">
                  <Button variant="accent" className="w-full">
                    View Contact &amp; Location Details
                  </Button>
                </Link>
              </div>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
}
