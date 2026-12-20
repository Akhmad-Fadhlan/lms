import { describe, expect, it } from 'vitest';
import { parseCsvContent, toGoogleSheetsCsvUrl } from '@/services/csv-import.service';
import { resolveMediaUrl, extractYouTubeId } from '@/lib/utils';

describe('csv-import.service & media utils', () => {
  it('converts Google Sheets URLs with gid into CSV export links', () => {
    const url =
      'https://docs.google.com/spreadsheets/d/1AbCdEfGhIjKlMnOpQrStUv/edit#gid=123456';
    expect(toGoogleSheetsCsvUrl(url)).toBe(
      'https://docs.google.com/spreadsheets/d/1AbCdEfGhIjKlMnOpQrStUv/export?format=csv&gid=123456'
    );
    expect(toGoogleSheetsCsvUrl('https://example.com/file.csv')).toBeNull();
  });

  it('parses quoted CSV fields with commas cleanly', () => {
    const csv =
      'Nama,Email,NIS\n"Rayyan, Muhammad",rayyan@idn.sch.id,202501\nFadhil,fadhil@idn.sch.id,202502';
    const parsed = parseCsvContent(csv);
    expect(parsed.headers).toEqual(['nama', 'email', 'nis']);
    expect(parsed.rows).toHaveLength(2);
    expect(parsed.rows[0].nama).toBe('Rayyan, Muhammad');
    expect(parsed.rows[1].nis).toBe('202502');
  });

  it('normalizes Google Drive links and YouTube IDs', () => {
    expect(
      resolveMediaUrl('https://drive.google.com/file/d/1XYZ_abc-99/view?usp=sharing')
    ).toBe('https://lh3.googleusercontent.com/d/1XYZ_abc-99');
    expect(extractYouTubeId('https://youtu.be/dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
  });
});
