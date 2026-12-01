import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, Clock } from 'lucide-react';
import { SITE_CONFIG } from '../../config/site';
import Modal from '../common/Modal';

export default function Footer() {
  const [policyModal, setPolicyModal] = useState(null); // 'privacy' | 'terms' | null
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-forest-950 text-forest-100 border-t border-forest-800 no-print">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          {/* Office identity */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="flex items-center gap-1.5 shrink-0">
                <img
                  src={`${import.meta.env.BASE_URL}tudela-seal.png`}
                  alt="Official Seal of LGU Tudela"
                  className="h-10 w-10 rounded-full bg-white p-0.5 object-contain ring-1 ring-gold-400/70"
                />
                <img
                  src={`${import.meta.env.BASE_URL}zoning-office-logo.jpg`}
                  alt="Office of the Zoning Administrator Logo"
                  className="h-10 w-10 rounded-full bg-white p-0.5 object-contain ring-1 ring-gold-400/70"
                />
              </div>
              <div>
                <h2 className="text-base font-bold text-white">{SITE_CONFIG.officeName}</h2>
                <p className="text-xs text-gold-300">{SITE_CONFIG.lguName}</p>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-forest-200/90">
              {SITE_CONFIG.province}. Serving residents, property owners, businesses, and developers
              with accessible zoning information and online service intake.
            </p>
          </div>

          {/* Contact & Hours */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-gold-300">
              Office Information
            </h3>
            <ul className="space-y-2.5 text-sm text-forest-200">
              <li className="flex items-start gap-2">
                <MapPin className="h-4 w-4 shrink-0 mt-0.5 text-gold-400" aria-hidden="true" />
                <span>{SITE_CONFIG.addressPlaceholder}</span>
              </li>
              <li className="flex items-start gap-2">
                <Phone className="h-4 w-4 shrink-0 mt-0.5 text-gold-400" aria-hidden="true" />
                <span>{SITE_CONFIG.contactNumberPlaceholder}</span>
              </li>
              <li className="flex items-start gap-2">
                <Mail className="h-4 w-4 shrink-0 mt-0.5 text-gold-400" aria-hidden="true" />
                <span className="break-all">{SITE_CONFIG.emailPlaceholder}</span>
              </li>
              <li className="flex items-start gap-2">
                <Clock className="h-4 w-4 shrink-0 mt-0.5 text-gold-400" aria-hidden="true" />
                <span>{SITE_CONFIG.officeHoursPlaceholder}</span>
              </li>
            </ul>
          </div>

          {/* Useful Links */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-gold-300">
              Useful Links
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/services" className="hover:text-gold-300 transition-colors">
                  Zoning Services
                </Link>
              </li>
              <li>
                <Link to="/requirements" className="hover:text-gold-300 transition-colors">
                  Clearance Requirements
                </Link>
              </li>
              <li>
                <Link to="/fees" className="hover:text-gold-300 transition-colors">
                  Fees &amp; Computation
                </Link>
              </li>
              <li>
                <Link to="/apply" className="hover:text-gold-300 transition-colors">
                  Online Application
                </Link>
              </li>
              <li>
                <Link to="/track" className="hover:text-gold-300 transition-colors">
                  Track Application
                </Link>
              </li>
              <li>
                <Link to="/zoning-map" className="hover:text-gold-300 transition-colors">
                  Interactive Zoning Map
                </Link>
              </li>
            </ul>
          </div>

          {/* Portal Notices */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-gold-300">
              Policies &amp; Portal Access
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => setPolicyModal('privacy')}
                  className="text-left hover:text-gold-300 transition-colors"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setPolicyModal('terms')}
                  className="text-left hover:text-gold-300 transition-colors"
                >
                  Terms &amp; Official Disclaimer
                </button>
              </li>
              <li>
                <Link to="/announcements" className="hover:text-gold-300 transition-colors">
                  Office Announcements
                </Link>
              </li>
              <li>
                <Link to="/admin/login" className="hover:text-gold-300 transition-colors">
                  Authorized Staff Login
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-forest-800 pt-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between text-xs text-forest-300">
          <p>
            &copy; {currentYear} {SITE_CONFIG.officeName}, {SITE_CONFIG.lguName}, Misamis Occidental.
            All rights reserved.
          </p>
          <p>
              Website by Kristel Anne P. Bation
          </p>
        </div>
      </div>

      <Modal
        isOpen={policyModal === 'privacy'}
        onClose={() => setPolicyModal(null)}
        title="Privacy Policy"
      >
        <div className="space-y-3 text-sm leading-relaxed">
          <p>
            Official Data Privacy Act (RA 10173) compliance
            notices and Municipal Data Protection Officer contact details will be added here once
            finalized by {SITE_CONFIG.lguName}.
          </p>
          <p>
            Information and supporting documents submitted through the Municipal Zoning Services
            Portal are collected solely for evaluating zoning inquiries and Locational Clearance
            applications, and are accessible only to authorized Municipal Zoning Office personnel.
          </p>
        </div>
      </Modal>

      <Modal
        isOpen={policyModal === 'terms'}
        onClose={() => setPolicyModal(null)}
        title="Terms of Use & Official Disclaimer"
      >
        <div className="space-y-3 text-sm leading-relaxed">
          <p>{SITE_CONFIG.legalDisclaimers.applicationSubmission}</p>
          <p>{SITE_CONFIG.legalDisclaimers.feeEstimate}</p>
          <p>{SITE_CONFIG.legalDisclaimers.zoningMap}</p>
        </div>
      </Modal>
    </footer>
  );
}
