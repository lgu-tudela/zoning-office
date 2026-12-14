import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { DOCUMENT_TYPES } from '../config/site';

// NOTE: confirm these two table names against src/services/catalogService.js
const REQUIREMENTS_TABLE = 'requirements';
const SERVICES_TABLE = 'services';

const builtInRequirements = () =>
  DOCUMENT_TYPES.map((d) => ({
    key: d.key,
    label: d.label,
    description: '',
    subItems: [],
    required: Boolean(d.required),
  }));

const slugify = (text) =>
  String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/(^_|_$)/g, '')
    .slice(0, 60);

/**
 * Returns the documentary requirements an applicant must see for a service.
 *
 * - Matches the selected service by service_name (e.g. "Zoning / Locational Clearance").
 * - Includes requirements assigned to that service AND "General / All Services"
 *   (service_id is null).
 * - Only is_active requirements are shown; is_required decides mandatory vs optional.
 * - If NO requirements exist in the database for this service at all, the built-in
 *   checklist is used (same behaviour the admin page describes).
 *
 * Each item's `key` is a readable slug of the requirement name, so
 * applicationService.js can keep saving it as document_type without changes.
 */
export async function fetchActiveRequirements(serviceName) {
  if (!isSupabaseConfigured || !supabase) return builtInRequirements();

  const { data: services, error: svcError } = await supabase
    .from(SERVICES_TABLE)
    .select('id, service_name');
  if (svcError) throw svcError;

  const service = (services || []).find((s) => s.service_name === serviceName);

  let query = supabase
    .from(REQUIREMENTS_TABLE)
    .select('id, service_id, requirement_name, description, sub_items, is_required, is_active, sort_order, created_at');

  query = service
    ? query.or(`service_id.eq.${service.id},service_id.is.null`)
    : query.is('service_id', null);

  const { data, error } = await query;
  if (error) throw error;

  const rows = data || [];
  if (rows.length === 0) return builtInRequirements();

  rows.sort((a, b) => {
    if (a.sort_order != null && b.sort_order != null) return a.sort_order - b.sort_order;
    return String(a.created_at || '').localeCompare(String(b.created_at || ''));
  });

  const used = new Set();
  return rows
    .filter((r) => r.is_active)
    .map((r) => {
      let key = slugify(r.requirement_name) || `req_${r.id}`;
      if (used.has(key)) key = `${key}_${String(r.id).slice(0, 6)}`;
      used.add(key);
      return {
        key,
        label: r.requirement_name,
        description: r.description || '',
        subItems: Array.isArray(r.sub_items) ? r.sub_items : [],
        required: Boolean(r.is_required),
      };
    });
}
