import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    success: true,
    status: 'ok',
    service: 'lms-pbl-smp-idn',
    timestamp: new Date().toISOString(),
  });
}
