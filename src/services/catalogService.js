import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { DEFAULT_SERVICES } from '../config/services';
import { DEFAULT_REQUIREMENTS } from '../config/requirements';

export async function fetchServices(includeInactive = false) {
  if (!isSupabaseConfigured || !supabase) {
    return DEFAULT_SERVICES;
  }

  let query = supabase.from('services').select('*').order('created_at', { ascending: true });
  if (!includeInactive) query = query.eq('is_active', true);

  const { data, error } = await query;
  if (error || !data || data.length === 0) {
    return includeInactive ? [] : DEFAULT_SERVICES;
  }
  return data;
}

export async function saveService(service) {
  if (!supabase) throw new Error('Supabase not configured.');
  if (service.id) {
    const { id, created_at, updated_at, ...rest } = service;
    const { data, error } = await supabase
      .from('services')
      .update(rest)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  }
  const { data, error } = await supabase.from('services').insert(service).select().single();
  if (error) throw error;
  return data;
}

export async function deleteService(id) {
  if (!supabase) throw new Error('Supabase not configured.');
  const { error } = await supabase.from('services').delete().eq('id', id);
  if (error) throw error;
}

export async function fetchRequirements(includeInactive = false) {
  if (!isSupabaseConfigured || !supabase) {
    return DEFAULT_REQUIREMENTS;
  }

  let query = supabase.from('requirements').select('*').order('created_at', { ascending: true });
  if (!includeInactive) query = query.eq('is_active', true);

  const { data, error } = await query;
  if (error || !data || data.length === 0) {
    return includeInactive ? [] : DEFAULT_REQUIREMENTS;
  }
  return data;
}

export async function saveRequirement(requirement) {
  if (!supabase) throw new Error('Supabase not configured.');
  if (requirement.id) {
    const { id, created_at, updated_at, ...rest } = requirement;
    const { data, error } = await supabase
      .from('requirements')
      .update(rest)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  }
  const { data, error } = await supabase.from('requirements').insert(requirement).select().single();
  if (error) throw error;
  return data;
}

export async function deleteRequirement(id) {
  if (!supabase) throw new Error('Supabase not configured.');
  const { error } = await supabase.from('requirements').delete().eq('id', id);
  if (error) throw error;
}
