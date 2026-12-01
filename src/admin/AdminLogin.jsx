import React, { useState } from 'react';
import { Navigate, useNavigate, Link } from 'react-router-dom';
import { ShieldCheck, Lock, AlertTriangle, ArrowLeft } from 'lucide-react';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import FormInput from '../components/common/FormInput';
import { SITE_CONFIG } from '../config/site';
import { useAuth } from '../hooks/useAuth';
import { isSupabaseConfigured } from '../lib/supabase';

export default function AdminLogin() {
  const { isAuthenticated, loading, signIn } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!loading && isAuthenticated) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await signIn(email.trim(), password);
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'Sign in failed. Verify your staff credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col justify-center px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="flex items-center justify-center gap-3">
            <img
              src={`${import.meta.env.BASE_URL}tudela-seal.png`}
              alt="LGU Tudela Official Seal"
              className="h-14 w-14 rounded-full bg-white p-0.5 object-contain ring-2 ring-gold-400"
            />
            <img
              src={`${import.meta.env.BASE_URL}zoning-office-logo.jpg`}
              alt="Office of the Zoning Administrator Logo"
              className="h-14 w-14 rounded-full bg-white p-0.5 object-contain ring-2 ring-gold-400"
            />
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Municipal Zoning Staff Portal
          </h1>
          <p className="text-xs text-slate-600">
            {SITE_CONFIG.officeName} &bull; {SITE_CONFIG.lguName}
          </p>
        </div>

        {!isSupabaseConfigured && (
          <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950 flex items-start gap-2.5">
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-700 mt-0.5" aria-hidden="true" />
            <span>
              Supabase authentication is not configured. Add <code>VITE_SUPABASE_URL</code> and{' '}
              <code>VITE_SUPABASE_PUBLISHABLE_KEY</code> to <code>.env</code> and create your staff user
              in Supabase Auth.
            </span>
          </div>
        )}

        <Card>
          <div className="flex items-center gap-2 text-forest-800 border-b border-slate-100 pb-3 mb-5">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            <h2 className="text-base font-bold text-slate-900">Authorized Personnel Sign In</h2>
          </div>

          {error && (
            <div
              className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800"
              role="alert"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <FormInput
              label="Staff Email"
              name="admin_email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="staff@tudela-lgu.example.gov.ph"
              required
            />
            <FormInput
              label="Password"
              name="admin_password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
            />
            <Button type="submit" className="w-full" disabled={submitting}>
              <Lock className="h-4 w-4" aria-hidden="true" />
              <span>{submitting ? 'Signing In...' : 'Sign In to Dashboard'}</span>
            </Button>
          </form>

          <p className="mt-4 text-[11px] text-slate-500 text-center">
            Public self-registration is disabled. Staff accounts must be provisioned by an
            authorized Administrator.
          </p>
        </Card>

        <div className="text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-forest-800 hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Public Portal</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
