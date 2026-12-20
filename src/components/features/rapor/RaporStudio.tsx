'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import {
  Award,
  BookOpen,
  FileText,
  PenLine,
  Printer,
  Save,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { classifyScaleFive } from '@/services/grading.service';
import { raporCatatanSchema } from '@/validators/schemas';
import {
  Avatar,
  Badge,
  Button,
  Card,
  EmptyState,
  Select,
  Textarea,
} from '@/components/ui/primitives';
import { cn, formatDateId, formatDecimal, resolveMediaUrl } from '@/lib/utils';

export interface RaporSemesterOption {
  readonly id: string;
  readonly label: string;
}

export interface RaporSiswaOption {
  readonly id: string;
  readonly nama: string;
  readonly nis: string | null;
  readonly gender: string | null;
  readonly photo_url: string | null;
  readonly campus_nama: string;
  readonly kelas_nama: string;
}

export interface RaporNilaiEntry {
  readonly siswa_id: string;
  readonly semester_id: string;
  readonly mapel_nama: string;
  readonly materi_judul: string;
  readonly indikator_kode: string;
  readonly indikator_deskripsi: string;
  readonly nilai: number;
}

export interface RaporCatatanEntry {
  readonly id: string;
  readonly siswa_id: string;
  readonly semester_id: string;
  readonly catatan: string;
}

export interface RaporProjectEntry {
  readonly siswa_id: string;
  readonly project_nama: string;
  readonly mapel_nama: string;
  readonly jenis_project: string;
  readonly teknologi: string | null;
  readonly kompetensi_siswa: string | null;
  readonly flyer_url: string | null;
  readonly nilai_akhir: number | null;
  readonly grade: string | null;
}

interface RaporStudioProps {
  readonly canEdit: boolean;
  readonly defaultMode?: 'DIGITAL' | 'PROJECT';
  readonly currentGuruId: string | null;
  readonly semesters: readonly RaporSemesterOption[];
  readonly siswaList: readonly RaporSiswaOption[];
  readonly raporNilai: readonly RaporNilaiEntry[];
  readonly raporCatatan: readonly RaporCatatanEntry[];
  readonly raporProjects: readonly RaporProjectEntry[];
  readonly supabasePublicUrl: string;
}

export function RaporStudio({
  canEdit,
  defaultMode = 'DIGITAL',
  currentGuruId,
  semesters,
  siswaList,
  raporNilai,
  raporCatatan: initialCatatan,
  raporProjects,
  supabasePublicUrl,
}: RaporStudioProps) {
  const router = useRouter();
  const [mode, setMode] = React.useState<'DIGITAL' | 'PROJECT'>(defaultMode);
  const [semesterId, setSemesterId] = React.useState(semesters[0]?.id ?? '');
  const [siswaId, setSiswaId] = React.useState(siswaList[0]?.id ?? '');
  const [catatanList, setCatatanList] = React.useState(initialCatatan);
  const [catatanText, setCatatanText] = React.useState('');
  const [saving, setSaving] = React.useState(false);
  const [notice, setNotice] = React.useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const selectedSiswa = React.useMemo(
    () => siswaList.find((s) => s.id === siswaId) ?? siswaList[0] ?? null,
    [siswaList, siswaId]
  );

  const selectedSemester = React.useMemo(
    () => semesters.find((s) => s.id === semesterId) ?? semesters[0] ?? null,
    [semesters, semesterId]
  );

  const currentCatatanRow = React.useMemo(
    () =>
      catatanList.find(
        (c) => c.siswa_id === selectedSiswa?.id && c.semester_id === semesterId
      ) ?? null,
    [catatanList, selectedSiswa, semesterId]
  );

  React.useEffect(() => {
    setCatatanText(currentCatatanRow?.catatan ?? '');
    setNotice(null);
  }, [currentCatatanRow, selectedSiswa?.id, semesterId]);

  const studentNilai = React.useMemo(
    () =>
      raporNilai.filter(
        (n) =>
          n.siswa_id === selectedSiswa?.id &&
          (!semesterId || n.semester_id === semesterId)
      ),
    [raporNilai, selectedSiswa, semesterId]
  );

  const groupedByMapel = React.useMemo(() => {
    const map = new Map<string, RaporNilaiEntry[]>();
    for (const item of studentNilai) {
      const list = map.get(item.mapel_nama) ?? [];
      list.push(item);
      map.set(item.mapel_nama, list);
    }
    return Array.from(map.entries()).map(([mapel, items]) => {
      const avg =
        items.length > 0
          ? items.reduce((s, i) => s + i.nilai, 0) / items.length
          : 0;
      return {
        mapel,
        items,
        avg,
        klasifikasi: classifyScaleFive(avg),
      };
    });
  }, [studentNilai]);

  const studentProjects = React.useMemo(
    () => raporProjects.filter((p) => p.siswa_id === selectedSiswa?.id),
    [raporProjects, selectedSiswa]
  );

  const overallScaleAvg = React.useMemo(() => {
    if (studentNilai.length === 0) return 0;
    return studentNilai.reduce((s, i) => s + i.nilai, 0) / studentNilai.length;
  }, [studentNilai]);

  const isAkhwat =
    selectedSiswa?.gender === 'P' ||
    selectedSiswa?.campus_nama.toLowerCase().includes('akhwat');

  const coverUrl = supabasePublicUrl
    ? `${supabasePublicUrl}/storage/v1/object/public/rapor-assets/${isAkhwat ? 'cover-bg2.webp' : 'cover-bg1.webp'}`
    : null;

  async function handleSaveCatatan() {
    if (!selectedSiswa || !semesterId) return;
    setNotice(null);

    if (!currentGuruId) {
      setNotice({
        type: 'err',
        text: 'Catatan wali hanya dapat disimpan oleh akun yang terhubung dengan profil Guru.',
      });
      return;
    }

    const parsed = raporCatatanSchema.safeParse({
      siswa_id: selectedSiswa.id,
      semester_id: semesterId,
      catatan: catatanText.trim(),
    });
    if (!parsed.success) {
      setNotice({
        type: 'err',
        text: parsed.error.issues[0]?.message ?? 'Catatan minimal 5 karakter.',
      });
      return;
    }

    setSaving(true);
    try {
      const supabase = createClient();
      if (currentCatatanRow) {
        const { error } = await supabase
          .from('rapor_catatan')
          .update({ catatan: parsed.data.catatan, guru_id: currentGuruId })
          .eq('id', currentCatatanRow.id);
        if (error) throw error;

        setCatatanList((prev) =>
          prev.map((c) =>
            c.id === currentCatatanRow.id ? { ...c, catatan: parsed.data.catatan } : c
          )
        );
      } else {
        const { data: inserted, error } = await supabase
          .from('rapor_catatan')
          .insert({
            siswa_id: selectedSiswa.id,
            semester_id: semesterId,
            guru_id: currentGuruId,
            catatan: parsed.data.catatan,
          })
          .select('id')
          .single();
        if (error) throw error;

        setCatatanList((prev) => [
          ...prev,
          {
            id: inserted.id,
            siswa_id: selectedSiswa.id,
            semester_id: semesterId,
            catatan: parsed.data.catatan,
          },
        ]);
      }

      setNotice({ type: 'ok', text: 'Catatan wali kelas berhasil disimpan.' });
      router.refresh();
    } catch (err) {
      setNotice({
        type: 'err',
        text: err instanceof Error ? err.message : 'Gagal menyimpan catatan wali.',
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Control Toolbar (hidden when printing) */}
      <div className="no-print space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)]">
              Rapor Digital &amp; Proyek
            </h1>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Pratinjau dokumen rapor A4, catatan wali kelas, dan cetak langsung ke PDF.
            </p>
          </div>
          <Button onClick={() => window.print()}>
            <Printer className="h-4 w-4" />
            Cetak / Simpan PDF (A4)
          </Button>
        </div>

        <Card className="p-4 grid grid-cols-1 gap-3 md:grid-cols-4">
          <div className="space-y-1">
            <label className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Jenis Rapor
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => setMode('DIGITAL')}
                className={cn(
                  'h-10 rounded-xl border text-xs font-bold transition-all cursor-pointer',
                  mode === 'DIGITAL'
                    ? 'border-emerald-600 bg-emerald-600 text-white'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                )}
              >
                Rapor Digital
              </button>
              <button
                type="button"
                onClick={() => setMode('PROJECT')}
                className={cn(
                  'h-10 rounded-xl border text-xs font-bold transition-all cursor-pointer',
                  mode === 'PROJECT'
                    ? 'border-emerald-600 bg-emerald-600 text-white'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                )}
              >
                Rapor Project
              </button>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Semester
            </label>
            <Select value={semesterId} onChange={(e) => setSemesterId(e.target.value)}>
              {semesters.map((sem) => (
                <option key={sem.id} value={sem.id}>
                  {sem.label}
                </option>
              ))}
            </Select>
          </div>

          <div className="space-y-1 md:col-span-2">
            <label className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Pilih Siswa ({siswaList.length})
            </label>
            <Select
              value={siswaId}
              onChange={(e) => setSiswaId(e.target.value)}
              disabled={siswaList.length <= 1}
            >
              {siswaList.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nama} — {s.kelas_nama} ({s.campus_nama})
                </option>
              ))}
            </Select>
          </div>
        </Card>

        {/* Catatan Wali Editor for Staff */}
        {canEdit && selectedSiswa && mode === 'DIGITAL' && (
          <Card className="p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <PenLine className="h-4 w-4 text-emerald-600" />
                <h2 className="text-sm font-bold text-[var(--text-primary)]">
                  Catatan Wali Kelas untuk {selectedSiswa.nama}
                </h2>
              </div>
              <Button size="sm" disabled={saving} onClick={handleSaveCatatan}>
                <Save className="h-3.5 w-3.5" />
                {saving ? 'Menyimpan...' : 'Simpan Catatan'}
              </Button>
            </div>
            {notice && (
              <p
                className={cn(
                  'rounded-lg px-3 py-2 text-xs font-semibold',
                  notice.type === 'ok'
                    ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200'
                    : 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-200'
                )}
              >
                {notice.text}
              </p>
            )}
            <Textarea
              rows={2}
              value={catatanText}
              onChange={(e) => setCatatanText(e.target.value)}
              placeholder="Tuliskan apresiasi, perkembangan akhlak & kompetensi IT, serta rekomendasi semester berikutnya..."
            />
          </Card>
        )}
      </div>

      {/* Live A4 Printable Document */}
      {!selectedSiswa ? (
        <EmptyState
          icon={<FileText className="h-6 w-6" />}
          title="Belum Ada Siswa Dipilih"
          description="Pilih siswa pada bilah filter untuk menampilkan dokumen rapor."
        />
      ) : (
        <div className="mx-auto max-w-[210mm] space-y-6">
          {/* A4 Cover Header Banner */}
          <div className="print-a4-sheet overflow-hidden rounded-2xl border border-emerald-200/80 bg-white text-slate-900 shadow-lg dark:border-emerald-900">
            <div className="relative overflow-hidden bg-gradient-to-br from-emerald-800 via-emerald-700 to-teal-700 px-5 py-6 sm:px-8 sm:py-9 text-white">
              {coverUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={coverUrl}
                  alt="Sampul Rapor"
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20 mix-blend-overlay"
                />
              )}
              <div className="relative flex flex-col gap-4 sm:gap-6 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1.5 min-w-0">
                  <span className="inline-flex items-center rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold tracking-wider uppercase">
                    {selectedSiswa.campus_nama} • {isAkhwat ? 'Unit Akhwat' : 'Unit Ikhwan'}
                  </span>
                  <h2 className="text-lg sm:text-2xl font-black tracking-tight">
                    {mode === 'DIGITAL'
                      ? 'LAPORAN CAPAIAN KOMPETENSI IT'
                      : 'PORTOFOLIO & RAPOR PROJECT PBL'}
                  </h2>
                  <p className="text-xs text-emerald-100">
                    SMP IDN Boarding School • {selectedSemester?.label ?? 'Tahun Ajaran Aktif'}
                  </p>
                </div>

                <div className="flex items-center gap-3 rounded-2xl bg-white/10 p-3 backdrop-blur-sm border border-white/20 min-w-0">
                  <Avatar
                    name={selectedSiswa.nama}
                    src={selectedSiswa.photo_url}
                    size="md"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-extrabold truncate">{selectedSiswa.nama}</p>
                    <p className="text-xs text-emerald-100 truncate">
                      NIS: {selectedSiswa.nis ?? '-'}
                    </p>
                    <p className="text-xs text-emerald-100 truncate">
                      Kelas: {selectedSiswa.kelas_nama}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Body */}
            <div className="p-4 sm:p-8 space-y-5 sm:space-y-6">
              {mode === 'DIGITAL' ? (
                <>
                  {/* Overall Summary Strip */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
                    <div>
                      <p className="text-[11px] font-bold uppercase text-emerald-800">
                        Rata-Rata Skala 1–5
                      </p>
                      <p className="font-mono-num text-2xl font-black text-emerald-900">
                        {overallScaleAvg > 0 ? formatDecimal(overallScaleAvg, 2) : '-'}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] font-bold uppercase text-emerald-800">
                        Klasifikasi
                      </p>
                      <p className="text-base font-extrabold text-emerald-900">
                        {overallScaleAvg > 0 ? classifyScaleFive(overallScaleAvg) : '-'}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] font-bold uppercase text-emerald-800">
                        Indikator Dinilai
                      </p>
                      <p className="font-mono-num text-2xl font-black text-emerald-900">
                        {studentNilai.length}
                      </p>
                    </div>
                  </div>

                  {/* Subject Tables */}
                  {groupedByMapel.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
                      Belum ada nilai indikator rapor untuk semester ini.
                    </div>
                  ) : (
                    groupedByMapel.map((group) => (
                      <div key={group.mapel} className="space-y-2">
                        <div className="flex items-center justify-between border-b-2 border-emerald-600 pb-1.5">
                          <h3 className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-wide text-emerald-900">
                            <BookOpen className="h-4 w-4 text-emerald-600" />
                            {group.mapel}
                          </h3>
                          <span className="rounded-full bg-emerald-100 px-3 py-0.5 text-xs font-bold text-emerald-800">
                            Rata-rata {formatDecimal(group.avg, 2)}/5 • {group.klasifikasi}
                          </span>
                        </div>

                        <div className="overflow-x-auto">
                          <table className="w-full border-collapse text-left text-xs">
                            <thead>
                              <tr className="bg-slate-100 text-slate-700">
                                <th className="border border-slate-200 px-3 py-2 font-bold w-20">
                                  Kode
                                </th>
                                <th className="border border-slate-200 px-3 py-2 font-bold">
                                  Materi & Indikator Kompetensi
                                </th>
                                <th className="border border-slate-200 px-3 py-2 font-bold text-center w-24">
                                  Skor (1–5)
                                </th>
                                <th className="border border-slate-200 px-3 py-2 font-bold text-center w-36">
                                  Predikat
                                </th>
                              </tr>
                            </thead>
                            <tbody>
                              {group.items.map((item, idx) => (
                                <tr key={`${item.indikator_kode}-${idx}`}>
                                  <td className="border border-slate-200 px-3 py-2 font-mono-num font-bold text-emerald-800">
                                    {item.indikator_kode}
                                  </td>
                                  <td className="border border-slate-200 px-3 py-2">
                                    <p className="font-bold text-slate-900">
                                      {item.materi_judul}
                                    </p>
                                    <p className="text-slate-600">
                                      {item.indikator_deskripsi}
                                    </p>
                                  </td>
                                  <td className="border border-slate-200 px-3 py-2 text-center font-mono-num text-sm font-black text-emerald-700">
                                    {item.nilai}
                                  </td>
                                  <td className="border border-slate-200 px-3 py-2 text-center font-semibold text-slate-700">
                                    {classifyScaleFive(item.nilai)}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    ))
                  )}

                  {/* Catatan Wali */}
                  <div className="rounded-xl border border-emerald-200 bg-slate-50 p-4">
                    <h4 className="text-xs font-extrabold uppercase tracking-wider text-emerald-800">
                      Catatan Wali Kelas & Pembimbing IT
                    </h4>
                    <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
                      {catatanText ||
                        'Ananda menunjukkan semangat belajar yang baik dalam mengikuti pembelajaran berbasis proyek.'}
                    </p>
                  </div>
                </>
              ) : (
                /* Rapor Project Mode */
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b-2 border-emerald-600 pb-2">
                    <h3 className="flex items-center gap-2 text-sm font-extrabold uppercase text-emerald-900">
                      <Award className="h-4 w-4 text-emerald-600" />
                      Katalog Karya Project ({studentProjects.length})
                    </h3>
                    <Badge tone="emerald">Project-Based Learning</Badge>
                  </div>

                  {studentProjects.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
                      Belum ada karya project yang tercatat untuk siswa ini.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      {studentProjects.map((proj, idx) => {
                        const flyer = resolveMediaUrl(proj.flyer_url);
                        return (
                          <div
                            key={`${proj.project_nama}-${idx}`}
                            className="overflow-hidden rounded-xl border border-slate-200 bg-white"
                          >
                            {flyer && (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={flyer}
                                alt={proj.project_nama}
                                className="h-40 w-full object-cover"
                              />
                            )}
                            <div className="p-4 space-y-2">
                              <div className="flex items-center justify-between gap-2">
                                <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
                                  {proj.mapel_nama} • {proj.jenis_project}
                                </span>
                                {proj.nilai_akhir !== null && (
                                  <span className="font-mono-num text-xs font-black text-emerald-800">
                                    {formatDecimal(proj.nilai_akhir, 1)} ({proj.grade ?? '-'})
                                  </span>
                                )}
                              </div>
                              <h4 className="text-sm font-extrabold text-slate-900">
                                {proj.project_nama}
                              </h4>
                              {proj.teknologi && (
                                <p className="text-[11px] font-semibold text-teal-700">
                                  Teknologi: {proj.teknologi}
                                </p>
                              )}
                              {proj.kompetensi_siswa && (
                                <p className="text-xs text-slate-600 line-clamp-3">
                                  {proj.kompetensi_siswa}
                                </p>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* Footer Signature Block */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8 border-t border-slate-200 pt-6 text-center text-xs text-slate-700">
                <div>
                  <p>Mengetahui,</p>
                  <p className="font-bold">Kepala Sekolah {selectedSiswa.campus_nama}</p>
                  <div className="h-16" />
                  <p className="border-t border-slate-400 pt-1 font-bold">
                    Kepala Unit SMP IDN
                  </p>
                </div>
                <div>
                  <p>Dicetak pada {formatDateId(new Date())}</p>
                  <p className="font-bold">Wali Kelas / Pembimbing IT</p>
                  <div className="h-16" />
                  <p className="border-t border-slate-400 pt-1 font-bold">
                    Wali Kelas {selectedSiswa.kelas_nama}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
