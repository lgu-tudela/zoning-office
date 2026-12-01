import React from 'react';

export default function MapLegend({ layers = [] }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm space-y-3">
      <div>
        <h3 className="text-sm font-bold text-slate-900">Zoning Legend</h3>
        <p className="text-xs text-slate-500">
          Placeholder classifications pending official QGIS/CLUP map adoption.
        </p>
      </div>
      <ul className="space-y-2 text-xs">
        {layers.map((layer) => (
          <li key={layer.id} className="flex items-start gap-2.5">
            <span
              className="mt-0.5 h-3.5 w-3.5 shrink-0 rounded-sm border border-slate-400"
              style={{ backgroundColor: layer.color_hex || '#2a6b4c' }}
              aria-hidden="true"
            />
            <div>
              <p className="font-semibold text-slate-800">{layer.layer_name}</p>
              {layer.classification_code && (
                <p className="text-slate-500">Code: {layer.classification_code}</p>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
