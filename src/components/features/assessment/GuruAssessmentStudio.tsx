'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import * as XLSX from 'xlsx';
import {
  Award,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Save,
  Search,
  Send,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import {
  RUBRIC_SCALE_ITEMS,
  calculateLetterGrade,
  calculateWeightedProjectScore,
  classifyScaleFive,
  type IndicatorGroupInput,
} from '@/services/grading.service';
import {
  Avatar,
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  Select,
} from '@/components/ui/primitives';
import { cn, formatDateId, formatDecimal } from '@/lib/utils';

export interface AssessmentSubIndikator {
  readonly id: string;
  readonly nama: string;
  readonly bobot: number;
}

export interface AssessmentIndikator {
  readonly id: string;
  readonly nama: string;
  readonly bobot: number;
  readonly subs: readonly AssessmentSubIndikator[];
}

export interface AssessmentProjectMeta {
  readonly id: string;
  readonly nama: string;
  readonly mapel: string;
  readonly kelas: string;
  readonly indikators: readonly AssessmentIndikator[];
}

export interface AssessmentRow {
  readonly key: string;
  readonly project_id: string;
  readonly project_nama: string;
  readonly mapel_nama: string;
  readonly kelas_nama: string;
  readonly siswa_id: string;
  readonly siswa_user_id: string;
  readonly siswa_nama: string;
  readonly siswa_nis: string | null;
  readonly siswa_photo: string | null;
  readonly submission_id: string | null;
  readonly nilai_project_id: string | null;
  readonly nilai_akhir: number | null;
  readonly grade: string | null;
  readonly status: 'UNGRADED' | 'DRAFT' | 'PUBLISHED';
  readonly published_at: string | null;
  readonly existingScores: Readonly<Record<string, number>>;
}

interface GuruAssessmentStudioProps {
  readonly projects: readonly AssessmentProjectMeta[];
  readonly rows: readonly AssessmentRow[];
  readonly currentGuruId: string | null;
}

type TabFilter = 'ALL' | 'UNGRADED' | 'DRAFT' | 'PUBLISHED';

export function GuruAssessmentStudio({
  projects,
  rows: initialRows,
  currentGuruId,
}: GuruAssessmentStudioProps) {
  const router = useRouter();
  const [rows, setRows] = React.useState<readonly AssessmentRow[]>(initialRows);
  const [tab, setTab] = React.useState<TabFilter>('ALL');
  const [projectFilter, setProjectFilter] = React.useState<string>('ALL');
  const [search, setSearch] = React.useState('');
  const [selectedKey, setSelectedKey] = React.useState<string | null>(
    initialRows[0]?.key ?? null
  );
  const [scoresBySub, setScoresBySub] = React.useState<Record<string, number>>({});
  const [directScore, setDirectScore] = React.useState<string>('85');
  const [saving, setSaving] = React.useState(false);
  const [notice, setNotice] = React.useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const projectMap = React.useMemo(
    () => new Map(projects.map((p) => [p.id, p])),
    [projects]
  );

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((row) => {
      if (tab !== 'ALL' && row.status !== tab) return false;
      if (projectFilter !== 'ALL' && row.project_id !== projectFilter) return false;
      if (!q) return true;
      return (
        row.siswa_nama.toLowerCase().includes(q) ||
        row.project_nama.toLowerCase().includes(q) ||
        row.kelas_nama.toLowerCase().includes(q)
      );
    });
  }, [rows, tab, projectFilter, search]);

  const active = React.useMemo(
    () => filtered.find((r) => r.key === selectedKey) ?? filtered[0] ?? null,
    [filtered, selectedKey]
  );

  const activeProject = active ? projectMap.get(active.project_id) ?? null : null;
  const hasRubric = Boolean(
    activeProject && activeProject.indikators.some((ind) => ind.subs.length > 0)
  );

  React.useEffect(() => {
    if (!active) return;
    setScoresBySub({ ...active.existingScores });
    setDirectScore(active.nilai_akhir !== null ? String(active.nilai_akhir) : '85');
    setNotice(null);
  }, [active]);

  const liveSummary = React.useMemo(() => {
    if (hasRubric && activeProject) {
      const groups: IndicatorGroupInput[] = activeProject.indikators.map((ind) => ({
        indikatorId: ind.id,
        bobot: ind.bobot,
        subIndikators: ind.subs.map((sub) => ({
          subIndikatorId: sub.id,
          bobot: sub.bobot,
          skor: scoresBySub[sub.id] ?? 0,
        })),
      }));
      return calculateWeightedProjectScore(groups, 5);
    }

    const numeric = Math.max(0, Math.min(100, Number(directScore) || 0));
    const skala = Math.round((numeric / 20) * 100) / 100;
    return {
      nilaiAkhir: Math.round(numeric * 100) / 100,
      grade: calculateLetterGrade(numeric),
      skalaLima: skala,
      klasifikasi: classifyScaleFive(skala),
      perIndikator: [],
    };
  }, [hasRubric, activeProject, scoresBySub, directScore]);

  function handleSetSubScore(subId: string, skor: number) {
    setScoresBySub((prev) => ({
      ...prev,
      [subId]: skor,
    }));
  }

  async function handleSave(publish: boolean) {
    if (!active) return;
    setNotice(null);
    setSaving(true);

    try {
      const supabase = createClient();
      const targetStatus = publish ? 'PUBLISHED' : 'DRAFT';
      const nowIso = new Date().toISOString();

      if (hasRubric && active.submission_id && currentGuruId && activeProject) {
        const subEntries = activeProject.indikators.flatMap((ind) =>
          ind.subs.map((sub) => ({
            sub_indikator_id: sub.id,
            skor: scoresBySub[sub.id] ?? 0,
          }))
        );

        for (const entry of subEntries) {
          if (entry.skor <= 0) continue;
          const { data: existing } = await supabase
            .from('penilaian')
            .select('id')
            .eq('submission_id', active.submission_id)
            .eq('sub_indikator_id', entry.sub_indikator_id)
            .maybeSingle();

          if (existing?.id) {
            await supabase
              .from('penilaian')
              .update({ skor: entry.skor, guru_id: currentGuruId })
              .eq('id', existing.id);
          } else {
            await supabase.from('penilaian').insert({
              submission_id: active.submission_id,
              sub_indikator_id: entry.sub_indikator_id,
              guru_id: currentGuruId,
              skor: entry.skor,
            });
          }
        }
      }

      let nilaiId = active.nilai_project_id;
      if (nilaiId) {
        const { error } = await supabase
          .from('nilai_project')
          .update({
            nilai_akhir: liveSummary.nilaiAkhir,
            grade: liveSummary.grade,
            status: targetStatus,
            published_at: publish ? nowIso : null,
          })
          .eq('id', nilaiId);
        if (error) throw error;
      } else {
        const { data: inserted, error } = await supabase
          .from('nilai_project')
          .insert({
            project_id: active.project_id,
            siswa_id: active.siswa_id,
            nilai_akhir: liveSummary.nilaiAkhir,
            grade: liveSummary.grade,
            status: targetStatus,
            published_at: publish ? nowIso : null,
          })
          .select('id')
          .single();
        if (error) throw error;
        nilaiId = inserted.id;
      }

      if (publish && active.siswa_user_id) {
        await supabase.from('notifications').insert({
          user_id: active.siswa_user_id,
          title: `Nilai Dipublikasikan: ${active.project_nama}`,
          message: `Nilai akhir Anda ${liveSummary.nilaiAkhir} (Grade ${liveSummary.grade} — ${liveSummary.klasifikasi}).`,
          type: 'SUCCESS',
          action_url: '/siswa/nilai',
        });
      }

      setRows((prev) =>
        prev.map((r) =>
          r.key === active.key
            ? {
                ...r,
                nilai_project_id: nilaiId,
                nilai_akhir: liveSummary.nilaiAkhir,
                grade: liveSummary.grade,
                status: targetStatus,
                published_at: publish ? nowIso : r.published_at,
                existingScores: { ...scoresBySub },
              }
            : r
        )
      );

      setNotice({
        type: 'ok',
        text: publish
          ? `Nilai ${liveSummary.nilaiAkhir} (${liveSummary.grade}) dipublikasikan dan dikirim ke siswa.`
          : 'Draft penilaian berhasil disimpan.',
      });
      router.refresh();
    } catch (err) {
      setNotice({
        type: 'err',
        text: err instanceof Error ? err.message : 'Gagal menyimpan penilaian.',
      });
    } finally {
      setSaving(false);
    }
  }

  function handleExportExcel() {
    const exportRows = filtered.map((r, index) => ({
      No: index + 1,
      NIS: r.siswa_nis ?? '-',
      'Nama Siswa': r.siswa_nama,
      Kelas: r.kelas_nama,
      'Mata Pelajaran': r.mapel_nama,
      Project: r.project_nama,
      'Nilai Akhir': r.nilai_akhir ?? 0,
      Grade: r.grade ?? '-',
      Status: r.status,
      'Tanggal Publikasi': r.published_at ? formatDateId(r.published_at) : '-',
    }));

    const ws = XLSX.utils.json_to_sheet(exportRows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Nilai Project');
    XLSX.writeFile(wb, `rekap-nilai-pbl-${new Date().toISOString().slice(0, 10)}.xlsx`);
  }

  const counts = React.useMemo(
    () => ({
      ALL: rows.length,
      UNGRADED: rows.filter((r) => r.status === 'UNGRADED').length,
      DRAFT: rows.filter((r) => r.status === 'DRAFT').length,
      PUBLISHED: rows.filter((r) => r.status === 'PUBLISHED').length,
    }),
    [rows]
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)]">
            Penilaian Proyek
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Berikan skor rubrik 1–5 untuk setiap indikator dan unduh rekap nilai Excel.
          </p>
        </div>
        <Button variant="secondary" onClick={handleExportExcel} disabled={filtered.length === 0}>
          <FileSpreadsheet className="h-4 w-4" />
          Ekspor Excel (.xlsx)
          <Download className="h-3.5 w-3.5" />
        </Button>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-2">
          {(['ALL', 'UNGRADED', 'DRAFT', 'PUBLISHED'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={cn(
                'rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer',
                tab === t
                  ? 'border-emerald-600 bg-emerald-600 text-white shadow-sm'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
              )}
            >
              {t === 'ALL'
                ? 'Semua'
                : t === 'UNGRADED'
                  ? 'Belum Dinilai'
                  : t === 'DRAFT'
                    ? 'Draft'
                    : 'Dipublikasikan'}{' '}
              <span className="ml-1 opacity-80">({counts[t]})</span>
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <Select
            value={projectFilter}
            onChange={(e) => setProjectFilter(e.target.value)}
            className="sm:w-64"
          >
            <option value="ALL">Semua Project ({projects.length})</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nama} — {p.kelas}
              </option>
            ))}
          </Select>
          <div className="relative sm:w-56">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari siswa..."
              className="pl-9"
            />
          </div>
        </div>
      </div>

      {rows.length === 0 ? (
        <EmptyState
          icon={<Award className="h-6 w-6" />}
          title="Belum Ada Data Penilaian"
          description="Tambahkan siswa ke project aktif untuk mulai melakukan penilaian rubrik 1–5."
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Student List */}
          <Card className="p-3 lg:col-span-4 max-h-[38vh] lg:max-h-[75vh] overflow-y-auto space-y-2">
            {filtered.length === 0 ? (
              <p className="py-8 text-center text-xs text-[var(--text-muted)]">
                Tidak ada siswa pada filter ini.
              </p>
            ) : (
              filtered.slice(0, 120).map((row) => {
                const isSelected = active?.key === row.key;
                return (
                  <button
                    key={row.key}
                    type="button"
                    onClick={() => setSelectedKey(row.key)}
                    className={cn(
                      'w-full rounded-xl border p-3 text-left transition-all cursor-pointer',
                      isSelected
                        ? 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/50 shadow-sm'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)]'
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Avatar name={row.siswa_nama} src={row.siswa_photo} size="sm" />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-[var(--text-primary)]">
                            {row.siswa_nama}
                          </p>
                          <p className="truncate text-[11px] text-[var(--text-muted)]">
                            {row.kelas_nama} • {row.mapel_nama}
                          </p>
                        </div>
                      </div>
                      {row.nilai_akhir !== null ? (
                        <div className="text-right shrink-0">
                          <span className="font-mono-num text-sm font-extrabold text-emerald-700 dark:text-emerald-400">
                            {formatDecimal(row.nilai_akhir, 1)}
                          </span>
                          <p className="text-[10px] font-bold text-[var(--text-muted)]">
                            {row.grade ?? '-'}
                          </p>
                        </div>
                      ) : (
                        <Badge tone="slate">Baru</Badge>
                      )}
                    </div>
                    <div className="mt-1.5 flex items-center justify-between gap-2">
                      <span className="truncate text-xs text-[var(--text-secondary)]">
                        {row.project_nama}
                      </span>
                      <Badge
                        tone={
                          row.status === 'PUBLISHED'
                            ? 'emerald'
                            : row.status === 'DRAFT'
                              ? 'amber'
                              : 'slate'
                        }
                      >
                        {row.status === 'PUBLISHED'
                          ? 'Terbit'
                          : row.status === 'DRAFT'
                            ? 'Draft'
                            : 'Antrean'}
                      </Badge>
                    </div>
                  </button>
                );
              })
            )}
          </Card>

          {/* Rubric Grading Workspace */}
          <div className="lg:col-span-8 space-y-4">
            {active ? (
              <>
                {/* Tactile Emerald Clay Score Summary Header */}
                <div className="clay-hero-emerald p-5 sm:p-6 text-white">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <Avatar name={active.siswa_nama} src={active.siswa_photo} size="md" />
                      <div>
                        <h2 className="text-lg font-extrabold">{active.siswa_nama}</h2>
                        <p className="text-xs text-emerald-100">
                          {active.project_nama} • {active.kelas_nama}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-[11px] uppercase tracking-wider text-emerald-100">
                          Nilai Akhir
                        </p>
                        <p className="font-mono-num text-3xl font-black leading-none">
                          {formatDecimal(liveSummary.nilaiAkhir, 1)}
                        </p>
                        <p className="mt-1 text-xs font-semibold text-emerald-100">
                          Skala {formatDecimal(liveSummary.skalaLima, 2)}/5 •{' '}
                          {liveSummary.klasifikasi}
                        </p>
                      </div>
                      <div className="flex h-15 w-15 items-center justify-center rounded-2xl bg-white/15 backdrop-blur text-2xl font-black shadow-[inset_0_2px_3px_rgba(255,255,255,0.28)]">
                        {liveSummary.grade}
                      </div>
                    </div>
                  </div>
                </div>

                {notice && (
                  <div
                    className={cn(
                      'rounded-xl px-4 py-3 text-xs font-semibold',
                      notice.type === 'ok'
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-200'
                        : 'bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-950/60 dark:text-rose-200'
                    )}
                  >
                    {notice.text}
                  </div>
                )}

                {hasRubric && activeProject ? (
                  <div className="space-y-4">
                    {activeProject.indikators.map((ind, indIdx) => {
                      const indScore = liveSummary.perIndikator.find(
                        (p) => p.indikatorId === ind.id
                      );
                      return (
                        <Card key={ind.id} className="p-4 sm:p-5 space-y-4">
                          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
                            <div>
                              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                                Indikator {indIdx + 1} • Bobot {ind.bobot}%
                              </span>
                              <h3 className="text-sm font-bold text-[var(--text-primary)]">
                                {ind.nama}
                              </h3>
                            </div>
                            <Badge tone="teal">
                              Skor: {formatDecimal(indScore?.score100 ?? 0, 1)}
                            </Badge>
                          </div>

                          <div className="space-y-3.5">
                            {ind.subs.map((sub) => {
                              const selectedSkor = scoresBySub[sub.id] ?? 0;
                              return (
                                <div
                                  key={sub.id}
                                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3.5 space-y-2.5"
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <p className="text-sm font-semibold text-[var(--text-primary)]">
                                      {sub.nama}
                                    </p>
                                    <span className="text-xs font-semibold text-[var(--text-muted)]">
                                      Bobot {sub.bobot}%
                                    </span>
                                  </div>
                                  <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
                                    {RUBRIC_SCALE_ITEMS.map((scale) => {
                                      const picked = selectedSkor === scale.skor;
                                      return (
                                        <button
                                          key={scale.skor}
                                          type="button"
                                          onClick={() => handleSetSubScore(sub.id, scale.skor)}
                                          title={scale.deskripsi}
                                          className={cn(
                                            'flex min-w-0 flex-col items-center justify-center rounded-2xl border py-2.5 sm:py-3 px-1 transition-all duration-150 cursor-pointer',
                                            picked
                                              ? 'clay-btn-primary border-emerald-500 scale-[1.03]'
                                              : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[0_4px_10px_-6px_rgba(6,78,59,0.14),inset_0_1px_2px_rgba(255,255,255,0.85)] hover:border-emerald-400 hover:-translate-y-0.5'
                                          )}
                                        >
                                          <span className="font-mono-num text-base font-extrabold">
                                            {scale.skor}
                                          </span>
                                          <span className="mt-0.5 hidden text-[10px] font-medium sm:block truncate max-w-full px-1">
                                            {scale.label.split(' ')[0]}
                                          </span>
                                        </button>
                                      );
                                    })}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </Card>
                      );
                    })}
                  </div>
                ) : (
                  <Card className="p-5 space-y-3">
                    <h3 className="text-sm font-bold text-[var(--text-primary)]">
                      Input Nilai Langsung (Skala 0–100)
                    </h3>
                    <p className="text-xs text-[var(--text-muted)]">
                      Project ini belum memiliki rincian sub-indikator rubrik. Anda dapat memasukkan nilai akhir secara langsung atau memilih preset skala 1–5.
                    </p>
                    <div className="grid grid-cols-5 gap-2">
                      {RUBRIC_SCALE_ITEMS.map((item) => (
                        <button
                          key={item.skor}
                          type="button"
                          onClick={() => setDirectScore(String(item.skor * 20))}
                          className={cn(
                            'rounded-xl border py-2.5 text-center transition-all cursor-pointer',
                            Number(directScore) === item.skor * 20
                              ? 'border-emerald-600 bg-emerald-600 text-white'
                              : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-emerald-400'
                          )}
                        >
                          <div className="font-mono-num text-sm font-extrabold">
                            {item.skor * 20}
                          </div>
                          <div className="text-[10px] opacity-80">Skala {item.skor}</div>
                        </button>
                      ))}
                    </div>
                    <div className="max-w-xs">
                      <Input
                        type="number"
                        min={0}
                        max={100}
                        step="0.5"
                        value={directScore}
                        onChange={(e) => setDirectScore(e.target.value)}
                      />
                    </div>
                  </Card>
                )}

                <div className="flex flex-wrap items-center justify-end gap-3">
                  <Button
                    variant="outline"
                    disabled={saving}
                    onClick={() => handleSave(false)}
                  >
                    <Save className="h-4 w-4" />
                    Simpan Draft
                  </Button>
                  <Button
                    variant="primary"
                    disabled={saving}
                    onClick={() => handleSave(true)}
                  >
                    <Send className="h-4 w-4" />
                    {saving ? 'Menyimpan...' : 'Publikasikan Nilai'}
                  </Button>
                </div>
              </>
            ) : (
              <Card className="p-10 text-center">
                <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-600" />
                <p className="mt-2 text-sm text-[var(--text-muted)]">
                  Pilih siswa dari daftar untuk memulai penilaian rubrik.
                </p>
              </Card>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
