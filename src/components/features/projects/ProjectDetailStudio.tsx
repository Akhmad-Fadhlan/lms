'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  FileText,
  Lock,
  Plus,
  Rocket,
  Video,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { formatDateId } from '@/lib/utils';
import { Badge, Button, Card, Input, ProgressBar } from '@/components/ui/primitives';

export interface MateriItem {
  readonly id: string;
  readonly tipe: string;
  readonly judul: string;
  readonly deskripsi: string | null;
  readonly file_url: string | null;
  readonly external_url: string | null;
  readonly is_required: boolean;
  readonly opened: boolean;
}

export interface IndikatorItem {
  readonly id: string;
  readonly nama: string;
  readonly deskripsi: string | null;
  readonly bobot: number;
  readonly subIndikators: ReadonlyArray<{
    readonly id: string;
    readonly nama: string;
    readonly bobot: number;
  }>;
  readonly materis: readonly MateriItem[];
}

export interface ProjectDetailData {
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
  readonly siswaCount: number;
  readonly submissionCount: number;
}

export function ProjectDetailStudio({
  project,
  initialIndikators,
  mode,
  siswaId,
}: {
  readonly project: ProjectDetailData;
  readonly initialIndikators: readonly IndikatorItem[];
  readonly mode: 'staff' | 'siswa';
  readonly siswaId?: string | null;
}) {
  const [indikators, setIndikators] = React.useState<readonly IndikatorItem[]>(initialIndikators);
  const [status, setStatus] = React.useState(project.status ?? 'DRAFT');
  const [newIndNama, setNewIndNama] = React.useState('');
  const [newIndBobot, setNewIndBobot] = React.useState('25');
  const [msg, setMsg] = React.useState<string | null>(null);

  const allRequiredMateri = indikators.flatMap((i) =>
    i.materis.filter((m) => m.is_required)
  );
  const openedRequiredCount = allRequiredMateri.filter((m) => m.opened).length;
  const materiGatePassed =
    allRequiredMateri.length === 0 || openedRequiredCount >= allRequiredMateri.length;

  const totalBobot = indikators.reduce((sum, ind) => sum + Number(ind.bobot), 0);

  const handlePublish = async () => {
    const supabase = createClient();
    const nextStatus = status === 'AKTIF' ? 'SELESAI' : 'AKTIF';
    const { error } = await supabase
      .from('projects')
      .update({
        status: nextStatus,
        published_at: nextStatus === 'AKTIF' ? new Date().toISOString() : undefined,
      })
      .eq('id', project.id);

    if (!error) {
      setStatus(nextStatus);
      setMsg(`Status project diperbarui menjadi ${nextStatus}.`);
    }
  };

  const handleAddIndikator = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newIndNama.trim()) return;
    const supabase = createClient();
    const { data, error } = await supabase
      .from('project_indikator')
      .insert({
        project_id: project.id,
        nama: newIndNama.trim(),
        bobot: Number(newIndBobot),
        urutan: indikators.length + 1,
      })
      .select('*')
      .single();

    if (!error && data) {
      setIndikators((prev) => [
        ...prev,
        {
          id: data.id,
          nama: data.nama,
          deskripsi: data.deskripsi,
          bobot: Number(data.bobot),
          subIndikators: [],
          materis: [],
        },
      ]);
      setNewIndNama('');
      setMsg('Indikator penilaian berhasil ditambahkan.');
    }
  };

  const markMateriOpened = async (indikatorId: string, materi: MateriItem) => {
    const targetUrl = materi.external_url || materi.file_url;
    if (targetUrl) {
      window.open(targetUrl, '_blank', 'noopener,noreferrer');
    }
    if (mode !== 'siswa' || !siswaId || materi.opened) return;

    const supabase = createClient();
    const { error } = await supabase.from('project_materi_progress').upsert(
      {
        id: crypto.randomUUID(),
        materi_id: materi.id,
        siswa_id: siswaId,
        opened_at: new Date().toISOString(),
        completed_at: new Date().toISOString(),
        last_seen_at: new Date().toISOString(),
      },
      { onConflict: 'materi_id,siswa_id' }
    );

    if (!error) {
      setIndikators((prev) =>
        prev.map((ind) =>
          ind.id === indikatorId
            ? {
                ...ind,
                materis: ind.materis.map((m) =>
                  m.id === materi.id ? { ...m, opened: true } : m
                ),
              }
            : ind
        )
      );
    }
  };

  return (
    <div className="space-y-6">
      <Link
        href={mode === 'siswa' ? '/siswa/projects' : '/guru/projects'}
        className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Kembali ke Daftar Project
      </Link>

      {/* Hero Banner */}
      <Card className="p-5 sm:p-6 border-l-4 border-l-emerald-600">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge tone="emerald">{status}</Badge>
              <Badge tone="teal">{project.jenis_project}</Badge>
              <Badge tone="slate">{project.mapelNama}</Badge>
            </div>
            <h1 className="font-display text-2xl font-extrabold">{project.nama}</h1>
            <p className="text-sm text-[var(--text-muted)]">
              {project.kelasNama} · {project.campusNama} · Tenggat {formatDateId(project.tanggal_selesai)}
            </p>
            {project.deskripsi && (
              <p className="text-sm text-[var(--text-secondary)] max-w-2xl pt-1">
                {project.deskripsi}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            {mode === 'staff' ? (
              <Button onClick={handlePublish}>
                <Rocket className="h-4 w-4" />
                {status === 'AKTIF' ? 'Tandai Selesai' : 'Publish Project'}
              </Button>
            ) : materiGatePassed ? (
              <Link href={`/siswa/submissions?project=${project.id}`}>
                <Button>
                  <CheckCircle2 className="h-4 w-4" />
                  Kumpulkan Tugas →
                </Button>
              </Link>
            ) : (
              <Button variant="outline" disabled>
                <Lock className="h-4 w-4" />
                Buka Semua Materi Wajib ({openedRequiredCount}/{allRequiredMateri.length})
              </Button>
            )}
          </div>
        </div>
      </Card>

      {msg && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-800">
          {msg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Indikator & Sub-Indikator Accordion */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-base sm:text-lg font-bold">
              Indikator, Rubrik &amp; Materi Pembelajaran
            </h2>
            <Badge tone={Math.abs(totalBobot - 100) < 0.01 ? 'emerald' : 'amber'}>
              Total Bobot: {totalBobot}%
            </Badge>
          </div>

          {indikators.length === 0 ? (
            <Card className="p-8 text-center text-sm text-[var(--text-muted)]">
              Belum ada indikator pada project ini.
            </Card>
          ) : (
            indikators.map((ind, idx) => (
              <Card key={ind.id} className="p-5 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-600 text-xs font-bold text-white">
                        {idx + 1}
                      </span>
                      <h3 className="font-display text-base font-bold">{ind.nama}</h3>
                    </div>
                    {ind.deskripsi && (
                      <p className="mt-1 text-xs text-[var(--text-muted)]">{ind.deskripsi}</p>
                    )}
                  </div>
                  <Badge tone="emerald" className="font-mono-num">
                    Bobot {ind.bobot}%
                  </Badge>
                </div>

                {/* Sub-indikators */}
                {ind.subIndikators.length > 0 && (
                  <div className="space-y-1.5 rounded-xl bg-[var(--bg-subtle)] p-3">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                      Sub-Indikator Rubrik ({ind.subIndikators.length})
                    </div>
                    {ind.subIndikators.map((sub, sIdx) => (
                      <div
                        key={sub.id}
                        className="flex items-center justify-between gap-2 rounded-lg bg-[var(--bg-surface)] px-3 py-2 text-xs"
                      >
                        <span className="font-medium">
                          {idx + 1}.{sIdx + 1} {sub.nama}
                        </span>
                        <span className="font-mono-num font-bold text-emerald-600">
                          {sub.bobot}%
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Materi strip */}
                {ind.materis.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                      Materi Terlampir
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {ind.materis.map((m) => (
                        <button
                          key={m.id}
                          onClick={() => markMateriOpened(ind.id, m)}
                          className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-left hover:border-emerald-400 transition-colors cursor-pointer"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            {m.tipe === 'VIDEO' || m.tipe === 'YOUTUBE' ? (
                              <Video className="h-4 w-4 text-rose-500 shrink-0" />
                            ) : (
                              <FileText className="h-4 w-4 text-emerald-600 shrink-0" />
                            )}
                            <div className="min-w-0">
                              <div className="text-xs font-bold truncate">{m.judul}</div>
                              <div className="text-[11px] text-[var(--text-muted)]">
                                {m.tipe} {m.is_required ? '· Wajib' : ''}
                              </div>
                            </div>
                          </div>
                          {mode === 'siswa' && m.opened ? (
                            <Badge tone="emerald">Dibaca ✓</Badge>
                          ) : (
                            <ExternalLink className="h-3.5 w-3.5 text-[var(--text-muted)] shrink-0" />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </Card>
            ))
          )}

          {mode === 'staff' && (
            <Card className="p-4">
              <form onSubmit={handleAddIndikator} className="flex flex-col sm:flex-row gap-2.5">
                <Input
                  value={newIndNama}
                  onChange={(e) => setNewIndNama(e.target.value)}
                  placeholder="Tambah indikator baru (mis. Pengujian & Dokumentasi)..."
                  className="flex-1"
                />
                <Input
                  type="number"
                  min={1}
                  max={100}
                  value={newIndBobot}
                  onChange={(e) => setNewIndBobot(e.target.value)}
                  className="sm:w-24 font-mono-num"
                />
                <Button type="submit">
                  <Plus className="h-4 w-4" />
                  Tambah
                </Button>
              </form>
            </Card>
          )}
        </div>

        {/* Right Summary Sidebar */}
        <div className="lg:col-span-4 space-y-4">
          <Card className="p-5 space-y-4">
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-emerald-600" />
              <h3 className="font-display text-sm font-bold">Ringkasan Project</h3>
            </div>
            {mode === 'siswa' ? (
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-semibold">
                  <span>Materi Wajib Dibaca</span>
                  <span className="font-mono-num text-emerald-600">
                    {openedRequiredCount} / {allRequiredMateri.length}
                  </span>
                </div>
                <ProgressBar
                  value={
                    allRequiredMateri.length > 0
                      ? (openedRequiredCount / allRequiredMateri.length) * 100
                      : 100
                  }
                />
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 text-center">
                <div className="rounded-xl bg-[var(--bg-subtle)] p-3">
                  <div className="font-mono-num text-xl font-extrabold">{project.siswaCount}</div>
                  <div className="text-[11px] text-[var(--text-muted)]">Peserta</div>
                </div>
                <div className="rounded-xl bg-[var(--bg-subtle)] p-3">
                  <div className="font-mono-num text-xl font-extrabold text-emerald-600">
                    {project.submissionCount}
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)]">Submission</div>
                </div>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
