'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  FolderKanban,
  LayoutGrid,
  List,
  Plus,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { cn, formatDateId, formatNumber } from '@/lib/utils';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  Select,
  Textarea,
} from '@/components/ui/primitives';

export interface ProjectCardItem {
  readonly id: string;
  readonly nama: string;
  readonly deskripsi: string | null;
  readonly jenis_project: string;
  readonly teknologi: string | null;
  readonly status: string | null;
  readonly tanggal_mulai: string;
  readonly tanggal_selesai: string;
  readonly campusId: string;
  readonly campusNama: string;
  readonly kelasId: string;
  readonly kelasNama: string;
  readonly mapelNama: string;
  readonly mapelId: string;
}

const STATUS_TONE: Record<string, 'emerald' | 'amber' | 'teal' | 'slate'> = {
  AKTIF: 'emerald',
  DRAFT: 'amber',
  SELESAI: 'teal',
  ARSIP: 'slate',
};

const STATUS_LABEL: Record<string, string> = {
  ALL: 'Semua',
  AKTIF: 'Aktif',
  DRAFT: 'Draft',
  SELESAI: 'Selesai',
  ARSIP: 'Arsip',
};

const PAGE_SIZE_TABLE = 15;
const PAGE_SIZE_GRID = 12;

export function ProjectsCatalog({
  initialProjects,
  campuses,
  classes,
  subjects,
  activeYearId,
  activeSemesterId,
  defaultGuruId,
  defaultCampusId,
  canCreate,
}: {
  readonly initialProjects: readonly ProjectCardItem[];
  readonly campuses: ReadonlyArray<{ id: string; nama: string }>;
  readonly classes: ReadonlyArray<{ id: string; nama: string; campus_id: string }>;
  readonly subjects: ReadonlyArray<{ id: string; nama: string }>;
  readonly activeYearId: string;
  readonly activeSemesterId: string | null;
  readonly defaultGuruId: string;
  readonly defaultCampusId: string;
  readonly canCreate: boolean;
}) {
  const [projects, setProjects] = React.useState<readonly ProjectCardItem[]>(initialProjects);
  const [search, setSearch] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState('ALL');
  const [campusFilter, setCampusFilter] = React.useState('ALL');
  const [kelasFilter, setKelasFilter] = React.useState('ALL');
  const [mapelFilter, setMapelFilter] = React.useState('ALL');
  const [viewMode, setViewMode] = React.useState<'table' | 'grid'>('table');
  const [page, setPage] = React.useState(1);
  const [createOpen, setCreateOpen] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [feedback, setFeedback] = React.useState<string | null>(null);

  // Create form state
  const [nama, setNama] = React.useState('');
  const [deskripsi, setDeskripsi] = React.useState('');
  const [teknologi, setTeknologi] = React.useState('ESP32, Sensor, MQTT');
  const [jenis, setJenis] = React.useState<
    'IOT' | 'ROBOTIK' | 'DESAIN' | 'GAME' | 'WEBSITE' | 'LAINNYA'
  >('IOT');
  const [campusId, setCampusId] = React.useState(defaultCampusId || campuses[0]?.id || '');
  const [kelasId, setKelasId] = React.useState(classes[0]?.id ?? '');
  const [mapelId, setMapelId] = React.useState(subjects[0]?.id ?? '');
  const [startDate, setStartDate] = React.useState(new Date().toISOString().slice(0, 10));
  const [endDate, setEndDate] = React.useState(
    new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10)
  );

  const availableClasses = React.useMemo(
    () =>
      campusFilter === 'ALL'
        ? classes
        : classes.filter((k) => k.campus_id === campusFilter),
    [classes, campusFilter]
  );

  React.useEffect(() => {
    setPage(1);
  }, [search, statusFilter, campusFilter, kelasFilter, mapelFilter, viewMode]);

  const counts = React.useMemo(
    () => ({
      ALL: projects.length,
      AKTIF: projects.filter((p) => p.status === 'AKTIF').length,
      DRAFT: projects.filter((p) => p.status === 'DRAFT').length,
      SELESAI: projects.filter((p) => p.status === 'SELESAI').length,
      ARSIP: projects.filter((p) => p.status === 'ARSIP').length,
    }),
    [projects]
  );

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      if (statusFilter !== 'ALL' && p.status !== statusFilter) return false;
      if (campusFilter !== 'ALL' && p.campusId !== campusFilter) return false;
      if (kelasFilter !== 'ALL' && p.kelasId !== kelasFilter) return false;
      if (mapelFilter !== 'ALL' && p.mapelId !== mapelFilter) return false;
      if (!q) return true;
      return (
        p.nama.toLowerCase().includes(q) ||
        p.kelasNama.toLowerCase().includes(q) ||
        p.campusNama.toLowerCase().includes(q) ||
        p.mapelNama.toLowerCase().includes(q) ||
        (p.teknologi ?? '').toLowerCase().includes(q)
      );
    });
  }, [projects, search, statusFilter, campusFilter, kelasFilter, mapelFilter]);

  const pageSize = viewMode === 'table' ? PAGE_SIZE_TABLE : PAGE_SIZE_GRID;
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const paginated = filtered.slice(startIndex, startIndex + pageSize);

  const hasActiveFilters =
    search.trim() !== '' ||
    statusFilter !== 'ALL' ||
    campusFilter !== 'ALL' ||
    kelasFilter !== 'ALL' ||
    mapelFilter !== 'ALL';

  function resetFilters() {
    setSearch('');
    setStatusFilter('ALL');
    setCampusFilter('ALL');
    setKelasFilter('ALL');
    setMapelFilter('ALL');
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!defaultGuruId || !activeYearId || !kelasId || !mapelId) {
      setFeedback('Lengkapi data kelas, mata pelajaran, dan tahun ajaran aktif.');
      return;
    }
    setSaving(true);
    const supabase = createClient();
    const { data, error } = await supabase
      .from('projects')
      .insert({
        campus_id: campusId,
        guru_id: defaultGuruId,
        kelas_id: kelasId,
        mapel_id: mapelId,
        tahun_ajaran_id: activeYearId,
        semester_id: activeSemesterId,
        rubrik_id: 'default-rubrik-uuid-pbl-system',
        nama,
        deskripsi,
        jenis_project: jenis,
        teknologi,
        tanggal_mulai: startDate,
        tanggal_selesai: endDate,
        status: 'DRAFT',
      })
      .select('*')
      .single();

    setSaving(false);
    if (error || !data) {
      setFeedback(error?.message ?? 'Gagal membuat proyek.');
      return;
    }

    const cObj = campuses.find((c) => c.id === campusId);
    const kObj = classes.find((k) => k.id === kelasId);
    const mObj = subjects.find((m) => m.id === mapelId);
    setProjects((prev) => [
      {
        id: data.id,
        nama: data.nama,
        deskripsi: data.deskripsi,
        jenis_project: data.jenis_project,
        teknologi: data.teknologi,
        status: data.status,
        tanggal_mulai: data.tanggal_mulai,
        tanggal_selesai: data.tanggal_selesai,
        campusId: data.campus_id,
        campusNama: cObj?.nama ?? '-',
        kelasId: data.kelas_id,
        kelasNama: kObj?.nama ?? '-',
        mapelNama: mObj?.nama ?? '-',
        mapelId: data.mapel_id,
      },
      ...prev,
    ]);
    setNama('');
    setDeskripsi('');
    setCreateOpen(false);
    setFeedback('Proyek baru berhasil dibuat dengan status Draft.');
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight">
            Daftar Proyek
          </h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Filter berdasarkan kampus, kelas, mata pelajaran, atau status untuk menemukan proyek dengan cepat.
          </p>
        </div>
        {canCreate && (
          <Button onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" />
            Proyek Baru
          </Button>
        )}
      </div>

      {feedback && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200">
          {feedback}
        </div>
      )}

      {/* Quick Status Tabs (Tactile Clay Pills) */}
      <div className="flex flex-wrap items-center gap-2">
        {(['ALL', 'AKTIF', 'DRAFT', 'SELESAI', 'ARSIP'] as const).map((st) => {
          const active = statusFilter === st;
          return (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-2xl px-3.5 py-2 text-xs font-bold transition-all cursor-pointer border',
                active
                  ? 'clay-btn-primary border-emerald-600'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
              )}
            >
              <span>{STATUS_LABEL[st]}</span>
              <span
                className={cn(
                  'rounded-full px-1.5 py-0.5 text-[10.5px] font-mono-num',
                  active
                    ? 'bg-white/20 text-white'
                    : 'bg-[var(--bg-subtle)] text-[var(--text-muted)]'
                )}
              >
                {formatNumber(counts[st])}
              </span>
            </button>
          );
        })}
      </div>

      {/* Unified Filter Bar */}
      <Card variant="clay" className="p-4 space-y-3">
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-12">
          <div className="relative sm:col-span-2 lg:col-span-4">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama proyek, kelas, atau teknologi..."
              className="pl-10"
            />
          </div>

          {campuses.length > 1 && (
            <div className="lg:col-span-2">
              <Select
                value={campusFilter}
                onChange={(e) => {
                  setCampusFilter(e.target.value);
                  setKelasFilter('ALL');
                }}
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

          <div className={campuses.length > 1 ? 'lg:col-span-2' : 'lg:col-span-3'}>
            <Select
              value={kelasFilter}
              onChange={(e) => setKelasFilter(e.target.value)}
              aria-label="Filter kelas"
            >
              <option value="ALL">Semua Kelas</option>
              {availableClasses.map((k) => (
                <option key={k.id} value={k.id}>
                  {k.nama}
                </option>
              ))}
            </Select>
          </div>

          <div className={campuses.length > 1 ? 'lg:col-span-2' : 'lg:col-span-3'}>
            <Select
              value={mapelFilter}
              onChange={(e) => setMapelFilter(e.target.value)}
              aria-label="Filter mata pelajaran"
            >
              <option value="ALL">Semua Mapel</option>
              {subjects.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.nama}
                </option>
              ))}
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
                  'rounded-xl px-2.5 py-1.5 text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors',
                  viewMode === 'table'
                    ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-300'
                    : 'text-[var(--text-muted)]'
                )}
                aria-label="Tampilan tabel"
              >
                <List className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Tabel</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={cn(
                  'rounded-xl px-2.5 py-1.5 text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors',
                  viewMode === 'grid'
                    ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-300'
                    : 'text-[var(--text-muted)]'
                )}
                aria-label="Tampilan kartu"
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Kartu</span>
              </button>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-[var(--text-muted)] pt-1 border-t border-[var(--border-subtle)]/70">
          <span className="inline-flex items-center gap-1.5">
            <SlidersHorizontal className="h-3.5 w-3.5 text-emerald-600" />
            Menampilkan{' '}
            <strong className="text-[var(--text-primary)]">
              {filtered.length === 0 ? 0 : startIndex + 1}–
              {Math.min(startIndex + pageSize, filtered.length)}
            </strong>{' '}
            dari <strong className="text-[var(--text-primary)]">{formatNumber(filtered.length)}</strong> proyek
          </span>
          <span>
            Halaman {safePage} / {totalPages}
          </span>
        </div>
      </Card>

      {/* Main Content */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={<FolderKanban className="h-6 w-6" />}
          title="Tidak Ada Proyek Ditemukan"
          description="Coba ubah atau reset filter yang aktif untuk melihat daftar proyek lainnya."
          action={
            hasActiveFilters ? (
              <Button variant="secondary" onClick={resetFilters}>
                <RotateCcw className="h-4 w-4" />
                Reset Filter
              </Button>
            ) : undefined
          }
        />
      ) : viewMode === 'table' ? (
        <Card className="overflow-hidden">
          {/* Desktop Clean Scannable Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)]/70 text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  <th className="px-5 py-3.5">Proyek</th>
                  <th className="px-4 py-3.5">Mapel &amp; Kategori</th>
                  <th className="px-4 py-3.5">Kelas &amp; Kampus</th>
                  <th className="px-4 py-3.5">Tenggat</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {paginated.map((project) => (
                  <tr
                    key={project.id}
                    className="hover:bg-[var(--bg-subtle)]/45 transition-colors"
                  >
                    <td className="px-5 py-3.5 max-w-sm">
                      <Link
                        href={`/guru/projects/${project.id}`}
                        className="font-bold text-[var(--text-primary)] hover:text-emerald-700 dark:hover:text-emerald-400 line-clamp-1"
                      >
                        {project.nama}
                      </Link>
                      {project.teknologi && (
                        <p className="mt-0.5 text-xs text-[var(--text-muted)] truncate">
                          {project.teknologi}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <div className="font-semibold text-xs text-[var(--text-primary)]">
                        {project.mapelNama}
                      </div>
                      <div className="text-[11px] text-[var(--text-muted)]">
                        {project.jenis_project}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <div className="font-semibold text-xs text-[var(--text-primary)]">
                        {project.kelasNama}
                      </div>
                      <div className="text-[11px] text-[var(--text-muted)]">
                        {project.campusNama}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap text-xs text-[var(--text-secondary)]">
                      {formatDateId(project.tanggal_selesai)}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <Badge tone={STATUS_TONE[project.status ?? 'DRAFT'] ?? 'slate'}>
                        {STATUS_LABEL[project.status ?? 'DRAFT'] ?? project.status}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <Link
                        href={`/guru/projects/${project.id}`}
                        className="inline-flex items-center rounded-xl bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/70 dark:text-emerald-300"
                      >
                        Kelola →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Compact Rows (Single Clean Container — No Cluttered Card Wall) */}
          <div className="md:hidden divide-y divide-[var(--border-subtle)]">
            {paginated.map((project) => (
              <Link
                key={project.id}
                href={`/guru/projects/${project.id}`}
                className="block px-4 py-3.5 hover:bg-[var(--bg-subtle)]/50 transition-colors"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[var(--text-primary)] line-clamp-1">
                      {project.nama}
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                      {project.mapelNama} · {project.kelasNama} · {project.campusNama}
                    </p>
                  </div>
                  <Badge tone={STATUS_TONE[project.status ?? 'DRAFT'] ?? 'slate'}>
                    {STATUS_LABEL[project.status ?? 'DRAFT'] ?? project.status}
                  </Badge>
                </div>
                <div className="mt-2 flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3 w-3 text-emerald-600" />
                    {formatDateId(project.tanggal_selesai)}
                  </span>
                  <span className="font-bold text-emerald-700 dark:text-emerald-400">
                    Kelola →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </Card>
      ) : (
        /* Optional Grid View (Paginated to 12 clean cards) */
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {paginated.map((project) => (
            <Card
              key={project.id}
              variant="clay"
              className="clay-card-interactive p-5 flex flex-col justify-between gap-3.5"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <Badge tone="teal">{project.mapelNama}</Badge>
                  <Badge tone={STATUS_TONE[project.status ?? 'DRAFT'] ?? 'slate'}>
                    {STATUS_LABEL[project.status ?? 'DRAFT'] ?? project.status}
                  </Badge>
                </div>
                <h2 className="font-display text-base font-bold leading-snug line-clamp-2">
                  {project.nama}
                </h2>
                <p className="text-xs text-[var(--text-muted)]">
                  {project.kelasNama} · {project.campusNama}
                </p>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-[var(--border-subtle)] text-xs">
                <span className="inline-flex items-center gap-1.5 text-[var(--text-muted)]">
                  <Calendar className="h-3.5 w-3.5 text-emerald-600" />
                  {formatDateId(project.tanggal_selesai)}
                </span>
                <Link
                  href={`/guru/projects/${project.id}`}
                  className="font-bold text-emerald-700 hover:underline dark:text-emerald-400"
                >
                  Kelola →
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Pagination Bar */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between gap-3 pt-1">
          <Button
            variant="outline"
            size="sm"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            <ChevronLeft className="h-4 w-4" />
            Sebelumnya
          </Button>
          <span className="text-xs font-semibold text-[var(--text-secondary)]">
            Halaman {safePage} dari {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          >
            Berikutnya
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )}

      {/* Create Project Modal */}
      {createOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-emerald-950/40 backdrop-blur-xs p-4"
          onClick={() => setCreateOpen(false)}
        >
          <Card
            variant="clay"
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl clay-icon-emerald">
                  <FolderKanban className="h-4 w-4" />
                </div>
                <h3 className="font-display text-lg font-bold">Buat Proyek Baru</h3>
              </div>
              <button onClick={() => setCreateOpen(false)} className="cursor-pointer">
                <X className="h-5 w-5 text-[var(--text-muted)]" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-semibold">Nama Proyek</label>
                <Input
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  placeholder="Smart Greenhouse ESP32 & MQTT"
                  required
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold">Kategori</label>
                  <Select
                    value={jenis}
                    onChange={(e) => setJenis(e.target.value as typeof jenis)}
                  >
                    {['IOT', 'ROBOTIK', 'DESAIN', 'GAME', 'WEBSITE', 'LAINNYA'].map((j) => (
                      <option key={j} value={j}>
                        {j}
                      </option>
                    ))}
                  </Select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Mata Pelajaran</label>
                  <Select value={mapelId} onChange={(e) => setMapelId(e.target.value)}>
                    {subjects.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.nama}
                      </option>
                    ))}
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
                  <label className="mb-1 block text-xs font-semibold">Kelas</label>
                  <Select value={kelasId} onChange={(e) => setKelasId(e.target.value)}>
                    {classes
                      .filter((k) => !campusId || k.campus_id === campusId)
                      .map((k) => (
                        <option key={k.id} value={k.id}>
                          {k.nama}
                        </option>
                      ))}
                  </Select>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">
                  Teknologi (pisahkan dengan koma)
                </label>
                <Input value={teknologi} onChange={(e) => setTeknologi(e.target.value)} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Deskripsi</label>
                <Textarea
                  rows={3}
                  value={deskripsi}
                  onChange={(e) => setDeskripsi(e.target.value)}
                  placeholder="Ringkasan target proyek dan hasil yang diharapkan..."
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold">Mulai</label>
                  <Input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Tenggat</label>
                  <Input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    required
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button variant="outline" onClick={() => setCreateOpen(false)}>
                  Batal
                </Button>
                <Button type="submit" disabled={saving}>
                  {saving ? 'Menyimpan...' : 'Simpan Proyek'}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
