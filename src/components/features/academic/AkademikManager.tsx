'use client';

import * as React from 'react';
import { BookOpen, Calendar, CheckCircle2, Layers, Plus, Trash2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { formatDateId } from '@/lib/utils';
import { Badge, Button, Card, Input, Select } from '@/components/ui/primitives';

interface TahunAjaranRow {
  readonly id: string;
  readonly nama: string;
  readonly start_date: string;
  readonly end_date: string;
  readonly is_active: boolean | null;
}

interface SemesterRow {
  readonly id: string;
  readonly tahun_ajaran_id: string;
  readonly nama: string;
  readonly start_date: string;
  readonly end_date: string;
}

interface MapelRow {
  readonly id: string;
  readonly kode: string;
  readonly nama: string;
  readonly deskripsi: string | null;
}

export function AkademikManager({
  initialYears,
  initialSemesters,
  initialSubjects,
}: {
  readonly initialYears: readonly TahunAjaranRow[];
  readonly initialSemesters: readonly SemesterRow[];
  readonly initialSubjects: readonly MapelRow[];
}) {
  const [tab, setTab] = React.useState<'ta' | 'smt' | 'mapel'>('ta');
  const [years, setYears] = React.useState<readonly TahunAjaranRow[]>(initialYears);
  const [semesters, setSemesters] = React.useState<readonly SemesterRow[]>(initialSemesters);
  const [subjects, setSubjects] = React.useState<readonly MapelRow[]>(initialSubjects);
  const [statusMsg, setStatusMsg] = React.useState<string | null>(null);

  // Form states
  const [taNama, setTaNama] = React.useState('');
  const [taStart, setTaStart] = React.useState('');
  const [taEnd, setTaEnd] = React.useState('');

  const [smtTaId, setSmtTaId] = React.useState(initialYears[0]?.id ?? '');
  const [smtNama, setSmtNama] = React.useState<'GANJIL' | 'GENAP'>('GANJIL');
  const [smtStart, setSmtStart] = React.useState('');
  const [smtEnd, setSmtEnd] = React.useState('');

  const [mapelKode, setMapelKode] = React.useState('');
  const [mapelNama, setMapelNama] = React.useState('');
  const [mapelDesk, setMapelDesk] = React.useState('');

  const supabase = createClient();

  const activateYear = async (id: string) => {
    await supabase.from('tahun_ajaran').update({ is_active: false }).neq('id', id);
    const { error } = await supabase
      .from('tahun_ajaran')
      .update({ is_active: true })
      .eq('id', id);
    if (!error) {
      setYears((prev) => prev.map((y) => ({ ...y, is_active: y.id === id })));
      setStatusMsg('Tahun ajaran aktif berhasil diperbarui.');
    }
  };

  const addYear = async (e: React.FormEvent) => {
    e.preventDefault();
    const { data, error } = await supabase
      .from('tahun_ajaran')
      .insert({ nama: taNama, start_date: taStart, end_date: taEnd, is_active: false })
      .select('*')
      .single();
    if (error || !data) {
      setStatusMsg(error?.message ?? 'Gagal menambah tahun ajaran');
      return;
    }
    setYears((prev) => [data, ...prev]);
    setTaNama('');
    setTaStart('');
    setTaEnd('');
    setStatusMsg('Tahun ajaran berhasil ditambahkan.');
  };

  const addSemester = async (e: React.FormEvent) => {
    e.preventDefault();
    const { data, error } = await supabase
      .from('semester')
      .insert({
        tahun_ajaran_id: smtTaId,
        nama: smtNama,
        start_date: smtStart,
        end_date: smtEnd,
      })
      .select('*')
      .single();
    if (error || !data) {
      setStatusMsg(error?.message ?? 'Gagal menambah semester');
      return;
    }
    setSemesters((prev) => [data, ...prev]);
    setSmtStart('');
    setSmtEnd('');
    setStatusMsg('Semester berhasil ditambahkan.');
  };

  const addSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    const { data, error } = await supabase
      .from('mata_pelajaran')
      .insert({
        kode: mapelKode.toUpperCase(),
        nama: mapelNama,
        deskripsi: mapelDesk,
      })
      .select('*')
      .single();
    if (error || !data) {
      setStatusMsg(error?.message ?? 'Gagal menambah mata pelajaran');
      return;
    }
    setSubjects((prev) => [...prev, data]);
    setMapelKode('');
    setMapelNama('');
    setMapelDesk('');
    setStatusMsg('Mata pelajaran berhasil ditambahkan.');
  };

  const deleteSubject = async (id: string) => {
    const { error } = await supabase.from('mata_pelajaran').delete().eq('id', id);
    if (!error) {
      setSubjects((prev) => prev.filter((s) => s.id !== id));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-emerald-600">
          Pengaturan Kurikulum
        </p>
        <h1 className="font-display text-2xl font-extrabold">Manajemen Akademik</h1>
        <p className="text-sm text-[var(--text-muted)]">
          Kelola Tahun Ajaran, Semester, dan Mata Pelajaran (IOT, Robotik, Game, Multimedia).
        </p>
      </div>

      {/* Segmented Tabs (Wraps cleanly on mobile phones) */}
      <div className="flex flex-wrap sm:inline-flex rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1 gap-1 w-full sm:w-auto">
        {[
          { key: 'ta' as const, label: `Tahun Ajaran (${years.length})`, icon: Calendar },
          { key: 'smt' as const, label: `Semester (${semesters.length})`, icon: Layers },
          { key: 'mapel' as const, label: `Mapel (${subjects.length})`, icon: BookOpen },
        ].map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`flex flex-1 sm:flex-none items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
              tab === key
                ? 'clay-btn-primary'
                : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
            }`}
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span className="truncate">{label}</span>
          </button>
        ))}
      </div>

      {statusMsg && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200">
          {statusMsg}
        </div>
      )}

      {tab === 'ta' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <Card className="lg:col-span-5 p-5">
            <h2 className="font-display text-base font-bold mb-4">Tambah Tahun Ajaran</h2>
            <form onSubmit={addYear} className="space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-semibold">Nama Tahun Ajaran</label>
                <Input
                  value={taNama}
                  onChange={(e) => setTaNama(e.target.value)}
                  placeholder="2027/2028"
                  required
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold">Tanggal Mulai</label>
                  <Input
                    type="date"
                    value={taStart}
                    onChange={(e) => setTaStart(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Tanggal Selesai</label>
                  <Input
                    type="date"
                    value={taEnd}
                    onChange={(e) => setTaEnd(e.target.value)}
                    required
                  />
                </div>
              </div>
              <Button type="submit" className="w-full">
                <Plus className="h-4 w-4" />
                Simpan Tahun Ajaran
              </Button>
            </form>
          </Card>

          <Card className="lg:col-span-7 divide-y divide-[var(--border-subtle)] overflow-hidden">
            {years.map((y) => (
              <div
                key={y.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-display text-base font-bold">{y.nama}</span>
                    {y.is_active && <Badge tone="emerald">Aktif</Badge>}
                  </div>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">
                    {formatDateId(y.start_date)} – {formatDateId(y.end_date)}
                  </p>
                </div>
                {!y.is_active && (
                  <Button variant="secondary" size="sm" onClick={() => activateYear(y.id)}>
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Jadikan Aktif
                  </Button>
                )}
              </div>
            ))}
          </Card>
        </div>
      )}

      {tab === 'smt' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <Card className="lg:col-span-5 p-5">
            <h2 className="font-display text-base font-bold mb-4">Tambah Semester</h2>
            <form onSubmit={addSemester} className="space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-semibold">Tahun Ajaran</label>
                <Select value={smtTaId} onChange={(e) => setSmtTaId(e.target.value)}>
                  {years.map((y) => (
                    <option key={y.id} value={y.id}>
                      {y.nama}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Semester</label>
                <Select
                  value={smtNama}
                  onChange={(e) => setSmtNama(e.target.value as 'GANJIL' | 'GENAP')}
                >
                  <option value="GANJIL">GANJIL</option>
                  <option value="GENAP">GENAP</option>
                </Select>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold">Mulai</label>
                  <Input
                    type="date"
                    value={smtStart}
                    onChange={(e) => setSmtStart(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Selesai</label>
                  <Input
                    type="date"
                    value={smtEnd}
                    onChange={(e) => setSmtEnd(e.target.value)}
                    required
                  />
                </div>
              </div>
              <Button type="submit" className="w-full">
                <Plus className="h-4 w-4" />
                Simpan Semester
              </Button>
            </form>
          </Card>

          <Card className="lg:col-span-7 divide-y divide-[var(--border-subtle)] overflow-hidden">
            {semesters.map((s) => {
              const parentYear = years.find((y) => y.id === s.tahun_ajaran_id);
              return (
                <div key={s.id} className="flex items-center justify-between p-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-display text-base font-bold">
                        Semester {s.nama}
                      </span>
                      <Badge tone="teal">{parentYear?.nama ?? '-'}</Badge>
                    </div>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5">
                      {formatDateId(s.start_date)} – {formatDateId(s.end_date)}
                    </p>
                  </div>
                </div>
              );
            })}
          </Card>
        </div>
      )}

      {tab === 'mapel' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <Card className="lg:col-span-5 p-5">
            <h2 className="font-display text-base font-bold mb-4">Tambah Mata Pelajaran</h2>
            <form onSubmit={addSubject} className="space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-semibold">Kode</label>
                <Input
                  value={mapelKode}
                  onChange={(e) => setMapelKode(e.target.value)}
                  placeholder="IOT / ROBOTIK / MM"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Nama Mata Pelajaran</label>
                <Input
                  value={mapelNama}
                  onChange={(e) => setMapelNama(e.target.value)}
                  placeholder="Internet of Things"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Deskripsi</label>
                <Input value={mapelDesk} onChange={(e) => setMapelDesk(e.target.value)} />
              </div>
              <Button type="submit" className="w-full">
                <Plus className="h-4 w-4" />
                Simpan Mata Pelajaran
              </Button>
            </form>
          </Card>

          <Card className="lg:col-span-7 divide-y divide-[var(--border-subtle)] overflow-hidden">
            {subjects.map((sub) => (
              <div key={sub.id} className="flex items-center justify-between gap-3 p-4">
                <div>
                  <div className="flex items-center gap-2">
                    <Badge tone="emerald">{sub.kode}</Badge>
                    <span className="font-display text-base font-bold">{sub.nama}</span>
                  </div>
                  {sub.deskripsi && (
                    <p className="text-xs text-[var(--text-muted)] mt-1">{sub.deskripsi}</p>
                  )}
                </div>
                <Button variant="ghost" size="icon" onClick={() => deleteSubject(sub.id)}>
                  <Trash2 className="h-4 w-4 text-rose-500" />
                </Button>
              </div>
            ))}
          </Card>
        </div>
      )}
    </div>
  );
}
