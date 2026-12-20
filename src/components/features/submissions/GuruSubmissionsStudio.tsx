'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  Image as ImageIcon,
  MessageSquare,
  RotateCcw,
  Search,
  Send,
  Sparkles,
  Video,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { feedbackSchema } from '@/validators/schemas';
import {
  Avatar,
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  Textarea,
} from '@/components/ui/primitives';
import {
  cn,
  extractYouTubeId,
  formatDateId,
  formatRelativeTime,
  resolveMediaUrl,
} from '@/lib/utils';

export interface SubmissionFileItem {
  readonly id: string;
  readonly file_type: string;
  readonly file_url: string;
  readonly original_name: string;
  readonly file_size: number | null;
  readonly mime_type: string | null;
}

export interface FeedbackItem {
  readonly id: string;
  readonly catatan: string;
  readonly status: string;
  readonly created_at: string | null;
  readonly guru_nama: string;
}

export interface GuruSubmissionRow {
  readonly id: string;
  readonly project_id: string;
  readonly project_nama: string;
  readonly mapel_nama: string;
  readonly kelas_nama: string;
  readonly siswa_id: string;
  readonly siswa_user_id: string;
  readonly siswa_nama: string;
  readonly siswa_nis: string | null;
  readonly siswa_photo: string | null;
  readonly versi: number;
  readonly catatan_siswa: string | null;
  readonly status: string;
  readonly submitted_at: string | null;
  readonly files: readonly SubmissionFileItem[];
  readonly feedbacks: readonly FeedbackItem[];
}

interface GuruSubmissionsStudioProps {
  readonly submissions: readonly GuruSubmissionRow[];
  readonly currentGuruId: string | null;
}

type StatusFilter = 'ALL' | 'SUBMIT' | 'DIREVISI' | 'DINILAI';

function getStatusBadge(status: string) {
  switch (status) {
    case 'DINILAI':
      return <Badge tone="emerald">Disetujui / Dinilai</Badge>;
    case 'DIREVISI':
      return <Badge tone="amber">Perlu Revisi</Badge>;
    case 'SUBMIT':
      return <Badge tone="teal">Menunggu Review</Badge>;
    default:
      return <Badge tone="slate">{status}</Badge>;
  }
}

export function GuruSubmissionsStudio({
  submissions: initialSubmissions,
  currentGuruId,
}: GuruSubmissionsStudioProps) {
  const router = useRouter();
  const [items, setItems] = React.useState<readonly GuruSubmissionRow[]>(initialSubmissions);
  const [statusFilter, setStatusFilter] = React.useState<StatusFilter>('ALL');
  const [search, setSearch] = React.useState('');
  const [selectedId, setSelectedId] = React.useState<string | null>(
    initialSubmissions[0]?.id ?? null
  );
  const [catatan, setCatatan] = React.useState('');
  const [saving, setSaving] = React.useState(false);
  const [notice, setNotice] = React.useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (statusFilter !== 'ALL' && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.siswa_nama.toLowerCase().includes(q) ||
        item.project_nama.toLowerCase().includes(q) ||
        item.kelas_nama.toLowerCase().includes(q)
      );
    });
  }, [items, statusFilter, search]);

  const active = React.useMemo(
    () => filtered.find((s) => s.id === selectedId) ?? filtered[0] ?? null,
    [filtered, selectedId]
  );

  const counts = React.useMemo(
    () => ({
      ALL: items.length,
      SUBMIT: items.filter((s) => s.status === 'SUBMIT').length,
      DIREVISI: items.filter((s) => s.status === 'DIREVISI').length,
      DINILAI: items.filter((s) => s.status === 'DINILAI').length,
    }),
    [items]
  );

  async function handleReviewAction(decision: 'APPROVED' | 'REVISI') {
    if (!active) return;
    setNotice(null);

    if (!currentGuruId) {
      setNotice({
        type: 'err',
        text: 'Akun Anda belum terhubung ke profil Guru. Hubungi admin untuk melakukan review.',
      });
      return;
    }

    const parsed = feedbackSchema.safeParse({
      submission_id: active.id,
      catatan:
        catatan.trim() ||
        (decision === 'APPROVED'
          ? 'Karya sudah memenuhi kriteria project. Lanjut ke penilaian rubrik.'
          : ''),
      status: decision,
    });

    if (!parsed.success) {
      setNotice({
        type: 'err',
        text: parsed.error.issues[0]?.message ?? 'Catatan evaluasi wajib diisi.',
      });
      return;
    }

    setSaving(true);
    try {
      const supabase = createClient();
      const nextStatus = decision === 'APPROVED' ? 'DINILAI' : 'DIREVISI';

      const { error: fbErr } = await supabase.from('feedback').insert({
        submission_id: active.id,
        guru_id: currentGuruId,
        catatan: parsed.data.catatan,
        status: decision,
      });
      if (fbErr) throw fbErr;

      const { error: subErr } = await supabase
        .from('submissions')
        .update({ status: nextStatus })
        .eq('id', active.id);
      if (subErr) throw subErr;

      await supabase.from('notifications').insert({
        user_id: active.siswa_user_id,
        title:
          decision === 'APPROVED'
            ? `Submission Disetujui: ${active.project_nama}`
            : `Revisi Diperlukan: ${active.project_nama}`,
        message: parsed.data.catatan,
        type: decision === 'APPROVED' ? 'SUCCESS' : 'WARNING',
        action_url: '/siswa/submissions',
      });

      const newFeedback: FeedbackItem = {
        id: crypto.randomUUID(),
        catatan: parsed.data.catatan,
        status: decision,
        created_at: new Date().toISOString(),
        guru_nama: 'Anda',
      };

      setItems((prev) =>
        prev.map((row) =>
          row.id === active.id
            ? {
                ...row,
                status: nextStatus,
                feedbacks: [newFeedback, ...row.feedbacks],
              }
            : row
        )
      );
      setCatatan('');
      setNotice({
        type: 'ok',
        text:
          decision === 'APPROVED'
            ? 'Submission disetujui dan notifikasi dikirim ke siswa.'
            : 'Permintaan revisi telah dikirim ke siswa.',
      });
      router.refresh();
    } catch (err) {
      setNotice({
        type: 'err',
        text: err instanceof Error ? err.message : 'Gagal menyimpan review submission.',
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)]">
            Review Submission Siswa
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Periksa lampiran karya, berikan umpan balik terarah, dan setujui atau minta revisi.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {(['ALL', 'SUBMIT', 'DIREVISI', 'DINILAI'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={cn(
                'rounded-xl px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer border',
                statusFilter === tab
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                  : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:bg-[var(--bg-subtle)]'
              )}
            >
              {tab === 'ALL'
                ? 'Semua'
                : tab === 'SUBMIT'
                  ? 'Menunggu'
                  : tab === 'DIREVISI'
                    ? 'Revisi'
                    : 'Disetujui'}{' '}
              <span className="ml-1 opacity-80">({counts[tab]})</span>
            </button>
          ))}
        </div>
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={<FileText className="h-6 w-6" />}
          title="Belum Ada Submission Masuk"
          description="Submission karya siswa akan tampil otomatis di sini segera setelah siswa mengumpulkan project."
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Left Queue Pane */}
          <Card className="p-3.5 lg:col-span-4 flex flex-col gap-3 max-h-[76vh]">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari siswa, project, kelas..."
                className="pl-9"
              />
            </div>

            <div className="space-y-2 overflow-y-auto pr-1">
              {filtered.length === 0 ? (
                <p className="py-8 text-center text-xs text-[var(--text-muted)]">
                  Tidak ada submission yang cocok dengan filter.
                </p>
              ) : (
                filtered.map((row) => {
                  const isSelected = active?.id === row.id;
                  return (
                    <button
                      key={row.id}
                      type="button"
                      onClick={() => {
                        setSelectedId(row.id);
                        setNotice(null);
                      }}
                      className={cn(
                        'w-full rounded-xl border p-3 text-left transition-all cursor-pointer',
                        isSelected
                          ? 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/50 shadow-sm'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)]'
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Avatar name={row.siswa_nama} src={row.siswa_photo} size="sm" />
                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold text-[var(--text-primary)]">
                              {row.siswa_nama}
                            </p>
                            <p className="truncate text-xs text-[var(--text-muted)]">
                              {row.kelas_nama} • v{row.versi}
                            </p>
                          </div>
                        </div>
                        {getStatusBadge(row.status)}
                      </div>
                      <p className="mt-2 truncate text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                        {row.project_nama}
                      </p>
                      <div className="mt-1.5 flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                        <span>{row.files.length} lampiran</span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {formatRelativeTime(row.submitted_at)}
                        </span>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </Card>

          {/* Right Inspection & Feedback Pane */}
          <div className="lg:col-span-8 space-y-4">
            {active ? (
              <>
                <Card className="p-5 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
                    <div className="flex items-center gap-3">
                      <Avatar name={active.siswa_nama} src={active.siswa_photo} size="md" />
                      <div>
                        <h2 className="text-lg font-extrabold text-[var(--text-primary)]">
                          {active.siswa_nama}
                        </h2>
                        <p className="text-xs text-[var(--text-secondary)]">
                          {active.siswa_nis ? `NIS ${active.siswa_nis} • ` : ''}
                          {active.kelas_nama} • {active.mapel_nama}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge tone="slate">Versi {active.versi}</Badge>
                      {getStatusBadge(active.status)}
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                      Project
                    </p>
                    <p className="mt-0.5 text-base font-bold text-emerald-700 dark:text-emerald-400">
                      {active.project_nama}
                    </p>
                    <p className="mt-1 text-xs text-[var(--text-muted)]">
                      Dikumpulkan {formatDateId(active.submitted_at)}
                    </p>
                  </div>

                  {active.catatan_siswa && (
                    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3.5">
                      <p className="text-xs font-bold text-[var(--text-secondary)]">
                        Catatan Siswa
                      </p>
                      <p className="mt-1 whitespace-pre-wrap text-sm text-[var(--text-primary)]">
                        {active.catatan_siswa}
                      </p>
                    </div>
                  )}

                  {/* Attachments */}
                  <div className="space-y-2.5">
                    <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                      Lampiran Karya ({active.files.length})
                    </p>
                    {active.files.length === 0 ? (
                      <p className="text-xs text-[var(--text-muted)]">
                        Tidak ada file lampiran.
                      </p>
                    ) : (
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {active.files.map((file) => {
                          const ytId = extractYouTubeId(file.file_url);
                          const resolved = resolveMediaUrl(file.file_url);
                          const isImage =
                            file.mime_type?.startsWith('image/') ||
                            /\.(webp|png|jpe?g|gif)$/i.test(file.file_url);

                          return (
                            <div
                              key={file.id}
                              className="overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
                            >
                              {ytId ? (
                                <iframe
                                  title={file.original_name}
                                  src={`https://www.youtube.com/embed/${ytId}`}
                                  className="aspect-video w-full"
                                  allowFullScreen
                                />
                              ) : isImage && resolved ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={resolved}
                                  alt={file.original_name}
                                  className="h-44 w-full object-cover"
                                />
                              ) : null}
                              <div className="flex items-center justify-between gap-2 p-3">
                                <div className="flex items-center gap-2 min-w-0">
                                  {ytId ? (
                                    <Video className="h-4 w-4 text-rose-500 shrink-0" />
                                  ) : isImage ? (
                                    <ImageIcon className="h-4 w-4 text-emerald-600 shrink-0" />
                                  ) : (
                                    <FileText className="h-4 w-4 text-teal-600 shrink-0" />
                                  )}
                                  <span className="truncate text-xs font-semibold text-[var(--text-primary)]">
                                    {file.original_name}
                                  </span>
                                </div>
                                {resolved && (
                                  <a
                                    href={resolved}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/70 dark:text-emerald-300 shrink-0"
                                  >
                                    Buka <ExternalLink className="h-3 w-3" />
                                  </a>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </Card>

                {/* Review Composer */}
                <Card className="p-5 space-y-3.5">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-emerald-600" />
                    <h3 className="text-sm font-bold text-[var(--text-primary)]">
                      Tulis Umpan Balik & Keputusan Review
                    </h3>
                  </div>

                  {notice && (
                    <div
                      className={cn(
                        'rounded-xl px-3.5 py-2.5 text-xs font-semibold',
                        notice.type === 'ok'
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-200'
                          : 'bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-950/60 dark:text-rose-200'
                      )}
                    >
                      {notice.text}
                    </div>
                  )}

                  <Textarea
                    rows={3}
                    value={catatan}
                    onChange={(e) => setCatatan(e.target.value)}
                    placeholder="Berikan catatan evaluasi spesifik, poin yang sudah bagus, atau bagian yang perlu diperbaiki siswa..."
                  />

                  <div className="flex flex-wrap items-center justify-end gap-2.5">
                    <Button
                      variant="outline"
                      disabled={saving}
                      onClick={() => handleReviewAction('REVISI')}
                      className="border-amber-300 text-amber-700 hover:bg-amber-50 dark:border-amber-800 dark:text-amber-300"
                    >
                      <RotateCcw className="h-4 w-4" />
                      Minta Revisi
                    </Button>
                    <Button
                      variant="primary"
                      disabled={saving}
                      onClick={() => handleReviewAction('APPROVED')}
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      Setujui Submission
                    </Button>
                  </div>
                </Card>

                {/* Feedback Timeline */}
                <Card className="p-5 space-y-3">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="h-4 w-4 text-teal-600" />
                    <h3 className="text-sm font-bold text-[var(--text-primary)]">
                      Riwayat Umpan Balik ({active.feedbacks.length})
                    </h3>
                  </div>
                  {active.feedbacks.length === 0 ? (
                    <p className="text-xs text-[var(--text-muted)]">
                      Belum ada riwayat feedback pada submission ini.
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {active.feedbacks.map((fb) => (
                        <div
                          key={fb.id}
                          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-[var(--text-primary)]">
                              {fb.guru_nama}
                            </span>
                            <div className="flex items-center gap-2">
                              <Badge tone={fb.status === 'APPROVED' ? 'emerald' : 'amber'}>
                                {fb.status === 'APPROVED' ? 'Disetujui' : 'Revisi'}
                              </Badge>
                              <span className="text-[11px] text-[var(--text-muted)]">
                                {formatRelativeTime(fb.created_at)}
                              </span>
                            </div>
                          </div>
                          <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
                            {fb.catatan}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </Card>
              </>
            ) : (
              <Card className="p-10 text-center">
                <Send className="mx-auto h-8 w-8 text-[var(--text-muted)]" />
                <p className="mt-2 text-sm text-[var(--text-muted)]">
                  Pilih salah satu submission di sebelah kiri untuk meninjau karya siswa.
                </p>
              </Card>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
