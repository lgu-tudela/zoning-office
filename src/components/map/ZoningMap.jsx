import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, GeoJSON, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Search, AlertCircle } from 'lucide-react';
import { SITE_CONFIG } from '../../config/site';
import { PLACEHOLDER_ZONING_LAYERS } from '../../config/mapLayers';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import MapLegend from './MapLegend';
import MapLayers from './MapLayers';

// Clean divIcon avoids Vite asset resolution issues for Leaflet default marker PNGs
const municipalMarkerIcon = L.divIcon({
  className: 'custom-lgu-marker',
  html: `<div style="width:18px;height:18px;border-radius:9999px;background:#1b4432;border:3px solid #e4af25;box-shadow:0 2px 6px rgba(0,0,0,0.35);"></div>`,
  iconSize: [18, 18],
  iconAnchor: [9, 9],
});

function MapViewportController({ center, zoom }) {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.setView(center, zoom || 14);
    }
  }, [center, zoom, map]);
  return null;
}

export default function ZoningMap() {
  const [layers, setLayers] = useState(PLACEHOLDER_ZONING_LAYERS);
  const [visibleLayerIds, setVisibleLayerIds] = useState(
    PLACEHOLDER_ZONING_LAYERS.map((l) => l.id)
  );
  const [searchTerm, setSearchTerm] = useState('');
  const [searchNotice, setSearchNotice] = useState('');
  const [uploadedGeoJson, setUploadedGeoJson] = useState(null);
  const [uploadedLayerName, setUploadedLayerName] = useState('');
  const [viewportCenter, setViewportCenter] = useState([
    SITE_CONFIG.mapCenterPlaceholder.lat,
    SITE_CONFIG.mapCenterPlaceholder.lng,
  ]);
  const [viewportZoom, setViewportZoom] = useState(SITE_CONFIG.mapCenterPlaceholder.zoom);

  useEffect(() => {
    let active = true;
    async function loadRemoteLayers() {
      if (!isSupabaseConfigured || !supabase) return;
      const { data, error } = await supabase
        .from('zoning_map_layers')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: true });

      if (!active || error || !data || data.length === 0) return;
      setLayers(data);
      setVisibleLayerIds(data.map((l) => l.id));
    }
    loadRemoteLayers();
    return () => {
      active = false;
    };
  }, []);

  const toggleLayer = (id) => {
    setVisibleLayerIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleUploadGeoJson = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSearchNotice('');
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!parsed || (parsed.type !== 'FeatureCollection' && parsed.type !== 'Feature')) {
        throw new Error('File must be a valid GeoJSON FeatureCollection or Feature.');
      }
      setUploadedGeoJson(parsed);
      setUploadedLayerName(file.name);
    } catch (err) {
      setSearchNotice(err.message || 'Unable to parse GeoJSON file.');
    }
    e.target.value = '';
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setSearchNotice('');
    const q = searchTerm.trim().toLowerCase();
    if (!q) {
      setViewportCenter([
        SITE_CONFIG.mapCenterPlaceholder.lat,
        SITE_CONFIG.mapCenterPlaceholder.lng,
      ]);
      setViewportZoom(SITE_CONFIG.mapCenterPlaceholder.zoom);
      return;
    }

    // Search loaded GeoJSON features (if any) by properties (e.g. barangay, zone, name)
    const allGeoFeatures = [];
    if (uploadedGeoJson?.features) {
      allGeoFeatures.push(...uploadedGeoJson.features);
    }
    layers.forEach((l) => {
      const data = l.geojsonData || l.geojson_data;
      if (data?.features) allGeoFeatures.push(...data.features);
    });

    const match = allGeoFeatures.find((feat) =>
      JSON.stringify(feat.properties || {})
        .toLowerCase()
        .includes(q)
    );

    if (match) {
      try {
        const bounds = L.geoJSON(match).getBounds();
        const center = bounds.getCenter();
        setViewportCenter([center.lat, center.lng]);
        setViewportZoom(15);
        return;
      } catch {
        // Fallback notice below
      }
    }

    setSearchNotice(
      'No matching feature found in loaded GIS layers. Barangay and parcel search will index official boundaries once QGIS GeoJSON datasets are uploaded.'
    );
  };

  return (
    <div className="grid gap-6 lg:grid-cols-4">
      {/* Map Canvas */}
      <div className="lg:col-span-3 space-y-4">
        <form onSubmit={handleSearch} className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search loaded zoning layer or barangay feature (requires QGIS GeoJSON)..."
              className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-forest-600 focus:outline-none focus:ring-2 focus:ring-forest-600"
            />
          </div>
          <button
            type="submit"
            className="rounded-lg bg-forest-800 px-4 py-2.5 text-sm font-medium text-white hover:bg-forest-700 transition-colors"
          >
            Search Map
          </button>
        </form>

        {searchNotice && (
          <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-900 flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
            <span>{searchNotice}</span>
          </div>
        )}

        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="h-[440px] sm:h-[540px] w-full">
            <MapContainer
              center={[
                SITE_CONFIG.mapCenterPlaceholder.lat,
                SITE_CONFIG.mapCenterPlaceholder.lng,
              ]}
              zoom={SITE_CONFIG.mapCenterPlaceholder.zoom}
              scrollWheelZoom={true}
              className="h-full w-full"
            >
              <MapViewportController center={viewportCenter} zoom={viewportZoom} />
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />

              <Marker
                position={[
                  SITE_CONFIG.mapCenterPlaceholder.lat,
                  SITE_CONFIG.mapCenterPlaceholder.lng,
                ]}
                icon={municipalMarkerIcon}
              >
                <Popup>
                  <div className="text-xs space-y-1">
                    <p className="font-bold text-forest-900">
                      Tudela, Misamis Occidental (Reference Center)
                    </p>
                    <p className="text-slate-600">{SITE_CONFIG.addressPlaceholder}</p>
                    <p className="text-amber-700 font-medium">
                      Placeholder pin — exact municipal GIS parcels pending QGIS upload.
                    </p>
                  </div>
                </Popup>
              </Marker>

              {/* Render any configured GeoJSON layers toggled on */}
              {layers
                .filter((layer) => visibleLayerIds.includes(layer.id))
                .map((layer) => {
                  const data = layer.geojsonData || layer.geojson_data;
                  if (!data) return null;
                  return (
                    <GeoJSON
                      key={layer.id}
                      data={data}
                      style={{
                        color: layer.color_hex || '#2a6b4c',
                        weight: 2,
                        fillOpacity: 0.35,
                      }}
                      onEachFeature={(feature, leafletLayer) => {
                        if (feature.properties) {
                          const rows = Object.entries(feature.properties)
                            .slice(0, 6)
                            .map(([k, v]) => `<div><strong>${k}:</strong> ${String(v)}</div>`)
                            .join('');
                          leafletLayer.bindPopup(`<div class="text-xs">${rows}</div>`);
                        }
                      }}
                    />
                  );
                })}

              {/* Local QGIS preview layer */}
              {uploadedGeoJson && (
                <GeoJSON
                  key={uploadedLayerName}
                  data={uploadedGeoJson}
                  style={{
                    color: '#1b4432',
                    weight: 2,
                    fillColor: '#e4af25',
                    fillOpacity: 0.3,
                  }}
                  onEachFeature={(feature, leafletLayer) => {
                    if (feature.properties) {
                      const rows = Object.entries(feature.properties)
                        .slice(0, 8)
                        .map(([k, v]) => `<div><strong>${k}:</strong> ${String(v)}</div>`)
                        .join('');
                      leafletLayer.bindPopup(`<div class="text-xs">${rows}</div>`);
                    }
                  }}
                />
              )}
            </MapContainer>
          </div>
        </div>
      </div>

      {/* Controls & Legend Sidebar */}
      <div className="space-y-4">
        <MapLayers
          layers={layers}
          visibleIds={visibleLayerIds}
          onToggleLayer={toggleLayer}
          onUploadPreviewGeoJson={handleUploadGeoJson}
          uploadedLayerName={uploadedLayerName}
          onClearUploadedGeoJson={() => {
            setUploadedGeoJson(null);
            setUploadedLayerName('');
          }}
        />
        <MapLegend layers={layers} />
      </div>
    </div>
  );
}
