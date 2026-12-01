import React from 'react';
import { AlertTriangle, Layers } from 'lucide-react';
import ZoningMap from '../components/map/ZoningMap';
import { SITE_CONFIG } from '../config/site';

export default function ZoningMapPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      <header className="max-w-3xl space-y-2">
        <h1 className="text-3xl font-extrabold text-slate-900">
          Interactive Municipal Zoning Map
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          Explore the Municipality of Tudela, Misamis Occidental basemap and toggle zoning
          classification layers. Designed for modular integration with QGIS GeoJSON exports.
        </p>
      </header>

      <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950 flex items-start gap-3">
        <AlertTriangle className="h-5 w-5 shrink-0 text-amber-700 mt-0.5" aria-hidden="true" />
        <div className="space-y-1">
          <p className="font-semibold">Placeholder GIS Notice</p>
          <p className="text-xs text-amber-900">{SITE_CONFIG.legalDisclaimers.zoningMap}</p>
        </div>
      </div>

      <ZoningMap />

      <div className="rounded-xl border border-slate-200 bg-white p-5 text-xs text-slate-600 flex items-start gap-3">
        <Layers className="h-4 w-4 shrink-0 text-forest-700 mt-0.5" aria-hidden="true" />
        <div>
          <p className="font-semibold text-slate-800">QGIS GeoJSON Integration Ready</p>
          <p className="mt-1">
            Official zoning boundaries exported from QGIS as GeoJSON (WGS 84 / EPSG:4326) can be
            registered in the Supabase <code>zoning_map_layers</code> table or previewed directly
            using the “Preview QGIS GeoJSON” control in the sidebar.
          </p>
        </div>
      </div>
    </div>
  );
}
