'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import {
  Award,
  BookOpenCheck,
  Calendar,
  ExternalLink,
  MapPin,
  Plus,
  Trash2,
  Trophy,
  Upload,
  Users,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { compressImageToWebP } from '@/lib/media-compress';
import {
  portfolioKompetisiSchema,
  portfolioMengajarSchema,
  portfolioSertifikatSchema,
} from '@/validators/schemas';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  Select,
  Textarea,
} from '@/components/ui/primitives';
import { cn, formatDateId, resolveMediaUrl } from '@/lib/utils';

export interface SertifikatRow {
  readonly id: string;
  readonly semester_id: string | null;
  readonly lingkup: string;
  readonly tanggal: string | null;
  readonly tema: string | null;
  readonly gambar_url: string | null;
}

export interface MengajarRow {
  readonly id: string;
  readonly semester_id: string | null;
  readonly lokasi: string | null;
  readonly tanggal: string | null;
  readonly tema: string | null;
  readonly jumlah_peserta: number | null;
  readonly cerita_siswa: string | null;
  readonly testimoni_peserta: string | null;
  readonly foto_1_url: string | null;
  readonly foto_2_url: string | null;
}

export interface KompetisiRow {
  readonly id: string;
  readonly semester_id: string | null;
  readonly nama_lomba: string | null;
  readonly tingkat: string;
  readonly peringkat: string | null;
  readonly tanggal: string | null;
  readonly deskripsi: string | null;
  readonly sertifikat_url: string | null;
}

interface PortfolioManagerProps {
  readonly siswaId: string;
  readonly defaultSemesterId: string | null;
  readonly sertifikat: readonly SertifikatRow[];
  readonly mengajar: readonly MengajarRow[];
  readonly kompetisi: readonly KompetisiRow[];
}

type PortfolioTab = 'SERTIFIKAT' | 'MENGAJAR' | 'KOMPETISI';
const SCOPES = ['INTERNASIONAL', 'NASIONAL', 'PROVINSI', 'KOTA', 'SEKOLAH', 'LAINNYA'] as const;

export function PortfolioManager({
  siswaId,
  defaultSemesterId,
  sertifikat: initCerts,
  mengajar: initTeach,
  kompetisi: initComp,
}: PortfolioManagerProps) {
  const router = useRouter();
  const [tab, setTab] = React.useState<PortfolioTab>('SERTIFIKAT');
  const [certs, setCerts] = React.useState(initCerts);
  const [teaches, setTeaches] = React.useState(initTeach);
  const [comps, setComps] = React.useState(initComp);
  const [showForm, setShowForm] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [notice, setNotice] = React.useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Form states
  const [tema, setTema] = React.useState('');
  const [lingkup, setLingkup] = React.useState<(typeof SCOPES)[number]>('NASIONAL');
  const [tanggal, setTanggal] = React.useState('');
  const [lokasi, setLokasi] = React.useState('');
  const [jumlahPeserta, setJumlahPeserta] = React.useState('30');
  const [cerita, setCerita] = React.useState('');
  const [testimoni, setTestimoni] = React.useState('');
  const [peringkat, setPeringkat] = React.useState('');
  const [imageUrl, setImageUrl] = React.useState('');
  const [uploadFile, setUploadFile] = React.useState<File | null>(null);

  function resetForm() {
    setTema('');
    setTanggal('');
    setLokasi('');
    setJumlahPeserta('30');
    setCerita('');
    setTestimoni('');
    setPeringkat('');
    setImageUrl('');
    setUploadFile(null);
    setNotice(null);
  }

  async function uploadPortfolioImage(file: File, folder: string): Promise<string> {
    const supabase = createClient();
    const webp = await compressImageToWebP(file, {
      maxWidth: 1400,
      maxHeight: 1400,
      quality: 0.82,
    });
    const safe = webp.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const path = `${siswaId}/${folder}/${Date.now()}_${safe}`;
    const { error } = await supabase.storage
      .from('portfolio')
      .upload(path, webp, { contentType: webp.type || 'image/webp' });
    if (error) throw error;
    const { data } = supabase.storage.from('portfolio').getPublicUrl(path);
    return data.publicUrl;
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setNotice(null);
    setSaving(true);

    try {
      const supabase = createClient();
      const uploadedUrl = uploadFile
        ? await uploadPortfolioImage(uploadFile, tab.toLowerCase())
        : imageUrl.trim() || null;

      const newId = crypto.randomUUID();

      if (tab === 'SERTIFIKAT') {
        const parsed = portfolioSertifikatSchema.safeParse({
          semester_id: defaultSemesterId,
          lingkup,
          tanggal: tanggal || null,
          tema,
          gambar_url: uploadedUrl,
        });
        if (!parsed.success) {
          throw new Error(parsed.error.issues[0]?.message ?? 'Data sertifikat tidak valid.');
        }

        const { error } = await supabase.from('siswa_sertifikat').insert({
          id: newId,
          siswa_id: siswaId,
          semester_id: parsed.data.semester_id,
          lingkup: parsed.data.lingkup,
          tanggal: parsed.data.tanggal,
          tema: parsed.data.tema,
          gambar_url: parsed.data.gambar_url,
        });
        if (error) throw error;

        setCerts((prev) => [
          {
            id: newId,
            semester_id: parsed.data.semester_id ?? null,
            lingkup: parsed.data.lingkup,
            tanggal: parsed.data.tanggal ?? null,
            tema: parsed.data.tema,
            gambar_url: parsed.data.gambar_url ?? null,
          },
          ...prev,
        ]);
      } else if (tab === 'MENGAJAR') {
        const parsed = portfolioMengajarSchema.safeParse({
          semester_id: defaultSemesterId,
          lokasi,
          tanggal: tanggal || null,
          tema,
          jumlah_peserta: jumlahPeserta,
          cerita_siswa: cerita || null,
          testimoni_peserta: testimoni || null,
          foto_1_url: uploadedUrl,
          foto_2_url: null,
        });
        if (!parsed.success) {
          throw new Error(parsed.error.issues[0]?.message ?? 'Data IDN Mengajar tidak valid.');
        }

        const { error } = await supabase.from('siswa_mengajar').insert({
          id: newId,
          siswa_id: siswaId,
          semester_id: parsed.data.semester_id,
          lokasi: parsed.data.lokasi,
          tanggal: parsed.data.tanggal,
          tema: parsed.data.tema,
          jumlah_peserta: parsed.data.jumlah_peserta,
          cerita_siswa: parsed.data.cerita_siswa,
          testimoni_peserta: parsed.data.testimoni_peserta,
          foto_1_url: parsed.data.foto_1_url,
        });
        if (error) throw error;

        setTeaches((prev) => [
          {
            id: newId,
            semester_id: parsed.data.semester_id ?? null,
            lokasi: parsed.data.lokasi,
            tanggal: parsed.data.tanggal ?? null,
            tema: parsed.data.tema,
            jumlah_peserta: parsed.data.jumlah_peserta,
            cerita_siswa: parsed.data.cerita_siswa ?? null,
            testimoni_peserta: parsed.data.testimoni_peserta ?? null,
            foto_1_url: parsed.data.foto_1_url ?? null,
            foto_2_url: null,
          },
          ...prev,
        ]);
      } else {
        const parsed = portfolioKompetisiSchema.safeParse({
          semester_id: defaultSemesterId,
          nama_lomba: tema,
          tingkat: lingkup,
          peringkat: peringkat || null,
          tanggal: tanggal || null,
          deskripsi: cerita || null,
          sertifikat_url: uploadedUrl,
        });
        if (!parsed.success) {
          throw new Error(parsed.error.issues[0]?.message ?? 'Data kompetisi tidak valid.');
        }

        const { error } = await supabase.from('siswa_kompetisi').insert({
          id: newId,
          siswa_id: siswaId,
          semester_id: parsed.data.semester_id,
          nama_lomba: parsed.data.nama_lomba,
          tingkat: parsed.data.tingkat,
          peringkat: parsed.data.peringkat,
          tanggal: parsed.data.tanggal,
          deskripsi: parsed.data.deskripsi,
          sertifikat_url: parsed.data.sertifikat_url,
        });
        if (error) throw error;

        setComps((prev) => [
          {
            id: newId,
            semester_id: parsed.data.semester_id ?? null,
            nama_lomba: parsed.data.nama_lomba,
            tingkat: parsed.data.tingkat,
            peringkat: parsed.data.peringkat ?? null,
            tanggal: parsed.data.tanggal ?? null,
            deskripsi: parsed.data.deskripsi ?? null,
            sertifikat_url: parsed.data.sertifikat_url ?? null,
          },
          ...prev,
        ]);
      }

      resetForm();
      setShowForm(false);
      setNotice({ type: 'ok', text: 'Portofolio berhasil ditambahkan!' });
      router.refresh();
    } catch (err) {
      setNotice({
        type: 'err',
        text: err instanceof Error ? err.message : 'Gagal menyimpan portofolio.',
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(kind: PortfolioTab, id: string) {
    const supabase = createClient();
    const table =
      kind === 'SERTIFIKAT'
        ? 'siswa_sertifikat'
        : kind === 'MENGAJAR'
          ? 'siswa_mengajar'
          : 'siswa_kompetisi';

    const { error } = await supabase.from(table).delete().eq('id', id);
    if (error) {
      setNotice({ type: 'err', text: error.message });
      return;
    }

    if (kind === 'SERTIFIKAT') setCerts((prev) => prev.filter((i) => i.id !== id));
    if (kind === 'MENGAJAR') setTeaches((prev) => prev.filter((i) => i.id !== id));
    if (kind === 'KOMPETISI') setComps((prev) => prev.filter((i) => i.id !== id));
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)]">
            Portofolio Siswa
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Dokumentasikan sertifikasi IT, kegiatan IDN Mengajar, dan prestasi kompetisi Anda.
          </p>
        </div>
        <Button
          onClick={() => {
            resetForm();
            setShowForm((v) => !v);
          }}
        >
          <Plus className="h-4 w-4" />
          {showForm ? 'Tutup Form' : 'Tambah Portofolio'}
        </Button>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'SERTIFIKAT', label: 'Sertifikat', count: certs.length, icon: Award },
            { id: 'MENGAJAR', label: 'IDN Mengajar', count: teaches.length, icon: BookOpenCheck },
            { id: 'KOMPETISI', label: 'Kompetisi', count: comps.length, icon: Trophy },
          ] as const
        ).map(({ id, label, count, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              setTab(id);
              setNotice(null);
            }}
            className={cn(
              'inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all cursor-pointer',
              tab === id
                ? 'border-emerald-600 bg-emerald-600 text-white shadow-sm'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
            )}
          >
            <Icon className="h-4 w-4" />
            {label} <span className="opacity-80">({count})</span>
          </button>
        ))}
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

      {/* Creation Form */}
      {showForm && (
        <Card className="p-5">
          <h2 className="text-base font-bold text-[var(--text-primary)]">
            Tambah{' '}
            {tab === 'SERTIFIKAT'
              ? 'Sertifikat Baru'
              : tab === 'MENGAJAR'
                ? 'Kegiatan IDN Mengajar'
                : 'Prestasi Kompetisi'}
          </h2>
          <form onSubmit={handleCreate} className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[var(--text-secondary)]">
                {tab === 'KOMPETISI' ? 'Nama Lomba' : 'Tema / Judul'}
              </label>
              <Input
                required
                value={tema}
                onChange={(e) => setTema(e.target.value)}
                placeholder={
                  tab === 'SERTIFIKAT'
                    ? 'Contoh: Sertifikasi Mikrotik MTCNA'
                    : tab === 'MENGAJAR'
                      ? 'Contoh: Workshop Dasar IoT di SMP Mitra'
                      : 'Contoh: Olimpiade Robotik Nasional'
                }
              />
            </div>

            {tab === 'MENGAJAR' ? (
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[var(--text-secondary)]">
                  Lokasi Kegiatan
                </label>
                <Input
                  required
                  value={lokasi}
                  onChange={(e) => setLokasi(e.target.value)}
                  placeholder="Nama sekolah / instansi lokasi mengajar"
                />
              </div>
            ) : (
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[var(--text-secondary)]">
                  {tab === 'SERTIFIKAT' ? 'Lingkup' : 'Tingkat'}
                </label>
                <Select
                  value={lingkup}
                  onChange={(e) => setLingkup(e.target.value as (typeof SCOPES)[number])}
                >
                  {SCOPES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </Select>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[var(--text-secondary)]">Tanggal</label>
              <Input
                type="date"
                value={tanggal}
                onChange={(e) => setTanggal(e.target.value)}
              />
            </div>

            {tab === 'MENGAJAR' && (
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[var(--text-secondary)]">
                  Jumlah Peserta
                </label>
                <Input
                  type="number"
                  min={0}
                  value={jumlahPeserta}
                  onChange={(e) => setJumlahPeserta(e.target.value)}
                />
              </div>
            )}

            {tab === 'KOMPETISI' && (
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[var(--text-secondary)]">
                  Peringkat / Capaian
                </label>
                <Input
                  value={peringkat}
                  onChange={(e) => setPeringkat(e.target.value)}
                  placeholder="Contoh: Juara 1 / Finalis"
                />
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[var(--text-secondary)]">
                Unggah Foto Bukti (otomatis WebP)
              </label>
              <label className="flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-dashed border-emerald-400 bg-emerald-50/40 px-3 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300">
                <Upload className="h-4 w-4 shrink-0" />
                <span className="truncate">
                  {uploadFile ? uploadFile.name : 'Pilih foto PNG/JPG...'}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setUploadFile(e.target.files?.[0] ?? null)}
                  className="hidden"
                />
              </label>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[var(--text-secondary)]">
                Atau Tautan Foto / Google Drive
              </label>
              <Input
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://drive.google.com/file/d/..."
              />
            </div>

            {tab !== 'SERTIFIKAT' && (
              <div className="space-y-1.5 md:col-span-2">
                <label className="text-xs font-bold text-[var(--text-secondary)]">
                  {tab === 'MENGAJAR' ? 'Cerita Pengalaman Siswa' : 'Deskripsi Kompetisi'}
                </label>
                <Textarea
                  rows={2}
                  value={cerita}
                  onChange={(e) => setCerita(e.target.value)}
                  placeholder="Tuliskan ringkasan pengalaman dan pembelajaran utama..."
                />
              </div>
            )}

            {tab === 'MENGAJAR' && (
              <div className="space-y-1.5 md:col-span-2">
                <label className="text-xs font-bold text-[var(--text-secondary)]">
                  Testimoni Peserta (opsional)
                </label>
                <Textarea
                  rows={2}
                  value={testimoni}
                  onChange={(e) => setTestimoni(e.target.value)}
                  placeholder="Kesan singkat dari peserta kegiatan..."
                />
              </div>
            )}

            <div className="flex justify-end gap-2 md:col-span-2">
              <Button variant="outline" onClick={() => setShowForm(false)}>
                Batal
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? 'Menyimpan...' : 'Simpan Portofolio'}
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Gallery Grid */}
      {tab === 'SERTIFIKAT' &&
        (certs.length === 0 ? (
          <EmptyState
            icon={<Award className="h-6 w-6" />}
            title="Belum Ada Sertifikat"
            description="Tambahkan sertifikat pelatihan, kursus, atau kompetensi IT yang sudah Anda raih."
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {certs.map((c) => {
              const img = resolveMediaUrl(c.gambar_url);
              return (
                <Card key={c.id} className="overflow-hidden flex flex-col">
                  {img ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={img}
                      alt={c.tema ?? 'Sertifikat'}
                      className="h-44 w-full object-cover bg-emerald-50"
                    />
                  ) : (
                    <div className="flex h-36 items-center justify-center bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/60 dark:to-teal-950/60">
                      <Award className="h-10 w-10 text-emerald-500/70" />
                    </div>
                  )}
                  <div className="flex flex-1 flex-col justify-between p-4 gap-3">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <Badge tone="emerald">{c.lingkup}</Badge>
                        <span className="text-[11px] text-[var(--text-muted)]">
                          {formatDateId(c.tanggal)}
                        </span>
                      </div>
                      <h3 className="mt-2 text-sm font-bold text-[var(--text-primary)]">
                        {c.tema ?? 'Sertifikat'}
                      </h3>
                    </div>
                    <div className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-2.5">
                      {img ? (
                        <a
                          href={img}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
                        >
                          Lihat Bukti <ExternalLink className="h-3 w-3" />
                        </a>
                      ) : (
                        <span className="text-xs text-[var(--text-muted)]">Tanpa gambar</span>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDelete('SERTIFIKAT', c.id)}
                        className="text-rose-500 hover:text-rose-700 cursor-pointer"
                        aria-label="Hapus sertifikat"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        ))}

      {tab === 'MENGAJAR' &&
        (teaches.length === 0 ? (
          <EmptyState
            icon={<BookOpenCheck className="h-6 w-6" />}
            title="Belum Ada Catatan IDN Mengajar"
            description="Catat pengalaman mengajar, berbagi ilmu IT, dan jumlah peserta yang Anda bimbing."
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {teaches.map((t) => {
              const img = resolveMediaUrl(t.foto_1_url);
              return (
                <Card key={t.id} className="overflow-hidden flex flex-col">
                  {img && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={img}
                      alt={t.tema ?? 'IDN Mengajar'}
                      className="h-44 w-full object-cover"
                    />
                  )}
                  <div className="p-4 space-y-2.5 flex-1 flex flex-col justify-between">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge tone="teal">
                          <Users className="h-3 w-3" /> {t.jumlah_peserta ?? 0} Peserta
                        </Badge>
                        <span className="inline-flex items-center gap-1 text-xs text-[var(--text-muted)]">
                          <Calendar className="h-3 w-3" /> {formatDateId(t.tanggal)}
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-[var(--text-primary)]">
                        {t.tema ?? 'IDN Mengajar'}
                      </h3>
                      {t.lokasi && (
                        <p className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                          <MapPin className="h-3.5 w-3.5" /> {t.lokasi}
                        </p>
                      )}
                      {t.cerita_siswa && (
                        <p className="text-xs text-[var(--text-secondary)] line-clamp-3">
                          {t.cerita_siswa}
                        </p>
                      )}
                    </div>
                    <div className="flex justify-end border-t border-[var(--border-subtle)] pt-2">
                      <button
                        type="button"
                        onClick={() => handleDelete('MENGAJAR', t.id)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-rose-500 hover:text-rose-700 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Hapus
                      </button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        ))}

      {tab === 'KOMPETISI' &&
        (comps.length === 0 ? (
          <EmptyState
            icon={<Trophy className="h-6 w-6" />}
            title="Belum Ada Data Kompetisi"
            description="Catat keikutsertaan dan juara kompetisi IT, robotik, desain, maupun akademik."
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {comps.map((c) => {
              const img = resolveMediaUrl(c.sertifikat_url);
              return (
                <Card key={c.id} className="p-4 flex flex-col justify-between gap-3">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <Badge tone="amber">{c.peringkat ?? c.tingkat}</Badge>
                      <span className="text-[11px] text-[var(--text-muted)]">
                        {formatDateId(c.tanggal)}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-[var(--text-primary)]">
                      {c.nama_lomba}
                    </h3>
                    <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      Tingkat {c.tingkat}
                    </p>
                    {c.deskripsi && (
                      <p className="text-xs text-[var(--text-secondary)]">{c.deskripsi}</p>
                    )}
                  </div>
                  <div className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-2.5">
                    {img ? (
                      <a
                        href={img}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
                      >
                        Sertifikat <ExternalLink className="h-3 w-3" />
                      </a>
                    ) : (
                      <span className="text-xs text-[var(--text-muted)]">-</span>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDelete('KOMPETISI', c.id)}
                      className="text-rose-500 hover:text-rose-700 cursor-pointer"
                      aria-label="Hapus kompetisi"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </Card>
              );
            })}
          </div>
        ))}
    </div>
  );
}
