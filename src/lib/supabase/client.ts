import { createBrowserClient } from '@supabase/ssr';
import type { Database } from '@/types/database.types';
import { getSupabasePublicConfig } from './env';

export function createClient() {
  const { url, key } = getSupabasePublicConfig();

  if (!url || !key) {
    throw new Error('Konfigurasi layanan belum lengkap.');
  }

  return createBrowserClient<Database>(url, key);
}
