import React, { useState } from 'react';
import { Megaphone, Search } from 'lucide-react';
import Card from '../components/common/Card';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { useAnnouncements } from '../hooks/useAnnouncements';
import { formatDate } from '../utils/formatters';

export default function Announcements() {
  const { announcements, loading, error } = useAnnouncements();
  const [query, setQuery] = useState('');

  const filtered = announcements.filter((item) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      item.title?.toLowerCase().includes(q) ||
      item.content?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="space-y-2 max-w-2xl">
          <h1 className="text-3xl font-extrabold text-slate-900 flex items-center gap-2.5">
            <Megaphone className="h-7 w-7 text-forest-700" aria-hidden="true" />
            <span>Announcements &amp; Advisories</span>
          </h1>
          <p className="text-sm text-slate-600">
            Official notices, application reminders, and zoning updates from the Municipal Zoning
            Office of LGU Tudela.
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search announcements..."
            aria-label="Search announcements"
            className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-4 py-2.5 text-sm text-slate-900 focus:border-forest-600 focus:outline-none focus:ring-2 focus:ring-forest-600"
          />
        </div>
      </header>

      {loading ? (
        <LoadingSpinner label="Loading announcements..." />
      ) : error ? (
        <Card className="border-red-200 bg-red-50 text-sm text-red-800">{error}</Card>
      ) : filtered.length === 0 ? (
        <Card className="text-center text-sm text-slate-500 py-12">
          No announcements matched your search.
        </Card>
      ) : (
        <div className="space-y-4">
          {filtered.map((item) => (
            <Card key={item.id}>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <h2 className="text-lg font-bold text-slate-900">{item.title}</h2>
                <span className="rounded-full bg-forest-50 border border-forest-200 px-3 py-0.5 text-xs font-medium text-forest-800">
                  {item.published_at ? formatDate(item.published_at) : 'Placeholder Notice'}
                </span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-700 whitespace-pre-line">
                {item.content}
              </p>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
