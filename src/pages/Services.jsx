import React, { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import ServiceList from '../components/services/ServiceList';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { fetchServices } from '../services/catalogService';

export default function Services() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');

  useEffect(() => {
    fetchServices()
      .then(setServices)
      .finally(() => setLoading(false));
  }, []);

  const filtered = services.filter((svc) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      svc.service_name?.toLowerCase().includes(q) ||
      svc.description?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl space-y-2">
          <h1 className="text-3xl font-extrabold text-slate-900">Zoning Services</h1>
        </div>

        <div className="relative w-full md:w-80">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter services..."
            aria-label="Filter zoning services"
            className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-4 py-2.5 text-sm text-slate-900 focus:border-forest-600 focus:outline-none focus:ring-2 focus:ring-forest-600"
          />
        </div>
      </header>

      {loading ? <LoadingSpinner label="Loading zoning services..." /> : <ServiceList services={filtered} />}
    </div>
  );
}
