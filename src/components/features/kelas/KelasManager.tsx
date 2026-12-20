'use client';

import * as React from 'react';
import { ArrowUpRight, BookOpen, Plus, Search, Users, X } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { Badge, Button, Card, Input, Select } from '@/components/ui/primitives';

export interface KelasRowItem {
  readonly id: string;
  readonly nama: string;
  readonly kode: string | null;
  readonly tingkat: number;
  readonly kapasitas: number;
  readonly ruangan: string | null;
  readonly is_active: boolean;
  readonly campus_id: string;
  readonly campusNama: string;
  readonly tahunAjaranId: string;
  readonly tahunAjaranNama: string;
  readonly waliKelasNama: string | null;
  readonly siswaCount: number;
  readonly guruCount: number;
}

export function KelasManager({
  initialClasses,
  campuses,
  academicYears,
  canManage,
  defaultCampusId,
}: {
  readonly initialClasses: readonly KelasRowItem[];
  readonly campuses: ReadonlyArray<{ id: string; nama: string }>;
  readonly academicYears: ReadonlyArray<{ id: string; nama: string; is_active: boolean | null }>;
  readonly canManage: boolean;
  readonly defaultCampusId: string;
}) {
  const [classes, setClasses] = React.useState<readonly KelasRowItem[]>(initialClasses);
  const [search, setSearch] = React.useState('');
  const [campusFilter, setCampusFilter] = React.useState('ALL');
  const [createOpen, setCreateOpen] = React.useState(false);
  const [promosiOpen, setPromosiOpen] = React.useState(false);
  const [statusMsg, setStatusMsg] = React.useState<string | null>(null);

  const activeTa = academicYears.find((y) => y.is_active) ?? academicYears[0];
  const [nama, setNama] = React.useState('');
  const [kode, setKode] = React.useState('');
  const [tingkat, setTingkat] = React.useState('7');
  const [kapasitas, setKapasitas] = React.useState('30');
  const [campusId, setCampusId] = React.useState(defaultCampusId || campuses[0]?.id || '');
  const [taId, setTaId] = React.useState(activeTa?.id ?? '');

  // Promosi state
  const [fromKelasId, setFromKelasId] = React.useState(initialClasses[0]?.id ?? '');
  const [toKelasId, setToKelasId] = React.useState(initialClasses[1]?.id ?? '');
  const [targetTaId, setTargetTaId] = React.useState(activeTa?.id ?? '');
  const [busy, setBusy] = React.useState(false);

  const filtered = classes.filter((k) => {
    const matchCampus = campusFilter === 'ALL' || k.campus_id === campusFilter;
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      k.nama.toLowerCase().includes(q) ||
      k.campusNama.toLowerCase().includes(q) ||
      (k.kode ?? '').toLowerCase().includes(q);
    return matchCampus && matchSearch;
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const supabase = createClient();
    const { data, error } = await supabase
      .from('kelas')
      .insert({
        nama,
        kode: kode || null,
        tingkat: Number(tingkat),
        kapasitas: Number(kapasitas),
        campus_id: campusId,
        tahun_ajaran_id: taId,
        is_active: true,
      })
      .select('*')
      .single();

    setBusy(false);
    if (error || !data) {
      setStatusMsg(error?.message ?? 'Gagal membuat kelas');
      return;
    }

    const campusObj = campuses.find((c) => c.id === campusId);
    const taObj = academicYears.find((y) => y.id === taId);
    setClasses((prev) => [
      {
        id: data.id,
        nama: data.nama,
        kode: data.kode,
        tingkat: data.tingkat,
        kapasitas: data.kapasitas,
        ruangan: data.ruangan,
        is_active: data.is_active,
        campus_id: data.campus_id,
        campusNama: campusObj?.nama ?? '-',
        tahunAjaranId: data.tahun_ajaran_id,
        tahunAjaranNama: taObj?.nama ?? '-',
        waliKelasNama: null,
        siswaCount: 0,
        guruCount: 0,
      },
      ...prev,
    ]);
    setNama('');
    setKode('');
    setCreateOpen(false);
    setStatusMsg('Kelas baru berhasil dibuat.');
  };

  const handlePromosi = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fromKelasId || !toKelasId || fromKelasId === toKelasId) {
      setStatusMsg('Pilih kelas asal dan kelas tujuan yang berbeda.');
      return;
    }
    setBusy(true);
    const supabase = createClient();
    const { data: activeStudents } = await supabase
      .from('kelas_siswa')
      .select('user_id')
      .eq('kelas_id', fromKelasId)
      .eq('status', 'AKTIF');

    if (!activeStudents || activeStudents.length === 0) {
      setBusy(false);
      setStatusMsg('Tidak ada siswa aktif pada kelas asal.');
      return;
    }

    const inserts = activeStudents.map((s) => ({
      user_id: s.user_id,
      kelas_id: toKelasId,
      tahun_ajaran_id: targetTaId,
      status: 'AKTIF' as const,
    }));

    const { error } = await supabase.from('kelas_siswa').insert(inserts);
    setBusy(false);
    if (error) {
      setStatusMsg(error.message);
      return;
    }

    setClasses((prev) =>
      prev.map((c) =>
        c.id === toKelasId ? { ...c, siswaCount: c.siswaCount + inserts.length } : c
      )
    );
    setPromosiOpen(false);
    setStatusMsg(`${inserts.length} siswa berhasil dipromosikan ke kelas tujuan.`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-600">
            Struktur Rombongan Belajar
          </p>
          <h1 className="font-display text-2xl font-extrabold">Manajemen Kelas</h1>
          <p className="text-sm text-[var(--text-muted)]">
            Kelola rombel, kapasitas kelas, mapping guru/siswa, dan promosi kenaikan kelas.
          </p>
        </div>
        {canManage && (
          <div className="flex items-center gap-2 flex-wrap">
            <Button variant="outline" onClick={() => setPromosiOpen(true)}>
              <ArrowUpRight className="h-4 w-4" />
              Promosi Kelas
            </Button>
            <Button onClick={() => setCreateOpen(true)}>
              <Plus className="h-4 w-4" />
              Tambah Kelas
            </Button>
          </div>
        )}
      </div>

      {statusMsg && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200">
          {statusMsg}
        </div>
      )}

      {/* Filter Toolbar */}
      <Card className="p-3.5 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama kelas, kode, atau kampus..."
            className="pl-10"
          />
        </div>
        {campuses.length > 1 && (
          <Select
            value={campusFilter}
            onChange={(e) => setCampusFilter(e.target.value)}
            className="sm:w-56"
          >
            <option value="ALL">Semua Kampus ({campuses.length})</option>
            {campuses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nama}
              </option>
            ))}
          </Select>
        )}
      </Card>

      {/* Class Cards Grid (Clean on both Desktop & Mobile App Mode) */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((k) => (
          <Card key={k.id} className="p-5 flex flex-col justify-between gap-4 hover:border-emerald-300 transition-colors">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 font-mono-num font-extrabold dark:bg-emerald-950/80 dark:text-emerald-300">
                  {k.tingkat}
                </div>
                <div>
                  <h2 className="font-display text-base font-bold">{k.nama}</h2>
                  <p className="text-xs text-[var(--text-muted)]">
                    {k.campusNama} · TA {k.tahunAjaranNama}
                  </p>
                </div>
              </div>
              <Badge tone={k.is_active ? 'emerald' : 'slate'}>
                {k.is_active ? 'Aktif' : 'Arsip'}
              </Badge>
            </div>

            <div className="grid grid-cols-2 gap-2.5 rounded-xl bg-[var(--bg-subtle)] p-3">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-emerald-600" />
                <div>
                  <div className="font-mono-num text-sm font-bold">
                    {k.siswaCount} / {k.kapasitas}
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)]">Siswa Aktif</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-teal-600" />
                <div>
                  <div className="font-mono-num text-sm font-bold">{k.guruCount}</div>
                  <div className="text-[11px] text-[var(--text-muted)]">Guru Pengampu</div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
              <span>Wali: {k.waliKelasNama ?? 'Belum ditetapkan'}</span>
              {k.kode && <span className="font-mono-num font-semibold">{k.kode}</span>}
            </div>
          </Card>
        ))}
      </div>

      {/* Create Kelas Modal */}
      {createOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-emerald-950/40 backdrop-blur-xs p-4"
          onClick={() => setCreateOpen(false)}
        >
          <Card className="w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-bold">Tambah Kelas Baru</h3>
              <button onClick={() => setCreateOpen(false)} className="cursor-pointer">
                <X className="h-5 w-5 text-[var(--text-muted)]" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-semibold">Kampus</label>
                <Select value={campusId} onChange={(e) => setCampusId(e.target.value)}>
                  {campuses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nama}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Tahun Ajaran</label>
                <Select value={taId} onChange={(e) => setTaId(e.target.value)}>
                  {academicYears.map((y) => (
                    <option key={y.id} value={y.id}>
                      {y.nama}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold">Nama Kelas</label>
                  <Input
                    value={nama}
                    onChange={(e) => setNama(e.target.value)}
                    placeholder="8B Pamijahan"
                    required
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Kode Kelas</label>
                  <Input
                    value={kode}
                    onChange={(e) => setKode(e.target.value)}
                    placeholder="8B-PMJ"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold">Tingkat</label>
                  <Select value={tingkat} onChange={(e) => setTingkat(e.target.value)}>
                    {[7, 8, 9, 10, 11, 12].map((lvl) => (
                      <option key={lvl} value={lvl}>
                        Kelas {lvl}
                      </option>
                    ))}
                  </Select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Kapasitas</label>
                  <Input
                    type="number"
                    min={1}
                    max={60}
                    value={kapasitas}
                    onChange={(e) => setKapasitas(e.target.value)}
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button variant="outline" onClick={() => setCreateOpen(false)}>
                  Batal
                </Button>
                <Button type="submit" disabled={busy}>
                  {busy ? 'Menyimpan...' : 'Simpan Kelas'}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}

      {/* Promosi Kelas Modal */}
      {promosiOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-emerald-950/40 backdrop-blur-xs p-4"
          onClick={() => setPromosiOpen(false)}
        >
          <Card className="w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-bold">Promosi Kenaikan Kelas</h3>
              <button onClick={() => setPromosiOpen(false)} className="cursor-pointer">
                <X className="h-5 w-5 text-[var(--text-muted)]" />
              </button>
            </div>
            <form onSubmit={handlePromosi} className="space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-semibold">Kelas Asal</label>
                <Select value={fromKelasId} onChange={(e) => setFromKelasId(e.target.value)}>
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nama} ({c.campusNama} · {c.siswaCount} siswa)
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Kelas Tujuan</label>
                <Select value={toKelasId} onChange={(e) => setToKelasId(e.target.value)}>
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nama} ({c.campusNama})
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Tahun Ajaran Tujuan</label>
                <Select value={targetTaId} onChange={(e) => setTargetTaId(e.target.value)}>
                  {academicYears.map((y) => (
                    <option key={y.id} value={y.id}>
                      {y.nama}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button variant="outline" onClick={() => setPromosiOpen(false)}>
                  Batal
                </Button>
                <Button type="submit" disabled={busy}>
                  {busy ? 'Memproses...' : 'Jalankan Promosi'}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
