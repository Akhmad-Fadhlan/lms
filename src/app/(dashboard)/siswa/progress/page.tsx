import { requireUserContext } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { calculateStudentGamification } from '@/services/gamification.service';
import {
  ProgressAnalyticsView,
  type ProgressGroupItem,
  type ProgressSiswaItem,
} from '@/components/features/progress/ProgressAnalyticsView';

export const dynamic = 'force-dynamic';

export default async function SiswaProgressPage() {
  const ctx = await requireUserContext(['SISWA']);
  const supabase = await createClient();

  if (!ctx.siswaId) {
    return (
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center text-sm text-[var(--text-muted)]">
        Profil siswa belum terhubung.
      </div>
    );
  }

  const [psRes, nilaiRes, subRes, microbitRes] = await Promise.all([
    supabase
      .from('project_siswa')
      .select('project_id, status, projects(id, nama, mata_pelajaran(nama), kelas(nama))')
      .eq('siswa_id', ctx.siswaId),
    supabase
      .from('nilai_project')
      .select('project_id, nilai_akhir, status')
      .eq('siswa_id', ctx.siswaId)
      .eq('status', 'PUBLISHED'),
    supabase
      .from('submissions')
      .select('id', { count: 'exact', head: true })
      .eq('siswa_id', ctx.siswaId),
    supabase
      .from('microbit_progress')
      .select('id, materi_id, completed_at')
      .ilike('siswa_nama', `%${ctx.nama.split(' ')[0]}%`)
      .order('completed_at', { ascending: false })
      .limit(20),
  ]);

  const nilaiMap = new Map(
    (nilaiRes.data ?? []).map((n) => [n.project_id, Number(n.nilai_akhir ?? 0)])
  );

  const projectGroups: ProgressGroupItem[] = [];
  let completedCount = 0;

  for (const ps of psRes.data ?? []) {
    const p = Array.isArray(ps.projects) ? ps.projects[0] : ps.projects;
    if (!p) continue;
    const mapel = Array.isArray(p.mata_pelajaran) ? p.mata_pelajaran[0] : p.mata_pelajaran;
    const kelas = Array.isArray(p.kelas) ? p.kelas[0] : p.kelas;
    const score = nilaiMap.get(p.id) ?? 0;
    const done = score > 0 || ps.status === 'SELESAI';
    if (done) completedCount += 1;

    projectGroups.push({
      id: p.id,
      nama: p.nama,
      subtitle: `${mapel?.nama ?? '-'} • ${kelas?.nama ?? '-'}`,
      total_items: 1,
      avg_progress: done ? 100 : 35,
      avg_score: score,
    });
  }

  const scores = Array.from(nilaiMap.values());
  const avgScore =
    scores.length > 0 ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;

  const gamification = calculateStudentGamification({
    completedProjects: completedCount,
    totalSubmissions: subRes.count ?? 0,
    averageGrade: avgScore,
  });

  const siswaItems: ProgressSiswaItem[] = [
    {
      siswa_id: ctx.siswaId,
      nama: ctx.nama,
      nis: null,
      photo_url: ctx.avatarUrl,
      campus_nama: ctx.campusName,
      total_projects: projectGroups.length,
      completed_projects: completedCount,
      avg_score: avgScore,
      progress_pct:
        projectGroups.length > 0
          ? Math.round((completedCount / projectGroups.length) * 100)
          : 0,
    },
  ];

  return (
    <ProgressAnalyticsView
      mode="SISWA"
      siswaItems={siswaItems}
      projectGroups={projectGroups}
      kelasGroups={[]}
      campusGroups={[]}
      gamification={gamification}
      microbitRows={microbitRes.data ?? []}
    />
  );
}
