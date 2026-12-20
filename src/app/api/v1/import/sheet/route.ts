import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { parseCsvContent, toGoogleSheetsCsvUrl } from '@/services/csv-import.service';

async function fetchGoogleSheetCsv(rawUrl: string) {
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

  const normalizedUrl = toGoogleSheetsCsvUrl(rawUrl.trim());
  if (!normalizedUrl) {
    return NextResponse.json(
      {
        success: false,
        error: 'URL harus berupa tautan Google Sheets (docs.google.com/spreadsheets) yang valid.',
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
          error: `Gagal mengambil Google Sheet (HTTP ${upstream.status}). Pastikan izin akses sheet bersifat publik.`,
        },
        { status: 502 }
      );
    }

    const csvText = await upstream.text();
    if (csvText.length > 2_000_000) {
      return NextResponse.json(
        { success: false, error: 'Ukuran berkas CSV melebihi batas 2 MB.' },
        { status: 413 }
      );
    }

    const parsedCsv = parseCsvContent(csvText);
    return NextResponse.json({
      success: true,
      rows: parsedCsv.rows,
      data: { csv: csvText, headers: parsedCsv.headers, rows: parsedCsv.rows },
    });
  } catch {
    return NextResponse.json(
      { success: false, error: 'Tidak dapat menghubungi Google Sheets.' },
      { status: 502 }
    );
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  return fetchGoogleSheetCsv(searchParams.get('url') ?? '');
}

export async function POST(request: Request) {
  let body: { url?: string };
  try {
    body = (await request.json()) as { url?: string };
  } catch {
    return NextResponse.json(
      { success: false, error: 'Format payload tidak valid.' },
      { status: 400 }
    );
  }
  return fetchGoogleSheetCsv(body.url ?? '');
}
