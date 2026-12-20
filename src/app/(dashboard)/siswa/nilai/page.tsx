import { Award, CheckCircle2, Star, TrendingUp } from 'lucide-react';
import { requireUserContext } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { classifyScaleFive } from '@/services/grading.service';
import { Badge, Card, EmptyState, ProgressBar, StatCard } from '@/components/ui/primitives';
import { formatDateId, formatDecimal } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function SiswaNilaiPage() {
  const ctx = await requireUserContext(['SISWA']);
  const supabase = await createClient();

  if (!ctx.siswaId) {
    return (
      <EmptyState
        icon={<Award className="h-6 w-6" />}
        title="Profil Siswa Belum Tersedia"
        description="Akun Anda belum terhubung ke profil siswa."
      />
    );
  }

  const { data: nilaiRows } = await supabase
    .from('nilai_project')
    .select(
      'id, nilai_akhir, grade, status, published_at, projects(id, nama, jenis_project, mata_pelajaran(nama), kelas(nama))'
    )
    .eq('siswa_id', ctx.siswaId)
    .eq('status', 'PUBLISHED')
    .order('published_at', { ascending: false });

  const items = (nilaiRows ?? []).map((row) => {
    const p = Array.isArray(row.projects) ? row.projects[0] : row.projects;
    const mapel = p
      ? Array.isArray(p.mata_pelajaran)
        ? p.mata_pelajaran[0]
        : p.mata_pelajaran
      : null;
    const kelas = p ? (Array.isArray(p.kelas) ? p.kelas[0] : p.kelas) : null;
    const score = Number(row.nilai_akhir ?? 0);
    const scaleFive = Math.round((score / 20) * 100) / 100;

    return {
      id: row.id,
      projectNama: p?.nama ?? 'Project',
      jenis: p?.jenis_project ?? '-',
      mapel: mapel?.nama ?? '-',
      kelas: kelas?.nama ?? '-',
      nilaiAkhir: score,
      grade: row.grade ?? '-',
      scaleFive,
      klasifikasi: classifyScaleFive(scaleFive),
      publishedAt: row.published_at,
    };
  });

  const avg =
    items.length > 0
      ? items.reduce((sum, item) => sum + item.nilaiAkhir, 0) / items.length
      : 0;
  const highest = items.length > 0 ? Math.max(...items.map((i) => i.nilaiAkhir)) : 0;
  const gradeACount = items.filter((i) => i.grade === 'A').length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)]">
          Nilai Project Saya
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Daftar nilai resmi yang telah dipublikasikan oleh guru pembimbing.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Rata-Rata Nilai"
          value={items.length > 0 ? formatDecimal(avg, 1) : '-'}
          sublabel={items.length > 0 ? classifyScaleFive(avg / 20) : 'Belum ada nilai'}
          icon={<TrendingUp className="h-4 w-4" />}
        />
        <StatCard
          label="Nilai Tertinggi"
          value={items.length > 0 ? formatDecimal(highest, 1) : '-'}
          sublabel="Skala 0–100"
          icon={<Star className="h-4 w-4" />}
        />
        <StatCard
          label="Predikat A"
          value={gradeACount}
          sublabel={`Dari ${items.length} project dinilai`}
          icon={<CheckCircle2 className="h-4 w-4" />}
        />
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={<Award className="h-6 w-6" />}
          title="Belum Ada Nilai Dipublikasikan"
          description="Nilai project akan muncul di halaman ini setelah guru menyelesaikan penilaian rubrik."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {items.map((item) => (
            <Card key={item.id} className="p-5 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge tone="teal">{item.mapel}</Badge>
                    <Badge tone="slate">{item.kelas}</Badge>
                  </div>
                  <h2 className="mt-2 text-base font-bold text-[var(--text-primary)]">
                    {item.projectNama}
                  </h2>
                  <p className="text-xs text-[var(--text-muted)]">
                    Diterbitkan {formatDateId(item.publishedAt)}
                  </p>
                </div>
                <div className="flex h-14 w-14 flex-col items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-300 dark:border-emerald-800 shrink-0">
                  <span className="font-mono-num text-xl font-black leading-none">
                    {item.grade}
                  </span>
                  <span className="mt-0.5 font-mono-num text-[11px] font-bold">
                    {formatDecimal(item.nilaiAkhir, 1)}
                  </span>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                    {item.klasifikasi}
                  </span>
                  <span className="font-mono-num text-[var(--text-muted)]">
                    {formatDecimal(item.scaleFive, 2)} / 5.00
                  </span>
                </div>
                <ProgressBar value={item.nilaiAkhir} />
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
