import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  FileText,
  Briefcase,
  ClipboardCheck,
  Calculator,
  Megaphone,
  Users,
  FileBadge,
  Printer,
  LogOut,
  Menu,
  X,
  ExternalLink,
} from 'lucide-react';
import { SITE_CONFIG } from '../../config/site';
import { useAuth } from '../../hooks/useAuth';

const ADMIN_LINKS = [
  { to: '/admin/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/admin/applications', label: 'Applications', icon: FileText },
  { to: '/admin/certificates', label: 'Certificates', icon: FileBadge },
  { to: '/admin/fee-computation', label: 'Fee Sheet', icon: Printer },
  { to: '/admin/services', label: 'Services', icon: Briefcase },
  { to: '/admin/requirements', label: 'Requirements', icon: ClipboardCheck },
  { to: '/admin/fees', label: 'Fee Rules', icon: Calculator },
  { to: '/admin/announcements', label: 'Announcements', icon: Megaphone },
  { to: '/admin/users', label: 'Staff Accounts', icon: Users, adminOnly: true },
];

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { profile, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('/admin/login');
  };

  const navLinkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-forest-800 text-gold-300'
        : 'text-forest-100 hover:bg-forest-800/70 hover:text-white'
    }`;

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col lg:flex-row">
      {/* Mobile Header */}
      <header className="flex items-center justify-between bg-forest-900 px-4 py-3 text-white lg:hidden no-print">
        <div className="flex items-center gap-2.5">
          <img
            src={`${import.meta.env.BASE_URL}tudela-seal.png`}
            alt="LGU Tudela"
            className="h-8 w-8 rounded-full bg-white p-0.5 object-contain"
          />
          <img
            src={`${import.meta.env.BASE_URL}zoning-office-logo.jpg`}
            alt="Office of the Zoning Administrator"
            className="h-8 w-8 rounded-full bg-white p-0.5 object-contain"
          />
          <div>
            <p className="text-sm font-bold leading-tight">Zoning Admin</p>
            <p className="text-xs text-gold-300">LGU Tudela</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen((prev) => !prev)}
          aria-label="Toggle admin sidebar"
          className="rounded-lg p-2 hover:bg-forest-800"
        >
          {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </header>

      {/* Sidebar */}
      <aside
        className={`${
          sidebarOpen ? 'block' : 'hidden'
        } lg:flex lg:w-64 lg:flex-col lg:shrink-0 bg-forest-900 text-white border-r border-forest-800 no-print`}
      >
        <div className="hidden lg:flex items-center gap-3 border-b border-forest-800 px-5 py-4">
          <div className="flex items-center gap-1.5 shrink-0">
            <img
              src={`${import.meta.env.BASE_URL}tudela-seal.png`}
              alt="LGU Tudela Official Seal"
              className="h-9 w-9 rounded-full bg-white p-0.5 object-contain ring-1 ring-gold-400/70"
            />
            <img
              src={`${import.meta.env.BASE_URL}zoning-office-logo.jpg`}
              alt="Office of the Zoning Administrator"
              className="h-9 w-9 rounded-full bg-white p-0.5 object-contain ring-1 ring-gold-400/70"
            />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-white">{SITE_CONFIG.officeName}</p>
            <p className="truncate text-xs text-gold-300">Admin Dashboard</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4" aria-label="Admin navigation">
          {ADMIN_LINKS.filter((item) => !item.adminOnly || profile?.role === 'Administrator').map(
            (item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setSidebarOpen(false)}
                  className={navLinkClass}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </NavLink>
              );
            }
          )}
        </nav>

        <div className="border-t border-forest-800 p-4 space-y-3">
          {profile && (
            <div className="rounded-lg bg-forest-950/60 px-3 py-2 text-xs">
              <p className="font-semibold text-white truncate">{profile.full_name}</p>
              <p className="text-gold-300">{profile.role}</p>
            </div>
          )}
          <div className="flex flex-col gap-1.5">
            <Link
              to="/"
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-forest-200 hover:bg-forest-800 hover:text-white"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              <span>View Public Portal</span>
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-red-200 hover:bg-red-900/40 hover:text-white text-left"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <main className="flex-1 p-4 sm:p-6 lg:p-8 print:p-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
