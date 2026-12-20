'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  Calendar,
  FolderKanban,
  LayoutGrid,
  List,
  Plus,
  Search,
  X,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { formatDateId } from '@/lib/utils';
import { Badge, Button, Card, Input, Select, Textarea } from '@/components/ui/primitives';

export interface ProjectCardItem {
  readonly id: string;
  readonly nama: string;
  readonly deskripsi: string | null;
  readonly jenis_project: string;
  readonly teknologi: string | null;
  readonly status: string | null;
  readonly tanggal_mulai: string;
  readonly tanggal_selesai: string;
  readonly campusNama: string;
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
  const [mapelFilter, setMapelFilter] = React.useState('ALL');
  const [viewMode, setViewMode] = React.useState<'grid' | 'list'>('grid');
  const [createOpen, setCreateOpen] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [feedback, setFeedback] = React.useState<string | null>(null);

  // Create form state
  const [nama, setNama] = React.useState('');
  const [deskripsi, setDeskripsi] = React.useState('');
  const [teknologi, setTeknologi] = React.useState('ESP32, Sensor, MQTT');
  const [jenis, setJenis] = React.useState<'IOT' | 'ROBOTIK' | 'DESAIN' | 'GAME' | 'WEBSITE' | 'LAINNYA'>('IOT');
  const [campusId, setCampusId] = React.useState(defaultCampusId || campuses[0]?.id || '');
  const [kelasId, setKelasId] = React.useState(classes[0]?.id ?? '');
  const [mapelId, setMapelId] = React.useState(subjects[0]?.id ?? '');
  const [startDate, setStartDate] = React.useState(new Date().toISOString().slice(0, 10));
  const [endDate, setEndDate] = React.useState(
    new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10)
  );

  const filtered = projects.filter((p) => {
    const matchStatus = statusFilter === 'ALL' || p.status === statusFilter;
    const matchMapel = mapelFilter === 'ALL' || p.mapelId === mapelFilter;
    const q = search.toLowerCase();
    const matchQ =
      !q ||
      p.nama.toLowerCase().includes(q) ||
      p.kelasNama.toLowerCase().includes(q) ||
      p.campusNama.toLowerCase().includes(q) ||
      (p.teknologi ?? '').toLowerCase().includes(q);
    return matchStatus && matchMapel && matchQ;
  });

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
      setFeedback(error?.message ?? 'Gagal membuat project');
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
        campusNama: cObj?.nama ?? '-',
        kelasNama: kObj?.nama ?? '-',
        mapelNama: mObj?.nama ?? '-',
        mapelId: data.mapel_id,
      },
      ...prev,
    ]);
    setNama('');
    setDeskripsi('');
    setCreateOpen(false);
    setFeedback('Project baru berhasil dibuat dalam status DRAFT.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-600">
            Kurikulum Project Based Learning
          </p>
          <h1 className="font-display text-2xl font-extrabold">
            Daftar Project ({projects.length})
          </h1>
          <p className="text-sm text-[var(--text-muted)]">
            Kelola proyek pembelajaran, indikator penilaian rubrik, dan materi praktik.
          </p>
        </div>
        {canCreate && (
          <Button onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" />
            Project Baru
          </Button>
        )}
      </div>

      {feedback && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200">
          {feedback}
        </div>
      )}

      {/* Filter Pills + Search */}
      <div className="flex flex-col lg:flex-row gap-3 lg:items-center justify-between">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {['ALL', 'AKTIF', 'DRAFT', 'SELESAI', 'ARSIP'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                statusFilter === st
                  ? 'bg-emerald-600 text-white'
                  : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
              }`}
            >
              {st === 'ALL' ? 'Semua' : st}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari project, kelas, teknologi..."
              className="pl-9"
            />
          </div>
          <Select
            value={mapelFilter}
            onChange={(e) => setMapelFilter(e.target.value)}
            className="w-36"
          >
            <option value="ALL">Semua Mapel</option>
            {subjects.map((m) => (
              <option key={m.id} value={m.id}>
                {m.nama}
              </option>
            ))}
          </Select>
          <div className="hidden sm:flex rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5">
            <button
              onClick={() => setViewMode('grid')}
              className={`rounded-lg p-2 cursor-pointer ${
                viewMode === 'grid' ? 'bg-emerald-50 text-emerald-700' : 'text-[var(--text-muted)]'
              }`}
              aria-label="Tampilan grid"
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`rounded-lg p-2 cursor-pointer ${
                viewMode === 'list' ? 'bg-emerald-50 text-emerald-700' : 'text-[var(--text-muted)]'
              }`}
              aria-label="Tampilan daftar"
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Project Cards Grid / List */}
      <div
        className={
          viewMode === 'grid'
            ? 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4'
            : 'space-y-3'
        }
      >
        {filtered.slice(0, 60).map((project) => {
          const techTags = (project.teknologi ?? '')
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean)
            .slice(0, 4);

          return (
            <Card
              key={project.id}
              className="p-5 flex flex-col justify-between gap-4 hover:border-emerald-300 dark:hover:border-emerald-700 transition-all"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <Badge tone="teal">{project.jenis_project}</Badge>
                    <Badge tone="slate">{project.mapelNama}</Badge>
                  </div>
                  <Badge tone={STATUS_TONE[project.status ?? 'DRAFT'] ?? 'slate'}>
                    {project.status ?? 'DRAFT'}
                  </Badge>
                </div>

                <div>
                  <h2 className="font-display text-base font-bold leading-snug line-clamp-2">
                    {project.nama}
                  </h2>
                  <p className="mt-1 text-xs text-[var(--text-muted)]">
                    {project.kelasNama} · {project.campusNama}
                  </p>
                </div>

                {techTags.length > 0 && (
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {techTags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-lg bg-[var(--bg-subtle)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-[var(--border-subtle)] text-xs">
                <span className="inline-flex items-center gap-1.5 text-[var(--text-muted)]">
                  <Calendar className="h-3.5 w-3.5 text-emerald-600" />
                  {formatDateId(project.tanggal_selesai)}
                </span>
                <Link
                  href={`/guru/projects/${project.id}`}
                  className="font-bold text-emerald-600 hover:text-emerald-700"
                >
                  Kelola Project →
                </Link>
              </div>
            </Card>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <Card className="p-10 text-center">
          <FolderKanban className="mx-auto h-8 w-8 text-emerald-600 mb-2" />
          <p className="text-sm font-semibold">Tidak ada project sesuai filter saat ini.</p>
        </Card>
      )}

      {/* Create Project Modal */}
      {createOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-emerald-950/40 backdrop-blur-xs p-4"
          onClick={() => setCreateOpen(false)}
        >
          <Card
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
                <label className="mb-1 block text-xs font-semibold">Nama Project</label>
                <Input
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  placeholder="Smart Greenhouse ESP32 & MQTT"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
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
              <div className="grid grid-cols-2 gap-3">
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
                  placeholder="Ringkasan target project dan output yang diharapkan..."
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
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
                  {saving ? 'Menyimpan...' : 'Simpan Project'}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
