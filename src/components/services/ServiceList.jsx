import React from 'react';
import ServiceCard from './ServiceCard';

export default function ServiceList({ services = [] }) {
  if (!services.length) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
        No zoning services are currently listed.
      </div>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {services.map((service) => (
        <ServiceCard key={service.id || service.service_name} service={service} />
      ))}
    </div>
  );
}
