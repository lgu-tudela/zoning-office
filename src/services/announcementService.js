import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { PLACEHOLDER_ANNOUNCEMENTS } from '../config/site';

export async function fetchPublishedAnnouncements() {
  if (!isSupabaseConfigured || !supabase) {
    return PLACEHOLDER_ANNOUNCEMENTS;
  }

  const { data, error } = await supabase
    .from('announcements')
    .select('*')
    .eq('is_published', true)
    .order('published_at', { ascending: false, nullsFirst: false })
    .order('created_at', { ascending: false });

  if (error) {
    console.warn('Falling back to placeholder announcements:', error.message);
    return PLACEHOLDER_ANNOUNCEMENTS;
  }

  return data && data.length > 0 ? data : PLACEHOLDER_ANNOUNCEMENTS;
}

export async function fetchAllAnnouncementsAdmin() {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('announcements')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function createAnnouncement(payload) {
  if (!supabase) throw new Error('Supabase not configured.');
  const record = {
    ...payload,
    published_at: payload.is_published ? new Date().toISOString() : null,
  };
  const { data, error } = await supabase.from('announcements').insert(record).select().single();
  if (error) throw error;
  return data;
}

export async function updateAnnouncement(id, payload) {
  if (!supabase) throw new Error('Supabase not configured.');
  const updates = { ...payload };
  if (payload.is_published === true && !payload.published_at) {
    updates.published_at = new Date().toISOString();
  }
  const { data, error } = await supabase
    .from('announcements')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteAnnouncement(id) {
  if (!supabase) throw new Error('Supabase not configured.');
  const { error } = await supabase.from('announcements').delete().eq('id', id);
  if (error) throw error;
}
