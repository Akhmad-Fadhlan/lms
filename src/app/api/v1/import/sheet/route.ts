import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { toGoogleSheetsCsvUrl } from '@/services/csv-import.service';

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { success: false, error: 'Autentikasi diperlukan.' },
      { status: 401 }
    );
  }

  let body: { url?: string };
  try {
    body = (await request.json()) as { url?: string };
  } catch {
    return NextResponse.json(
      { success: false, error: 'Format payload tidak valid.' },
      { status: 400 }
    );
  }

  const rawUrl = (body.url ?? '').trim();
  const normalizedUrl = toGoogleSheetsCsvUrl(rawUrl);

  if (!normalizedUrl) {
    return NextResponse.json(
      {
        success: false,
        error: 'URL harus merupakan tautan Google Sheets (docs.google.com/spreadsheets) yang valid.',
      },
      { status: 400 }
    );
  }

  try {
    const parsed = new URL(normalizedUrl);
    if (parsed.protocol !== 'https:' || parsed.hostname !== 'docs.google.com') {
      return NextResponse.json(
        { success: false, error: 'Host tidak diizinkan.' },
        { status: 403 }
      );
    }

    const upstream = await fetch(parsed.toString(), {
      method: 'GET',
      redirect: 'follow',
      signal: AbortSignal.timeout(10000),
    });

    if (!upstream.ok) {
      return NextResponse.json(
        {
          success: false,
          error: `Gagal mengambil Google Sheet (HTTP ${upstream.status}). Pastikan akses sheet publik (Anyone with the link).`,
        },
        { status: 502 }
      );
    }

    const csvText = await upstream.text();
    if (csvText.length > 2_000_000) {
      return NextResponse.json(
        { success: false, error: 'Ukuran file CSV melebihi batas 2 MB.' },
        { status: 413 }
      );
    }

    return NextResponse.json({ success: true, data: { csv: csvText } });
  } catch {
    return NextResponse.json(
      { success: false, error: 'Tidak dapat menghubungi Google Sheets.' },
      { status: 502 }
    );
  }
}
