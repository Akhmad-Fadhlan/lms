export interface ParsedCsvResult {
  readonly headers: readonly string[];
  readonly rows: ReadonlyArray<Record<string, string>>;
}

export function toGoogleSheetsCsvUrl(url: string): string | null {
  const trimmed = url.trim();
  const match = trimmed.match(/docs\.google\.com\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/);
  if (!match) return null;

  const sheetId = match[1];
  const gidMatch = trimmed.match(/[?&#]gid=(\d+)/);
  const gid = gidMatch ? gidMatch[1] : '0';
  return `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv&gid=${gid}`;
}

export function parseCsvContent(content: string): ParsedCsvResult {
  const clean = content.replace(/^\uFEFF/, '').trim();
  if (!clean) return { headers: [], rows: [] };

  const matrix: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    const next = clean[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',' || ch === ';') {
      row.push(field.trim());
      field = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(field.trim());
      matrix.push(row);
      row = [];
      field = '';
      i++;
    } else if (ch === '\n') {
      row.push(field.trim());
      matrix.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field.trim());
    matrix.push(row);
  }

  if (matrix.length === 0) return { headers: [], rows: [] };

  const headers = matrix[0].map((h) => h.toLowerCase().trim().replace(/\s+/g, '_'));
  const rows = matrix
    .slice(1)
    .filter((r) => r.some((cell) => cell.trim() !== ''))
    .map((r) => {
      const record: Record<string, string> = {};
      headers.forEach((header, idx) => {
        record[header] = r[idx] ?? '';
      });
      return record;
    });

  return { headers, rows };
}
