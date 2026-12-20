'use client';

import * as React from 'react';
import {
  ArrowUpRight,
  BookOpen,
  GraduationCap,
  LayoutGrid,
  List,
  Plus,
  RotateCcw,
  Search,
  Users,
  X,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { cn, formatNumber } from '@/lib/utils';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  ProgressBar,
  Select,
  StatCard,
} from '@/components/ui/primitives';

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
  const activeTa = academicYears.find((y) => y.is_active) ?? academicYears[0];
  const [classes, setClasses] = React.useState<readonly KelasRowItem[]>(initialClasses);
  const [search, setSearch] = React.useState('');
  const [campusFilter, setCampusFilter] = React.useState('ALL');
  const [taFilter, setTaFilter] = React.useState<string>('ALL');
  const [tingkatFilter, setTingkatFilter] = React.useState<string>('ALL');
  const [statusFilter, setStatusFilter] = React.useState<'ALL' | 'ACTIVE' | 'ARCHIVED'>('ACTIVE');
  const [viewMode, setViewMode] = React.useState<'table' | 'grid'>('table');
  const [createOpen, setCreateOpen] = React.useState(false);
  const [promosiOpen, setPromosiOpen] = React.useState(false);
  const [statusMsg, setStatusMsg] = React.useState<string | null>(null);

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

  const uniqueTingkats = React.useMemo(
    () => Array.from(new Set(classes.map((k) => k.tingkat))).sort((a, b) => a - b),
    [classes]
  );

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return classes.filter((k) => {
      if (campusFilter !== 'ALL' && k.campus_id !== campusFilter) return false;
      if (taFilter !== 'ALL' && k.tahunAjaranId !== taFilter) return false;
      if (tingkatFilter !== 'ALL' && String(k.tingkat) !== tingkatFilter) return false;
      if (statusFilter === 'ACTIVE' && !k.is_active) return false;
      if (statusFilter === 'ARCHIVED' && k.is_active) return false;
      if (!q) return true;
      return (
        k.nama.toLowerCase().includes(q) ||
        k.campusNama.toLowerCase().includes(q) ||
        (k.kode ?? '').toLowerCase().includes(q) ||
        (k.waliKelasNama ?? '').toLowerCase().includes(q)
      );
    });
  }, [classes, search, campusFilter, taFilter, tingkatFilter, statusFilter]);

  const summary = React.useMemo(() => {
    const totalSiswa = filtered.reduce((s, k) => s + k.siswaCount, 0);
    const totalCap = filtered.reduce((s, k) => s + Math.max(k.kapasitas, 1), 0);
    const occupancy = totalCap > 0 ? Math.min(100, Math.round((totalSiswa / totalCap) * 100)) : 0;
    return { totalKelas: filtered.length, totalSiswa, occupancy };
  }, [filtered]);

  const hasActiveFilters =
    search.trim() !== '' ||
    campusFilter !== 'ALL' ||
    taFilter !== 'ALL' ||
    tingkatFilter !== 'ALL' ||
    statusFilter !== 'ACTIVE';

  function resetFilters() {
    setSearch('');
    setCampusFilter('ALL');
    setTaFilter('ALL');
    setTingkatFilter('ALL');
    setStatusFilter('ACTIVE');
  }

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
      setStatusMsg(error?.message ?? 'Gagal membuat kelas.');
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
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight">
            Daftar Kelas
          </h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Kelola rombongan belajar, keterisian siswa, wali kelas, dan promosi kenaikan kelas.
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
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200">
          {statusMsg}
        </div>
      )}

      {/* Compact Clay KPI Strip (2+1 on mobile so cards never collide) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
        <StatCard
          label="Kelas Tampil"
          value={formatNumber(summary.totalKelas)}
          sublabel={`Dari ${classes.length} rombel`}
          tone="emerald"
          icon={<BookOpen className="h-4 w-4 sm:h-5 sm:w-5" />}
        />
        <StatCard
          label="Siswa Aktif"
          value={formatNumber(summary.totalSiswa)}
          sublabel="Rombel terpilih"
          tone="teal"
          icon={<Users className="h-4 w-4 sm:h-5 sm:w-5" />}
        />
        <div className="col-span-2 sm:col-span-1">
          <StatCard
            label="Keterisian"
            value={`${summary.occupancy}%`}
            sublabel="Rata-rata kapasitas kelas"
            tone="amber"
            icon={<GraduationCap className="h-4 w-4 sm:h-5 sm:w-5" />}
          />
        </div>
      </div>

      {/* Unified Smart Filter Bar */}
      <Card variant="clay" className="p-4 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setTingkatFilter('ALL')}
            className={cn(
              'rounded-2xl px-3.5 py-1.5 text-xs font-bold transition-all cursor-pointer border',
              tingkatFilter === 'ALL'
                ? 'clay-btn-primary border-emerald-600'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
            )}
          >
            Semua Tingkat
          </button>
          {uniqueTingkats.map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setTingkatFilter(String(lvl))}
              className={cn(
                'rounded-2xl px-3.5 py-1.5 text-xs font-bold transition-all cursor-pointer border',
                tingkatFilter === String(lvl)
                  ? 'clay-btn-primary border-emerald-600'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
              )}
            >
              Kelas {lvl}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-12">
          <div className="relative sm:col-span-2 lg:col-span-4">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari kelas, kode, atau wali kelas..."
              className="pl-10"
            />
          </div>

          {campuses.length > 1 && (
            <div className="lg:col-span-2">
              <Select
                value={campusFilter}
                onChange={(e) => setCampusFilter(e.target.value)}
                aria-label="Filter kampus"
              >
                <option value="ALL">Semua Kampus</option>
                {campuses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nama}
                  </option>
                ))}
              </Select>
            </div>
          )}

          <div className="lg:col-span-2">
            <Select
              value={taFilter}
              onChange={(e) => setTaFilter(e.target.value)}
              aria-label="Filter tahun ajaran"
            >
              <option value="ALL">Semua TA</option>
              {academicYears.map((y) => (
                <option key={y.id} value={y.id}>
                  TA {y.nama} {y.is_active ? '(Aktif)' : ''}
                </option>
              ))}
            </Select>
          </div>

          <div className="lg:col-span-2">
            <Select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as 'ALL' | 'ACTIVE' | 'ARCHIVED')
              }
              aria-label="Filter status kelas"
            >
              <option value="ACTIVE">Kelas Aktif</option>
              <option value="ARCHIVED">Arsip</option>
              <option value="ALL">Semua Status</option>
            </Select>
          </div>

          <div className="flex items-center justify-between gap-2 lg:col-span-2 lg:justify-end">
            {hasActiveFilters && (
              <Button variant="ghost" size="sm" onClick={resetFilters}>
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </Button>
            )}
            <div className="flex rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1">
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={cn(
                  'rounded-xl px-2.5 py-1.5 text-xs font-semibold flex items-center gap-1 cursor-pointer',
                  viewMode === 'table'
                    ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-300'
                    : 'text-[var(--text-muted)]'
                )}
              >
                <List className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Tabel</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={cn(
                  'rounded-xl px-2.5 py-1.5 text-xs font-semibold flex items-center gap-1 cursor-pointer',
                  viewMode === 'grid'
                    ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-300'
                    : 'text-[var(--text-muted)]'
                )}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Kartu</span>
              </button>
            </div>
          </div>
        </div>
      </Card>

      {/* Main Content: Default Clean Scannable Table */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="h-6 w-6" />}
          title="Tidak Ada Kelas Sesuai Filter"
          description="Coba ubah filter tingkat, kampus, atau tahun ajaran untuk melihat rombongan belajar lainnya."
          action={
            <Button variant="secondary" onClick={resetFilters}>
              <RotateCcw className="h-4 w-4" />
              Reset Filter
            </Button>
          }
        />
      ) : viewMode === 'table' ? (
        <Card className="overflow-hidden">
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)]/70 text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  <th className="px-5 py-3.5">Kelas</th>
                  <th className="px-4 py-3.5">Kampus &amp; TA</th>
                  <th className="px-4 py-3.5">Wali Kelas</th>
                  <th className="px-4 py-3.5 w-48">Keterisian Siswa</th>
                  <th className="px-4 py-3.5 text-center">Guru</th>
                  <th className="px-5 py-3.5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {filtered.map((k) => {
                  const pct =
                    k.kapasitas > 0
                      ? Math.min(100, Math.round((k.siswaCount / k.kapasitas) * 100))
                      : 0;
                  return (
                    <tr
                      key={k.id}
                      className="hover:bg-[var(--bg-subtle)]/45 transition-colors"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl clay-icon-emerald font-mono-num text-sm font-extrabold">
                            {k.tingkat}
                          </div>
                          <div>
                            <div className="font-bold text-[var(--text-primary)]">{k.nama}</div>
                            {k.kode && (
                              <div className="font-mono-num text-[11px] text-[var(--text-muted)]">
                                {k.kode}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <div className="text-xs font-semibold text-[var(--text-primary)]">
                          {k.campusNama}
                        </div>
                        <div className="text-[11px] text-[var(--text-muted)]">
                          TA {k.tahunAjaranNama}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[var(--text-secondary)]">
                        {k.waliKelasNama ?? (
                          <span className="text-[var(--text-muted)]">Belum ditetapkan</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-xs font-mono-num">
                            <span className="font-bold text-[var(--text-primary)]">
                              {k.siswaCount} / {k.kapasitas}
                            </span>
                            <span className="text-[var(--text-muted)]">{pct}%</span>
                          </div>
                          <ProgressBar value={pct} />
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-center font-mono-num text-xs font-bold text-[var(--text-primary)]">
                        {k.guruCount}
                      </td>
                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <Badge tone={k.is_active ? 'emerald' : 'slate'}>
                          {k.is_active ? 'Aktif' : 'Arsip'}
                        </Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Compact List Rows */}
          <div className="md:hidden divide-y divide-[var(--border-subtle)]">
            {filtered.map((k) => {
              const pct =
                k.kapasitas > 0
                  ? Math.min(100, Math.round((k.siswaCount / k.kapasitas) * 100))
                  : 0;
              return (
                <div key={k.id} className="p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl clay-icon-emerald font-mono-num text-sm font-extrabold">
                        {k.tingkat}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-[var(--text-primary)]">
                          {k.nama}
                        </p>
                        <p className="truncate text-xs text-[var(--text-muted)]">
                          {k.campusNama} · TA {k.tahunAjaranNama}
                        </p>
                      </div>
                    </div>
                    <Badge tone={k.is_active ? 'emerald' : 'slate'}>
                      {k.is_active ? 'Aktif' : 'Arsip'}
                    </Badge>
                  </div>
                  <ProgressBar value={pct} />
                  <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                    <span>
                      Siswa: <strong className="text-[var(--text-primary)]">{k.siswaCount}/{k.kapasitas}</strong> · Guru:{' '}
                      <strong className="text-[var(--text-primary)]">{k.guruCount}</strong>
                    </span>
                    <span className="truncate max-w-[140px]">
                      {k.waliKelasNama ?? 'Tanpa wali'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((k) => (
            <Card
              key={k.id}
              variant="clay"
              className="clay-card-interactive p-5 flex flex-col justify-between gap-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl clay-icon-emerald font-mono-num font-extrabold">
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
              <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
                <span>
                  Siswa: <strong>{k.siswaCount}/{k.kapasitas}</strong>
                </span>
                <span>
                  Guru: <strong>{k.guruCount}</strong>
                </span>
              </div>
              <div className="text-xs text-[var(--text-muted)] border-t border-[var(--border-subtle)] pt-2.5">
                Wali Kelas: {k.waliKelasNama ?? 'Belum ditetapkan'}
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Create Kelas Modal */}
      {createOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-emerald-950/40 backdrop-blur-xs p-4"
          onClick={() => setCreateOpen(false)}
        >
          <Card variant="clay" className="w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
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
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
          <Card variant="clay" className="w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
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
