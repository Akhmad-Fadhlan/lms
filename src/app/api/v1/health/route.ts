import { NextResponse } from 'next/server';

export async function GET() {
  const hasUrl = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const hasKey = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );

  return NextResponse.json({
    success: true,
    status: 'ok',
    service: 'lms-pbl-smp-idn',
    supabaseConfigured: hasUrl && hasKey,
    timestamp: new Date().toISOString(),
  });
}
