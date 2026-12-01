/**
 * Modular Zoning Map Layer Registry (Placeholder Configuration).
 *
 * IMPORTANT:
 * - Do NOT treat placeholder entries as official zoning boundaries or classifications.
 * - When official QGIS GeoJSON files are exported (e.g., to `public/geojson/*.geojson`
 *   or uploaded to Supabase Storage and registered in `zoning_map_layers`), add or
 *   enable their `geojsonUrl` / `geojsonData` here without modifying map UI code.
 */
export const PLACEHOLDER_ZONING_LAYERS = [
  {
    id: 'layer-residential',
    layer_name: 'Residential Zone (Placeholder)',
    classification_code: 'R-Zone',
    color_hex: '#eab308',
    description:
      'Placeholder layer for Residential zones pending official CLUP / QGIS GeoJSON data.',
    geojsonUrl: null,
    is_active: true,
    isPlaceholder: true,
  },
  {
    id: 'layer-commercial',
    layer_name: 'Commercial Zone (Placeholder)',
    classification_code: 'C-Zone',
    color_hex: '#dc2626',
    description:
      'Placeholder layer for Commercial zones pending official CLUP / QGIS GeoJSON data.',
    geojsonUrl: null,
    is_active: true,
    isPlaceholder: true,
  },
  {
    id: 'layer-industrial',
    layer_name: 'Industrial Zone (Placeholder)',
    classification_code: 'I-Zone',
    color_hex: '#7c3aed',
    description:
      'Placeholder layer for Industrial zones pending official CLUP / QGIS GeoJSON data.',
    geojsonUrl: null,
    is_active: true,
    isPlaceholder: true,
  },
  {
    id: 'layer-agricultural',
    layer_name: 'Agricultural Zone (Placeholder)',
    classification_code: 'A-Zone',
    color_hex: '#16a34a',
    description:
      'Placeholder layer for Agricultural zones pending official CLUP / QGIS GeoJSON data.',
    geojsonUrl: null,
    is_active: true,
    isPlaceholder: true,
  },
  {
    id: 'layer-institutional',
    layer_name: 'Institutional Zone (Placeholder)',
    classification_code: 'Inst-Zone',
    color_hex: '#2563eb',
    description:
      'Placeholder layer for Institutional zones pending official CLUP / QGIS GeoJSON data.',
    geojsonUrl: null,
    is_active: true,
    isPlaceholder: true,
  },
  {
    id: 'layer-open-space',
    layer_name: 'Open Space / Parks & Buffer (Placeholder)',
    classification_code: 'OS-Zone',
    color_hex: '#0d9488',
    description:
      'Placeholder layer for Open Space classifications pending official CLUP / QGIS GeoJSON data.',
    geojsonUrl: null,
    is_active: true,
    isPlaceholder: true,
  },
];
