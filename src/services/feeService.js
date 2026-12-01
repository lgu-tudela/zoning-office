import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { DEFAULT_FEE_RULES } from '../config/fees';

export async function fetchActiveFeeRules() {
  if (!isSupabaseConfigured || !supabase) {
    return DEFAULT_FEE_RULES;
  }

  const { data, error } = await supabase
    .from('fee_rules')
    .select('*')
    .eq('is_active', true)
    .order('project_category', { ascending: true })
    .order('minimum_cost', { ascending: true });

  if (error || !data || data.length === 0) {
    return DEFAULT_FEE_RULES;
  }

  return data;
}

export async function fetchAllFeeRulesAdmin() {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('fee_rules')
    .select('*')
    .order('project_category', { ascending: true })
    .order('minimum_cost', { ascending: true });
  if (error) throw error;
  return data || [];
}

export async function saveFeeRule(rule) {
  if (!supabase) throw new Error('Supabase not configured.');
  if (rule.id) {
    const { id, created_at, updated_at, ...rest } = rule;
    const { data, error } = await supabase
      .from('fee_rules')
      .update(rest)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  const { data, error } = await supabase.from('fee_rules').insert(rule).select().single();
  if (error) throw error;
  return data;
}

export async function deleteFeeRule(id) {
  if (!supabase) throw new Error('Supabase not configured.');
  const { error } = await supabase.from('fee_rules').delete().eq('id', id);
  if (error) throw error;
}
