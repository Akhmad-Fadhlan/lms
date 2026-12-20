import { Award, Cpu, Trophy } from 'lucide-react';
import { requireUserContext } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { calculateStudentGamification } from '@/services/gamification.service';
import { Badge, Card } from '@/components/ui/primitives';
import {
  SiswaProjectsClient,
  type SiswaProjectItem,
} from '@/components/features/projects/SiswaProjectsClient';

export const dynamic = 'force-dynamic';

export default async function SiswaProjectsPage() {
  const user = await requireUserContext(['SISWA', 'SUPER_ADMIN']);
  const supabase = await createClient();

  const [projectsRes, subsRes, nilaiRes, microbitRes] = await Promise.all([
    supabase
      .from('projects')
      .select('id, nama, jenis_project, status, tanggal_selesai, mata_pelajaran(nama)')
      .eq('campus_id', user.campusId)
      .in('status', ['AKTIF', 'SELESAI'])
      .order('tanggal_selesai', { ascending: false })
      .limit(120),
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

  const projectItems: SiswaProjectItem[] = projects.map((p) => {
    const mapel = Array.isArray(p.mata_pelajaran) ? p.mata_pelajaran[0] : p.mata_pelajaran;
    const mySub = subs.find((s) => s.project_id === p.id);
    const progressState: SiswaProjectItem['progressState'] =
      mySub?.status === 'DINILAI'
        ? 'DINILAI'
        : mySub?.status === 'DIREVISI'
          ? 'REVISI'
          : mySub
            ? 'SUBMIT'
            : 'BELUM';
    const pct =
      progressState === 'DINILAI'
        ? 100
        : progressState === 'SUBMIT'
          ? 70
          : progressState === 'REVISI'
            ? 50
            : 15;

    return {
      id: p.id,
      nama: p.nama,
      jenis_project: p.jenis_project,
      mapelNama: mapel?.nama ?? 'Mapel PBL',
      tanggal_selesai: p.tanggal_selesai,
      progressState,
      pct,
    };
  });

  return (
    <div className="space-y-6">
      {/* Tactile Clay Gamification Hero Banner */}
      <div className="clay-hero-emerald p-6 sm:p-7 text-white">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-bold shadow-[inset_0_1px_2px_rgba(255,255,255,0.25)]">
              <Trophy className="h-3.5 w-3.5 text-amber-300" />
              Level {gamification.level} · {gamification.levelName}
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight">
              Halo, {user.nama}
            </h1>
            <p className="text-sm text-emerald-100/85">
              {user.campusName} · Pelajari materi proyek dan kumpulkan karya terbaikmu.
            </p>
          </div>

          <div className="w-full lg:w-80 rounded-2xl bg-white/12 border border-white/15 backdrop-blur-md p-4 space-y-2.5 shadow-[inset_0_1px_2px_rgba(255,255,255,0.25)]">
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
        <Card
          variant="clay"
          className="p-4 flex items-center justify-between gap-3 bg-emerald-50/60 dark:bg-emerald-950/30 border-emerald-200/80"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl clay-icon-emerald">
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

      {/* Filterable Scannable Projects List */}
      <SiswaProjectsClient projects={projectItems} />
    </div>
  );
}
