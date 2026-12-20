import Link from 'next/link';
import { Award, Calendar, Cpu, FolderKanban, Sparkles } from 'lucide-react';
import { requireUserContext } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { calculateStudentGamification } from '@/services/gamification.service';
import { formatDateId } from '@/lib/utils';
import { Badge, Card, ProgressBar } from '@/components/ui/primitives';

export default async function SiswaProjectsPage() {
  const user = await requireUserContext(['SISWA', 'SUPER_ADMIN']);
  const supabase = await createClient();

  const [projectsRes, subsRes, nilaiRes, microbitRes] = await Promise.all([
    supabase
      .from('projects')
      .select('id, nama, deskripsi, jenis_project, teknologi, status, tanggal_selesai, mata_pelajaran(nama)')
      .eq('campus_id', user.campusId)
      .in('status', ['AKTIF', 'SELESAI'])
      .order('tanggal_selesai', { ascending: false })
      .limit(40),
    user.siswaId
      ? supabase.from('submissions').select('id, project_id, status').eq('siswa_id', user.siswaId)
      : Promise.resolve({ data: [] }),
    user.siswaId
      ? supabase
          .from('nilai_project')
          .select('nilai_akhir, grade')
          .eq('siswa_id', user.siswaId)
          .eq('status', 'PUBLISHED')
      : Promise.resolve({ data: [] }),
    supabase.from('microbit_progress').select('id, materi_id').eq('siswa_nama', user.nama),
  ]);

  const projects = projectsRes.data ?? [];
  const subs = subsRes.data ?? [];
  const grades = nilaiRes.data ?? [];
  const avgGrade =
    grades.length > 0
      ? grades.reduce((s, g) => s + Number(g.nilai_akhir ?? 0), 0) / grades.length
      : 0;

  const gamification = calculateStudentGamification({
    completedProjects: subs.filter((s) => s.status === 'DINILAI').length,
    totalSubmissions: subs.length,
    averageGrade: avgGrade,
  });

  return (
    <div className="space-y-6">
      {/* Gamification Hero Banner ("Ruang Belajarmu") */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-800 via-emerald-700 to-teal-700 p-6 sm:p-7 text-white shadow-md">
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-emerald-300/20 blur-2xl" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-bold">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              Level {gamification.level} · {gamification.levelName}
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight">
              Halo, {user.nama}
            </h1>
            <p className="text-sm text-emerald-100/85">
              Ruang Belajarmu · {user.campusName} · Selesaikan materi wajib dan kumpulkan proyek terbaikmu.
            </p>
          </div>

          <div className="w-full lg:w-80 rounded-2xl bg-white/12 border border-white/15 backdrop-blur-md p-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs font-bold">
              <span>Progres XP</span>
              <span className="font-mono-num">
                {gamification.xp} / {gamification.nextLevelXp} XP
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-emerald-950/40 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-300 to-emerald-300"
                style={{ width: `${gamification.progressToNextPct}%` }}
              />
            </div>
            <div className="flex items-center gap-1.5 flex-wrap pt-1">
              {gamification.badges.map((b) => (
                <span
                  key={b.code}
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${
                    b.unlocked
                      ? 'bg-amber-400/25 text-amber-100 border border-amber-300/40'
                      : 'bg-white/10 text-emerald-100/60'
                  }`}
                >
                  <Award className="h-3 w-3" />
                  {b.label}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Micro:bit Progress Strip */}
      {(microbitRes.data?.length ?? 0) > 0 && (
        <Card className="p-4 flex items-center justify-between gap-3 bg-emerald-50/60 dark:bg-emerald-950/30 border-emerald-200/80">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white">
              <Cpu className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-bold">Modul Micro:bit</div>
              <div className="text-xs text-[var(--text-muted)]">
                {microbitRes.data?.length} modul telah diselesaikan
              </div>
            </div>
          </div>
          <Badge tone="emerald">Aktif</Badge>
        </Card>
      )}

      {/* Projects Grid */}
      <div className="space-y-3">
        <h2 className="font-display text-lg font-bold">Project Aktif ({projects.length})</h2>
        {projects.length === 0 ? (
          <Card className="p-10 text-center">
            <FolderKanban className="mx-auto h-8 w-8 text-emerald-600 mb-2" />
            <p className="text-sm text-[var(--text-muted)]">
              Belum ada project aktif pada kampus Anda.
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {projects.map((p) => {
              const mapel = Array.isArray(p.mata_pelajaran)
                ? p.mata_pelajaran[0]
                : p.mata_pelajaran;
              const mySub = subs.find((s) => s.project_id === p.id);
              const pct = mySub?.status === 'DINILAI' ? 100 : mySub ? 65 : 20;

              return (
                <Card key={p.id} className="p-5 flex flex-col justify-between gap-4 hover:border-emerald-300 transition-all">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <Badge tone="teal">{p.jenis_project}</Badge>
                      <Badge tone={mySub?.status === 'DINILAI' ? 'emerald' : 'amber'}>
                        {mySub ? mySub.status : p.status}
                      </Badge>
                    </div>
                    <h3 className="font-display text-base font-bold line-clamp-2">{p.nama}</h3>
                    <p className="text-xs text-[var(--text-muted)]">
                      {mapel?.nama ?? 'Mapel PBL'}
                    </p>
                    <ProgressBar value={pct} />
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-[var(--border-subtle)] text-xs">
                    <span className="inline-flex items-center gap-1.5 text-[var(--text-muted)]">
                      <Calendar className="h-3.5 w-3.5 text-emerald-600" />
                      {formatDateId(p.tanggal_selesai)}
                    </span>
                    <Link
                      href={`/siswa/projects/${p.id}`}
                      className="font-bold text-emerald-600 hover:underline"
                    >
                      Buka Project →
                    </Link>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
