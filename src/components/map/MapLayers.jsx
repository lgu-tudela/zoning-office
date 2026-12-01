import React from 'react';
import { Layers, Upload } from 'lucide-react';

export default function MapLayers({
  layers = [],
  visibleIds = [],
  onToggleLayer,
  onUploadPreviewGeoJson,
  uploadedLayerName,
  onClearUploadedGeoJson,
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm space-y-4">
      <div className="flex items-center gap-2">
        <Layers className="h-4 w-4 text-forest-700" aria-hidden="true" />
        <h3 className="text-sm font-bold text-slate-900">Map Layer Controls</h3>
      </div>

      <div className="space-y-2">
        {layers.map((layer) => {
          const checked = visibleIds.includes(layer.id);
          const hasGeometry = Boolean(layer.geojsonData || layer.geojson_data);
          return (
            <label
              key={layer.id}
              className="flex items-start gap-2.5 rounded-lg border border-slate-100 p-2 hover:bg-slate-50 cursor-pointer text-xs"
            >
              <input
                type="checkbox"
                checked={checked}
                onChange={() => onToggleLayer(layer.id)}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-forest-700 focus:ring-forest-600"
              />
              <div className="min-w-0 flex-1">
                <p className="font-medium text-slate-800">{layer.layer_name}</p>
                <p className="text-slate-500">
                  {hasGeometry ? 'GeoJSON loaded' : 'Awaiting QGIS GeoJSON data'}
                </p>
              </div>
            </label>
          );
        })}
      </div>

      {/* Modular QGIS GeoJSON local preview tool */}
      <div className="border-t border-slate-100 pt-3 space-y-2">
        <p className="text-xs font-semibold text-slate-800">QGIS GeoJSON Preview</p>
        <p className="text-xs text-slate-500">
          Test-load a local <code>.geojson</code> file exported from QGIS directly in your browser.
        </p>
        {uploadedLayerName ? (
          <div className="flex items-center justify-between gap-2 rounded-lg bg-forest-50 border border-forest-200 px-3 py-2 text-xs">
            <span className="truncate font-medium text-forest-900">{uploadedLayerName}</span>
            <button
              type="button"
              onClick={onClearUploadedGeoJson}
              className="text-red-700 hover:underline shrink-0 font-medium"
            >
              Remove
            </button>
          </div>
        ) : (
          <label className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-forest-300 bg-white px-3 py-2 text-xs font-medium text-forest-800 hover:bg-forest-50">
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Preview QGIS GeoJSON</span>
            <input
              type="file"
              accept=".geojson,.json,application/geo+json,application/json"
              onChange={onUploadPreviewGeoJson}
              className="sr-only"
            />
          </label>
        )}
      </div>
    </div>
  );
}
