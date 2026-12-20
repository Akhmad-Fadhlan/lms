'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import {
  CheckCircle2,
  ExternalLink,
  FileUp,
  Link2,
  MessageSquare,
  Plus,
  Send,
  Trash2,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { compressImageToWebP } from '@/lib/media-compress';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  Select,
  Textarea,
} from '@/components/ui/primitives';
import { cn, formatDateId, formatRelativeTime, resolveMediaUrl } from '@/lib/utils';

export interface SiswaProjectOption {
  readonly id: string;
  readonly nama: string;
  readonly mapel: string;
  readonly deadline: string;
  readonly guruUserId: string | null;
}

export interface SiswaSubmissionHistoryRow {
  readonly id: string;
  readonly project_id: string;
  readonly project_nama: string;
  readonly versi: number;
  readonly status: string;
  readonly catatan_siswa: string | null;
  readonly submitted_at: string | null;
  readonly files: ReadonlyArray<{
    readonly id: string;
    readonly original_name: string;
    readonly file_url: string;
    readonly file_type: string;
  }>;
  readonly feedbacks: ReadonlyArray<{
    readonly id: string;
    readonly catatan: string;
    readonly status: string;
    readonly created_at: string | null;
  }>;
}

interface SiswaSubmissionsManagerProps {
  readonly siswaId: string;
  readonly siswaNama: string;
  readonly projects: readonly SiswaProjectOption[];
  readonly submissions: readonly SiswaSubmissionHistoryRow[];
}

export function SiswaSubmissionsManager({
  siswaId,
  siswaNama,
  projects,
  submissions: initialSubmissions,
}: SiswaSubmissionsManagerProps) {
  const router = useRouter();
  const [history, setHistory] = React.useState(initialSubmissions);
  const [projectId, setProjectId] = React.useState(projects[0]?.id ?? '');
  const [catatan, setCatatan] = React.useState('');
  const [externalLinks, setExternalLinks] = React.useState<readonly string[]>(['']);
  const [selectedFiles, setSelectedFiles] = React.useState<readonly File[]>([]);
  const [submitting, setSubmitting] = React.useState(false);
  const [notice, setNotice] = React.useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  function handleAddLink() {
    setExternalLinks((prev) => [...prev, '']);
  }

  function handleLinkChange(index: number, value: string) {
    setExternalLinks((prev) => prev.map((item, idx) => (idx === index ? value : item)));
  }

  function handleRemoveLink(index: number) {
    setExternalLinks((prev) => prev.filter((_, idx) => idx !== index));
  }

  function handleFilePick(e: React.ChangeEvent<HTMLInputElement>) {
    const picked = Array.from(e.target.files ?? []);
    if (picked.length === 0) return;
    setSelectedFiles((prev) => [...prev, ...picked].slice(0, 5));
    e.target.value = '';
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setNotice(null);

    if (!projectId) {
      setNotice({ type: 'err', text: 'Pilih project terlebih dahulu.' });
      return;
    }

    const validLinks = externalLinks
      .map((l) => l.trim())
      .filter((l) => /^https?:\/\//i.test(l));

    if (selectedFiles.length === 0 && validLinks.length === 0) {
      setNotice({
        type: 'err',
        text: 'Unggah minimal satu berkas atau sertakan tautan karya (YouTube/GitHub/Drive).',
      });
      return;
    }

    setSubmitting(true);
    try {
      const supabase = createClient();

      const existingVersions = history
        .filter((h) => h.project_id === projectId)
        .map((h) => h.versi);
      const nextVersion = existingVersions.length > 0 ? Math.max(...existingVersions) + 1 : 1;

      const { data: insertedSub, error: subErr } = await supabase
        .from('submissions')
        .insert({
          project_id: projectId,
          siswa_id: siswaId,
          versi: nextVersion,
          catatan_siswa: catatan.trim() || null,
          status: 'SUBMIT',
          submitted_at: new Date().toISOString(),
        })
        .select('id, submitted_at')
        .single();

      if (subErr || !insertedSub) throw subErr ?? new Error('Gagal membuat submission.');

      const uploadedRecords: Array<{
        submission_id: string;
        file_type: string;
        file_url: string;
        original_name: string;
        file_size: number | null;
        mime_type: string | null;
      }> = [];

      for (const rawFile of selectedFiles) {
        const processed = await compressImageToWebP(rawFile, {
          maxWidth: 1600,
          maxHeight: 1600,
          quality: 0.82,
        });

        const safeName = processed.name.replace(/[^a-zA-Z0-9._-]/g, '_');
        const storagePath = `${siswaId}/${insertedSub.id}/${Date.now()}_${safeName}`;
        const { error: uploadErr } = await supabase.storage
          .from('submissions')
          .upload(storagePath, processed, {
            contentType: processed.type || 'application/octet-stream',
            upsert: false,
          });

        if (uploadErr) throw uploadErr;

        const { data: pubData } = supabase.storage
          .from('submissions')
          .getPublicUrl(storagePath);

        const fileType = processed.type.startsWith('image/')
          ? 'IMAGE'
          : processed.type === 'application/pdf'
            ? 'PDF'
            : 'FILE';

        uploadedRecords.push({
          submission_id: insertedSub.id,
          file_type: fileType,
          file_url: pubData.publicUrl,
          original_name: processed.name,
          file_size: processed.size,
          mime_type: processed.type || null,
        });
      }

      for (const link of validLinks) {
        uploadedRecords.push({
          submission_id: insertedSub.id,
          file_type: /youtu\.?be/i.test(link) ? 'VIDEO' : 'LINK',
          file_url: link,
          original_name: link.replace(/^https?:\/\//i, '').slice(0, 60),
          file_size: null,
          mime_type: 'text/uri-list',
        });
      }

      if (uploadedRecords.length > 0) {
        const { error: filesErr } = await supabase
          .from('submission_files')
          .insert(uploadedRecords);
        if (filesErr) throw filesErr;
      }

      const chosenProject = projects.find((p) => p.id === projectId);
      if (chosenProject?.guruUserId) {
        await supabase.from('notifications').insert({
          user_id: chosenProject.guruUserId,
          title: `Submission Baru v${nextVersion}: ${chosenProject.nama}`,
          message: `${siswaNama} mengumpulkan karya untuk project ${chosenProject.nama}.`,
          type: 'INFO',
          action_url: '/guru/submissions',
        });
      }

      const newHistoryEntry: SiswaSubmissionHistoryRow = {
        id: insertedSub.id,
        project_id: projectId,
        project_nama: chosenProject?.nama ?? 'Project',
        versi: nextVersion,
        status: 'SUBMIT',
        catatan_siswa: catatan.trim() || null,
        submitted_at: insertedSub.submitted_at,
        files: uploadedRecords.map((r, i) => ({
          id: `${insertedSub.id}-${i}`,
          original_name: r.original_name,
          file_url: r.file_url,
          file_type: r.file_type,
        })),
        feedbacks: [],
      };

      setHistory((prev) => [newHistoryEntry, ...prev]);
      setCatatan('');
      setSelectedFiles([]);
      setExternalLinks(['']);
      setNotice({
        type: 'ok',
        text: `Submission versi ${nextVersion} berhasil dikirim! Foto otomatis dioptimasi ke WebP.`,
      });
      router.refresh();
    } catch (err) {
      setNotice({
        type: 'err',
        text: err instanceof Error ? err.message : 'Gagal mengirim submission.',
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)]">
          Submission Karya
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Kumpulkan hasil project atau unggah revisi terbaru lengkap dengan tautan demo dan dokumentasi.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Submit Form */}
        <Card className="p-5 lg:col-span-5 h-fit">
          <h2 className="text-base font-bold text-[var(--text-primary)]">
            Kirim Submission / Revisi
          </h2>
          <p className="mt-0.5 text-xs text-[var(--text-muted)]">
            Gambar akan otomatis dikompresi ke format WebP agar unggahan cepat dan hemat penyimpanan.
          </p>

          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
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

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[var(--text-secondary)]">
                Pilih Project
              </label>
              <Select value={projectId} onChange={(e) => setProjectId(e.target.value)}>
                {projects.length === 0 && <option value="">Belum ada project aktif</option>}
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nama} ({p.mapel})
                  </option>
                ))}
              </Select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[var(--text-secondary)]">
                Unggah Berkas (Foto / PDF / ZIP, maks. 5 file)
              </label>
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-emerald-300/80 bg-emerald-50/40 px-4 py-5 text-center hover:bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/20">
                <FileUp className="h-6 w-6 text-emerald-600" />
                <span className="mt-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                  Klik untuk pilih file dari perangkat
                </span>
                <span className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                  PNG, JPG, WebP, PDF, ZIP
                </span>
                <input
                  type="file"
                  multiple
                  accept="image/*,.pdf,.zip"
                  onChange={handleFilePick}
                  className="hidden"
                />
              </label>
              {selectedFiles.length > 0 && (
                <ul className="space-y-1.5 pt-1">
                  {selectedFiles.map((f, idx) => (
                    <li
                      key={`${f.name}-${idx}`}
                      className="flex items-center justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs"
                    >
                      <span className="truncate font-medium text-[var(--text-primary)]">
                        {f.name}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedFiles((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="text-rose-500 hover:text-rose-700 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-[var(--text-secondary)]">
                  Tautan Demo / Repositori (YouTube, GitHub, Drive)
                </label>
                <button
                  type="button"
                  onClick={handleAddLink}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 hover:text-emerald-700 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" /> Tambah Tautan
                </button>
              </div>
              {externalLinks.map((link, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <Link2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
                    <Input
                      value={link}
                      onChange={(e) => handleLinkChange(idx, e.target.value)}
                      placeholder="https://youtube.com/... atau https://github.com/..."
                      className="pl-9"
                    />
                  </div>
                  {externalLinks.length > 1 && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleRemoveLink(idx)}
                      aria-label="Hapus tautan"
                    >
                      <Trash2 className="h-4 w-4 text-rose-500" />
                    </Button>
                  )}
                </div>
              ))}
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[var(--text-secondary)]">
                Catatan untuk Guru Pembimbing
              </label>
              <Textarea
                rows={3}
                value={catatan}
                onChange={(e) => setCatatan(e.target.value)}
                placeholder="Ceritakan fitur yang sudah selesai atau perbaikan yang dilakukan pada versi ini..."
              />
            </div>

            <Button type="submit" disabled={submitting || projects.length === 0} className="w-full">
              <Send className="h-4 w-4" />
              {submitting ? 'Mengunggah Karya...' : 'Kirim Submission'}
            </Button>
          </form>
        </Card>

        {/* Submission History */}
        <div className="lg:col-span-7 space-y-3.5">
          <h2 className="text-base font-bold text-[var(--text-primary)]">
            Riwayat Submission ({history.length})
          </h2>

          {history.length === 0 ? (
            <EmptyState
              icon={<CheckCircle2 className="h-6 w-6" />}
              title="Belum Ada Riwayat Submission"
              description="Karya project yang Anda kumpulkan beserta umpan balik guru akan tampil di sini."
            />
          ) : (
            history.map((sub) => (
              <Card key={sub.id} className="p-4 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-[var(--text-primary)]">
                      {sub.project_nama}
                    </h3>
                    <p className="text-xs text-[var(--text-muted)]">
                      Versi {sub.versi} • Dikumpulkan {formatDateId(sub.submitted_at)}
                    </p>
                  </div>
                  <Badge
                    tone={
                      sub.status === 'DINILAI'
                        ? 'emerald'
                        : sub.status === 'DIREVISI'
                          ? 'amber'
                          : 'teal'
                    }
                  >
                    {sub.status === 'DINILAI'
                      ? 'Disetujui / Dinilai'
                      : sub.status === 'DIREVISI'
                        ? 'Perlu Revisi'
                        : 'Menunggu Review'}
                  </Badge>
                </div>

                {sub.catatan_siswa && (
                  <p className="text-xs text-[var(--text-secondary)]">{sub.catatan_siswa}</p>
                )}

                {sub.files.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {sub.files.map((f) => {
                      const href = resolveMediaUrl(f.file_url);
                      return (
                        <a
                          key={f.id}
                          href={href ?? '#'}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2.5 py-1 text-xs font-medium text-emerald-700 hover:border-emerald-400 dark:text-emerald-300"
                        >
                          <span className="max-w-[180px] truncate">{f.original_name}</span>
                          <ExternalLink className="h-3 w-3 shrink-0" />
                        </a>
                      );
                    })}
                  </div>
                )}

                {sub.feedbacks.length > 0 && (
                  <div className="space-y-2 border-t border-[var(--border-subtle)] pt-3">
                    <p className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-700 dark:text-teal-400">
                      <MessageSquare className="h-3.5 w-3.5" /> Umpan Balik Guru
                    </p>
                    {sub.feedbacks.map((fb) => (
                      <div
                        key={fb.id}
                        className="rounded-xl bg-emerald-50/70 p-2.5 text-xs dark:bg-emerald-950/40"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <Badge tone={fb.status === 'APPROVED' ? 'emerald' : 'amber'}>
                            {fb.status === 'APPROVED' ? 'Disetujui' : 'Revisi'}
                          </Badge>
                          <span className="text-[11px] text-[var(--text-muted)]">
                            {formatRelativeTime(fb.created_at)}
                          </span>
                        </div>
                        <p className="mt-1.5 text-[var(--text-primary)]">{fb.catatan}</p>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
