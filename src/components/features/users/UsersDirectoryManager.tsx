'use client';

import * as React from 'react';
import {
  Download,
  ExternalLink,
  FileSpreadsheet,
  Power,
  Search,
  Upload,
  X,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { parseCsvContent, toGoogleSheetsCsvUrl } from '@/services/csv-import.service';
import { Avatar, Badge, Button, Card, Input, Select } from '@/components/ui/primitives';

export interface DirectoryPerson {
  readonly userId: string;
  readonly profileId: string;
  readonly nama: string;
  readonly email: string;
  readonly code: string | null; // NIS or NIP
  readonly gender: string | null;
  readonly phone: string | null;
  readonly photoUrl: string | null;
  readonly website: string | null;
  readonly campusId: string;
  readonly campusNama: string;
  readonly kelasNama: string | null;
  readonly isActive: boolean;
}

export function UsersDirectoryManager({
  kind,
  initialPeople,
  campuses,
}: {
  readonly kind: 'siswa' | 'guru';
  readonly initialPeople: readonly DirectoryPerson[];
  readonly campuses: ReadonlyArray<{ id: string; nama: string }>;
}) {
  const [people, setPeople] = React.useState<readonly DirectoryPerson[]>(initialPeople);
  const [search, setSearch] = React.useState('');
  const [campusFilter, setCampusFilter] = React.useState('ALL');
  const [selected, setSelected] = React.useState<DirectoryPerson | null>(initialPeople[0] ?? null);
  const [importOpen, setImportOpen] = React.useState(false);
  const [sheetUrl, setSheetUrl] = React.useState('');
  const [csvPreview, setCsvPreview] = React.useState<ReadonlyArray<Record<string, string>>>([]);
  const [importStatus, setImportStatus] = React.useState<string | null>(null);

  const label = kind === 'siswa' ? 'Siswa' : 'Guru';
  const codeLabel = kind === 'siswa' ? 'NIS' : 'NIP';

  const filtered = people.filter((p) => {
    const matchCampus = campusFilter === 'ALL' || p.campusId === campusFilter;
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      p.nama.toLowerCase().includes(q) ||
      p.email.toLowerCase().includes(q) ||
      (p.code ?? '').toLowerCase().includes(q) ||
      (p.kelasNama ?? '').toLowerCase().includes(q);
    return matchCampus && matchSearch;
  });

  const toggleStatus = async (person: DirectoryPerson) => {
    const next = !person.isActive;
    const supabase = createClient();
    const { error } = await supabase
      .from('users')
      .update({ is_active: next })
      .eq('id', person.userId);
    if (!error) {
      setPeople((prev) =>
        prev.map((item) => (item.userId === person.userId ? { ...item, isActive: next } : item))
      );
      if (selected?.userId === person.userId) {
        setSelected({ ...person, isActive: next });
      }
    }
  };

  const downloadTemplate = () => {
    const header =
      kind === 'siswa'
        ? 'nama,email,nis,gender,phone,personal_website,campus\n'
        : 'nama,email,nip,gender,phone,campus\n';
    const sample =
      kind === 'siswa'
        ? 'Muhammad Rayyan,rayyan@idn.sch.id,2026001,L,08123456789,https://rayyan.idn.sch.id,SMP IDN Pamijahan\n'
        : 'Ustadz Farhan,farhan@idn.sch.id,19920101,L,08123456789,SMP IDN Jonggol\n';
    const blob = new Blob([header + sample], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `template_import_${kind}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const parsed = parseCsvContent(text);
    setCsvPreview(parsed.rows.slice(0, 10));
    setImportStatus(`Terbaca ${parsed.rows.length} baris siap validasi dari ${file.name}.`);
  };

  const handleLoadGoogleSheet = async () => {
    const csvUrl = toGoogleSheetsCsvUrl(sheetUrl);
    if (!csvUrl) {
      setImportStatus('Tautan Google Sheets tidak valid.');
      return;
    }
    setImportStatus('Memuat data dari Google Sheets...');
    try {
      const res = await fetch(`/api/v1/import/sheet?url=${encodeURIComponent(csvUrl)}`);
      const json = (await res.json()) as { success: boolean; rows?: Record<string, string>[]; error?: string };
      if (!json.success || !json.rows) {
        setImportStatus(json.error ?? 'Gagal membaca Google Sheets.');
        return;
      }
      setCsvPreview(json.rows.slice(0, 10));
      setImportStatus(`Terbaca ${json.rows.length} baris dari Google Sheets.`);
    } catch {
      setImportStatus('Gagal mengambil Google Sheets. Pastikan akses tautan publik (Viewer).');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-600">
            Manajemen Pengguna
          </p>
          <h1 className="font-display text-2xl font-extrabold">
            Data {label} ({people.length})
          </h1>
          <p className="text-sm text-[var(--text-muted)]">
            Kelola profil {label.toLowerCase()}, status akun, dan impor data CSV atau Google Sheets.
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Button variant="outline" onClick={downloadTemplate}>
            <Download className="h-4 w-4" />
            Template CSV
          </Button>
          <Button onClick={() => setImportOpen(true)}>
            <Upload className="h-4 w-4" />
            Import CSV / Sheets
          </Button>
        </div>
      </div>

      {/* Filter Bar */}
      <Card className="p-3.5 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Cari nama, email, ${codeLabel}, atau kelas...`}
            className="pl-10"
          />
        </div>
        {campuses.length > 1 && (
          <Select
            value={campusFilter}
            onChange={(e) => setCampusFilter(e.target.value)}
            className="sm:w-56"
          >
            <option value="ALL">Semua Kampus</option>
            {campuses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nama}
              </option>
            ))}
          </Select>
        )}
      </Card>

      {/* Split Workspace: Table/Cards (8 cols) + Detail Drawer Card (4 cols on desktop) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <Card className="lg:col-span-8 overflow-hidden">
          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[var(--bg-subtle)] text-xs uppercase text-[var(--text-muted)]">
                <tr>
                  <th className="px-4 py-3 font-bold">{label}</th>
                  <th className="px-4 py-3 font-bold">{codeLabel}</th>
                  <th className="px-4 py-3 font-bold">Kampus / Kelas</th>
                  <th className="px-4 py-3 font-bold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {filtered.slice(0, 50).map((person) => (
                  <tr
                    key={person.userId}
                    onClick={() => setSelected(person)}
                    className={`cursor-pointer transition-colors hover:bg-emerald-50/40 dark:hover:bg-emerald-950/30 ${
                      selected?.userId === person.userId
                        ? 'bg-emerald-50/70 dark:bg-emerald-950/50'
                        : ''
                    }`}
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar name={person.nama} src={person.photoUrl} size="sm" />
                        <div className="min-w-0">
                          <div className="font-semibold truncate max-w-[200px]">
                            {person.nama}
                          </div>
                          <div className="text-xs text-[var(--text-muted)] truncate max-w-[200px]">
                            {person.email}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono-num text-xs text-[var(--text-secondary)]">
                      {person.code ?? '-'}
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-xs font-semibold">{person.campusNama}</div>
                      {person.kelasNama && (
                        <div className="text-[11px] text-emerald-600">{person.kelasNama}</div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <Badge tone={person.isActive ? 'emerald' : 'slate'}>
                        {person.isActive ? 'Aktif' : 'Nonaktif'}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile App Cards */}
          <div className="md:hidden divide-y divide-[var(--border-subtle)]">
            {filtered.slice(0, 50).map((person) => (
              <div
                key={person.userId}
                onClick={() => setSelected(person)}
                className="flex items-center justify-between gap-3 p-4 active:bg-emerald-50/60 cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar name={person.nama} src={person.photoUrl} size="md" />
                  <div className="min-w-0">
                    <div className="text-sm font-bold truncate">{person.nama}</div>
                    <div className="text-xs text-[var(--text-muted)] truncate">
                      {person.campusNama}
                      {person.kelasNama ? ` · ${person.kelasNama}` : ''}
                    </div>
                    {person.code && (
                      <div className="font-mono-num text-[11px] text-emerald-600">
                        {codeLabel}: {person.code}
                      </div>
                    )}
                  </div>
                </div>
                <Badge tone={person.isActive ? 'emerald' : 'slate'}>
                  {person.isActive ? 'Aktif' : 'Nonaktif'}
                </Badge>
              </div>
            ))}
          </div>

          {filtered.length > 50 && (
            <div className="border-t border-[var(--border-subtle)] px-4 py-2.5 text-xs text-[var(--text-muted)]">
              Menampilkan 50 dari {filtered.length} {label.toLowerCase()}. Gunakan pencarian untuk mempersempit hasil.
            </div>
          )}
        </Card>

        {/* Sticky Detail Drawer Card */}
        <Card className="lg:col-span-4 p-5 lg:sticky lg:top-20">
          {selected ? (
            <div className="space-y-4">
              <div className="flex items-center gap-3.5">
                <Avatar name={selected.nama} src={selected.photoUrl} size="lg" />
                <div className="min-w-0">
                  <h2 className="font-display text-lg font-bold truncate">{selected.nama}</h2>
                  <p className="text-xs text-[var(--text-muted)] truncate">{selected.email}</p>
                  <div className="mt-1.5 flex items-center gap-1.5 flex-wrap">
                    <Badge tone="emerald">{selected.campusNama}</Badge>
                    {selected.kelasNama && <Badge tone="teal">{selected.kelasNama}</Badge>}
                  </div>
                </div>
              </div>

              <div className="rounded-xl bg-[var(--bg-subtle)] p-3.5 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-[var(--text-muted)]">{codeLabel}</span>
                  <span className="font-mono-num font-bold">{selected.code ?? '-'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--text-muted)]">Jenis Kelamin</span>
                  <span className="font-semibold">{selected.gender ?? '-'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--text-muted)]">Telepon</span>
                  <span className="font-mono-num font-semibold">{selected.phone ?? '-'}</span>
                </div>
                {selected.website && (
                  <div className="flex justify-between items-center gap-2">
                    <span className="text-[var(--text-muted)]">Website</span>
                    <a
                      href={
                        selected.website.startsWith('http')
                          ? selected.website
                          : `https://${selected.website}`
                      }
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-emerald-600 hover:underline truncate max-w-[180px]"
                    >
                      {selected.website}
                      <ExternalLink className="h-3 w-3 shrink-0" />
                    </a>
                  </div>
                )}
              </div>

              <Button
                variant={selected.isActive ? 'outline' : 'primary'}
                className="w-full"
                onClick={() => toggleStatus(selected)}
              >
                <Power className="h-4 w-4" />
                {selected.isActive ? 'Nonaktifkan Akun' : 'Aktifkan Akun'}
              </Button>
            </div>
          ) : (
            <div className="py-10 text-center text-sm text-[var(--text-muted)]">
              Pilih {label.toLowerCase()} untuk melihat detail profil.
            </div>
          )}
        </Card>
      </div>

      {/* CSV & Google Sheets Importer Modal */}
      {importOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-emerald-950/40 backdrop-blur-xs p-4"
          onClick={() => setImportOpen(false)}
        >
          <Card className="w-full max-w-xl p-6 space-y-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileSpreadsheet className="h-5 w-5 text-emerald-600" />
                <h3 className="font-display text-lg font-bold">
                  Import Data {label} (CSV / Google Sheets)
                </h3>
              </div>
              <button onClick={() => setImportOpen(false)} className="cursor-pointer">
                <X className="h-5 w-5 text-[var(--text-muted)]" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold">Upload File CSV</label>
                <Input type="file" accept=".csv,.txt" onChange={handleFileUpload} />
              </div>

              <div className="flex gap-2">
                <Input
                  value={sheetUrl}
                  onChange={(e) => setSheetUrl(e.target.value)}
                  placeholder="Atau tempel tautan Google Sheets..."
                />
                <Button variant="secondary" onClick={handleLoadGoogleSheet}>
                  Muat
                </Button>
              </div>
            </div>

            {importStatus && (
              <div className="rounded-xl bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200">
                {importStatus}
              </div>
            )}

            {csvPreview.length > 0 && (
              <div className="max-h-52 overflow-auto rounded-xl border border-[var(--border-subtle)] text-xs">
                <table className="w-full text-left">
                  <thead className="bg-[var(--bg-subtle)]">
                    <tr>
                      {Object.keys(csvPreview[0]).slice(0, 4).map((h) => (
                        <th key={h} className="px-3 py-2 font-bold uppercase">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {csvPreview.map((row, idx) => (
                      <tr key={idx}>
                        {Object.keys(csvPreview[0]).slice(0, 4).map((h) => (
                          <td key={h} className="px-3 py-2 truncate max-w-[160px]">
                            {row[h]}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setImportOpen(false)}>
                Tutup
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
