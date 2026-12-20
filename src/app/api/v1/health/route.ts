import { NextResponse } from 'next/server';
import { getSupabasePublicConfig } from '@/lib/supabase/env';

export async function GET() {
  const { url, key } = getSupabasePublicConfig();
  const hasServerUrlOnly = !url && Boolean(process.env.SUPABASE_URL);
  const hasServerKeyOnly =
    !key &&
    Boolean(process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_PUBLISHABLE_KEY);

  return NextResponse.json({
    success: true,
    status: 'ok',
    service: 'lms-pbl-smp-idn',
    supabaseConfigured: Boolean(url && key),
    hasPublicUrl: Boolean(url),
    hasPublicKey: Boolean(key),
    hasServerOnlyVars: hasServerUrlOnly || hasServerKeyOnly,
    timestamp: new Date().toISOString(),
  });
}
