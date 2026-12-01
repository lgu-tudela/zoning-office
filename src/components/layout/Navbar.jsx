import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X, ShieldCheck, FilePlus2 } from 'lucide-react';
import { SITE_CONFIG } from '../../config/site';

const NAV_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/about', label: 'About' },
  { to: '/services', label: 'Services' },
  { to: '/requirements', label: 'Requirements' },
  { to: '/fees', label: 'Fees' },
  { to: '/zoning-map', label: 'Zoning Map' },
  { to: '/track', label: 'Track' },
  { to: '/announcements', label: 'Announcements' },
  { to: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const lguSealSrc = `${import.meta.env.BASE_URL}tudela-seal.png`;
  const zoningLogoSrc = `${import.meta.env.BASE_URL}zoning-office-logo.jpg`;

  const linkClass = ({ isActive }) =>
    `px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? 'bg-forest-800 text-gold-300'
        : 'text-forest-50 hover:bg-forest-800/80 hover:text-white'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-forest-900 text-white shadow-md border-b border-forest-800 no-print">
      {/* Top municipal bar */}
      <div className="bg-forest-950/90 border-b border-forest-800/80 text-xs text-forest-100">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-1.5 sm:px-6 lg:px-8">
          <span>
            {SITE_CONFIG.lguName} &bull; {SITE_CONFIG.province}
          </span>
          <div className="flex items-center gap-4">
            <Link
              to="/admin/login"
              className="inline-flex items-center gap-1 text-gold-300 hover:text-gold-200 transition-colors"
            >
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Staff Portal</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Main navigation */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-3 min-w-0">
          <div className="flex items-center gap-1.5 shrink-0">
            <img
              src={lguSealSrc}
              alt="Official Seal of the Municipality of Tudela, Misamis Occidental"
              className="h-11 w-11 rounded-full bg-white p-0.5 object-contain ring-2 ring-gold-400/80"
            />
            <img
              src={zoningLogoSrc}
              alt="Office of the Zoning Administrator Logo"
              className="h-11 w-11 rounded-full bg-white p-0.5 object-contain ring-2 ring-gold-400/80"
            />
          </div>
          <div className="min-w-0">
            <p className="truncate text-base font-bold leading-tight text-white sm:text-lg">
              {SITE_CONFIG.officeName}
            </p>
            <p className="truncate text-xs text-gold-300 font-medium">
              {SITE_CONFIG.lguName}, Misamis Occidental
            </p>
          </div>
        </Link>

        {/* Desktop nav */}
        <nav aria-label="Primary navigation" className="hidden xl:flex items-center gap-1">
          {NAV_LINKS.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className={linkClass}>
              {item.label}
            </NavLink>
          ))}
          <Link
            to="/apply"
            className="ml-2 inline-flex items-center gap-1.5 rounded-lg bg-gold-400 px-3.5 py-2 text-sm font-semibold text-forest-950 hover:bg-gold-300 transition-colors"
          >
            <FilePlus2 className="h-4 w-4" aria-hidden="true" />
            <span>Apply Online</span>
          </Link>
        </nav>

        {/* Mobile menu toggle */}
        <div className="flex items-center gap-2 xl:hidden">
          <Link
            to="/apply"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-gold-400 px-3 py-2 text-xs font-semibold text-forest-950 hover:bg-gold-300"
          >
            <FilePlus2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Apply</span>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="rounded-lg p-2 text-forest-100 hover:bg-forest-800 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400"
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-forest-800 bg-forest-900 px-4 pb-4 pt-2 xl:hidden"
        >
          <div className="grid gap-1 sm:grid-cols-2">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={linkClass}
              >
                {item.label}
              </NavLink>
            ))}
          </div>
          <div className="mt-3 pt-3 border-t border-forest-800">
            <Link
              to="/apply"
              onClick={() => setMobileOpen(false)}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-gold-400 px-4 py-2.5 text-sm font-semibold text-forest-950 hover:bg-gold-300"
            >
              <FilePlus2 className="h-4 w-4" aria-hidden="true" />
              <span>Apply for a Zoning Service</span>
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
