import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { DOCUMENT_TYPES } from '../config/site';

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

export async function fetchActiveRequirements(serviceName) {
  if (!isSupabaseConfigured || !supabase) return builtInRequirements();

  const { data: services, error: svcError } = await supabase
    .from(SERVICES_TABLE)
    .select('id, service_name');
  if (svcError) throw svcError;

  const service = (services || []).find((s) => s.service_name === serviceName);

  let query = supabase.from(REQUIREMENTS_TABLE).select('*');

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
