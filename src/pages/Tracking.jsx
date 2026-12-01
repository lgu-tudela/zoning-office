import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Shield, AlertCircle } from 'lucide-react';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import FormInput from '../components/common/FormInput';
import ApplicationStatus from '../components/applications/ApplicationStatus';
import { trackApplication } from '../services/applicationService';
import { isSupabaseConfigured } from '../lib/supabase';

export default function Tracking() {
  const [searchParams] = useSearchParams();
  const [referenceNumber, setReferenceNumber] = useState(searchParams.get('ref') || '');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [searched, setSearched] = useState(false);

  const handleTrack = async (e) => {
    e.preventDefault();
    setError('');
    setResult(null);
    setSearched(false);

    if (!referenceNumber.trim() || !email.trim()) {
      setError('Please enter both your Application Reference Number and your Email Address.');
      return;
    }

    setLoading(true);
    try {
      const data = await trackApplication(referenceNumber, email);
      setResult(data);
      setSearched(true);
      if (!data) {
        setError(
          'No matching application was found for that Reference Number and Email Address combination.'
        );
      }
    } catch (err) {
      setError(err.message || 'Unable to check application status.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      <header className="space-y-2">
        <h1 className="text-3xl font-extrabold text-slate-900">Track Application Status</h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          Enter your Application Reference Number and the email address used during submission to
          view your current status, office remarks, and any missing requirements.
        </p>
      </header>

      <div className="rounded-xl border border-forest-200 bg-forest-50 p-4 text-xs text-forest-900 flex items-start gap-2.5">
        <Shield className="h-4 w-4 shrink-0 text-forest-700 mt-0.5" aria-hidden="true" />
        <span>
          <strong>Privacy Protection:</strong> Both your Reference Number and Email Address are
          required to verify access. Sensitive applicant details and uploaded documents are never
          exposed publicly.
        </span>
      </div>

      {!isSupabaseConfigured && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950 flex items-start gap-2.5">
          <AlertCircle className="h-4 w-4 shrink-0 text-amber-700 mt-0.5" aria-hidden="true" />
          <span>
            Live application tracking requires configuring Supabase (<code>VITE_SUPABASE_URL</code>{' '}
            and <code>VITE_SUPABASE_PUBLISHABLE_KEY</code>) in your <code>.env</code> file.
          </span>
        </div>
      )}

      <Card>
        <form onSubmit={handleTrack} className="grid gap-4 sm:grid-cols-5 items-end">
          <FormInput
            label="Application Reference Number"
            name="reference_number"
            value={referenceNumber}
            onChange={(e) => setReferenceNumber(e.target.value)}
            placeholder="e.g., TUD-ZNG-20261201-ABC123"
            required
            className="sm:col-span-2"
          />
          <FormInput
            label="Registered Email Address"
            name="tracking_email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="applicant@example.com"
            required
            className="sm:col-span-2"
          />
          <Button type="submit" disabled={loading} className="w-full py-2.5">
            <Search className="h-4 w-4" aria-hidden="true" />
            <span>{loading ? 'Checking...' : 'Check Status'}</span>
          </Button>
        </form>

        {error && (
          <div
            className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900"
            role="alert"
          >
            {error}
          </div>
        )}
      </Card>

      {searched && result && <ApplicationStatus result={result} />}
    </div>
  );
}
