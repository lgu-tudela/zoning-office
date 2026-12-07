import { isSupabaseConfigured } from './supabase';

// The app now runs on Supabase only. These exports keep the old imports working.
export const isXamppMode = false;
export const isBackendConfigured = isSupabaseConfigured;
export const xamppUrl = (path = '') => path;
export async function xamppRequest() {
  throw new Error('XAMPP backend is not used. This app runs on Supabase.');
}
