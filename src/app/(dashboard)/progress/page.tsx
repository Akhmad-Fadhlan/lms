import { requireUserContext } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import {
  ProgressAnalyticsView,
  type ProgressGroupItem,
  type ProgressSiswaItem,
} from '@/components/features/progress/ProgressAnalyticsView';

export const dynamic = 'force-dynamic';

export default async function StaffProgressPage() {
  const ctx = await requireUserContext(['SUPER_ADMIN', 'ADMIN_CAMPUS', 'GURU']);
  const supabase = await createClient();

  let projectQuery = supabase
    .from('projects')
    .select('id, nama, campus_id, kelas_id, guru_id, campuses(nama), kelas(nama), mata_pelajaran(nama)')
    .limit(200);

  if (ctx.role === 'ADMIN_CAMPUS') {
    projectQuery = projectQuery.eq('campus_id', ctx.campusId);
  } else if (ctx.role === 'GURU' && ctx.guruId) {
    projectQuery = projectQuery.eq('guru_id', ctx.guruId);
  }

  const [projRes, psRes, nilaiRes] = await Promise.all([
    projectQuery,
    supabase
      .from('project_siswa')
      .select(
        'project_id, siswa_id, status, siswa(id, nis, photo_url, users(nama, campuses(nama)))'
      )
      .limit(1500),
    supabase
      .from('nilai_project')
      .select('project_id, siswa_id, nilai_akhir, status')
      .eq('status', 'PUBLISHED')
      .limit(1500),
  ]);

  const projects = projRes.data ?? [];
  const allowedProjectIds = new Set(projects.map((p) => p.id));

  const nilaiMap = new Map<string, number>();
  for (const n of nilaiRes.data ?? []) {
    if (!allowedProjectIds.has(n.project_id)) continue;
    nilaiMap.set(`${n.project_id}:${n.siswa_id}`, Number(n.nilai_akhir ?? 0));
  }

  const siswaAgg = new Map<
    string,
    {
      nama: string;
      nis: string | null;
      photo_url: string | null;
      campus_nama: string;
      total: number;
      done: number;
      scores: number[];
    }
  >();

  const projectAgg = new Map<
    string,
    { nama: string; subtitle: string; total: number; done: number; scores: number[] }
  >();
  const kelasAgg = new Map<
    string,
    { nama: string; subtitle: string; total: number; done: number; scores: number[] }
  >();
  const campusAgg = new Map<
    string,
    { nama: string; subtitle: string; total: number; done: number; scores: number[] }
  >();

  const projectMetaMap = new Map(
    projects.map((p) => {
      const campus = Array.isArray(p.campuses) ? p.campuses[0] : p.campuses;
      const kelas = Array.isArray(p.kelas) ? p.kelas[0] : p.kelas;
      const mapel = Array.isArray(p.mata_pelajaran) ? p.mata_pelajaran[0] : p.mata_pelajaran;
      return [
        p.id,
        {
          nama: p.nama,
          campusId: p.campus_id,
          campusNama: campus?.nama ?? 'SMP IDN',
          kelasId: p.kelas_id,
          kelasNama: kelas?.nama ?? '-',
          mapelNama: mapel?.nama ?? '-',
        },
      ];
    })
  );

  for (const ps of psRes.data ?? []) {
    const pMeta = projectMetaMap.get(ps.project_id);
    if (!pMeta) continue;

    const siswa = Array.isArray(ps.siswa) ? ps.siswa[0] : ps.siswa;
    const user = siswa ? (Array.isArray(siswa.users) ? siswa.users[0] : siswa.users) : null;
    const uCampus = user
      ? Array.isArray(user.campuses)
        ? user.campuses[0]
        : user.campuses
      : null;

    const score = nilaiMap.get(`${ps.project_id}:${ps.siswa_id}`);
    const isDone = score !== undefined || ps.status === 'SELESAI';

    const curS = siswaAgg.get(ps.siswa_id) ?? {
      nama: user?.nama ?? 'Siswa',
      nis: siswa?.nis ?? null,
      photo_url: siswa?.photo_url ?? null,
      campus_nama: uCampus?.nama ?? pMeta.campusNama,
      total: 0,
      done: 0,
      scores: [] as number[],
    };
    curS.total += 1;
    if (isDone) curS.done += 1;
    if (score !== undefined) curS.scores.push(score);
    siswaAgg.set(ps.siswa_id, curS);

    const curP = projectAgg.get(ps.project_id) ?? {
      nama: pMeta.nama,
      subtitle: `${pMeta.mapelNama} • ${pMeta.kelasNama}`,
      total: 0,
      done: 0,
      scores: [] as number[],
    };
    curP.total += 1;
    if (isDone) curP.done += 1;
    if (score !== undefined) curP.scores.push(score);
    projectAgg.set(ps.project_id, curP);

    const curK = kelasAgg.get(pMeta.kelasId) ?? {
      nama: pMeta.kelasNama,
      subtitle: pMeta.campusNama,
      total: 0,
      done: 0,
      scores: [] as number[],
    };
    curK.total += 1;
    if (isDone) curK.done += 1;
    if (score !== undefined) curK.scores.push(score);
    kelasAgg.set(pMeta.kelasId, curK);

    const curC = campusAgg.get(pMeta.campusId) ?? {
      nama: pMeta.campusNama,
      subtitle: 'Kampus SMP IDN',
      total: 0,
      done: 0,
      scores: [] as number[],
    };
    curC.total += 1;
    if (isDone) curC.done += 1;
    if (score !== undefined) curC.scores.push(score);
    campusAgg.set(pMeta.campusId, curC);
  }

  const siswaItems: ProgressSiswaItem[] = Array.from(siswaAgg.entries())
    .map(([id, v]) => ({
      siswa_id: id,
      nama: v.nama,
      nis: v.nis,
      photo_url: v.photo_url,
      campus_nama: v.campus_nama,
      total_projects: v.total,
      completed_projects: v.done,
      avg_score:
        v.scores.length > 0
          ? v.scores.reduce((a, b) => a + b, 0) / v.scores.length
          : 0,
      progress_pct: v.total > 0 ? Math.round((v.done / v.total) * 100) : 0,
    }))
    .sort((a, b) => b.progress_pct - a.progress_pct);

  const toGroups = (
    map: Map<string, { nama: string; subtitle: string; total: number; done: number; scores: number[] }>
  ): ProgressGroupItem[] =>
    Array.from(map.entries())
      .map(([id, v]) => ({
        id,
        nama: v.nama,
        subtitle: v.subtitle,
        total_items: v.total,
        avg_progress: v.total > 0 ? Math.round((v.done / v.total) * 100) : 0,
        avg_score:
          v.scores.length > 0
            ? v.scores.reduce((a, b) => a + b, 0) / v.scores.length
            : 0,
      }))
      .sort((a, b) => b.avg_progress - a.avg_progress);

  return (
    <ProgressAnalyticsView
      mode="STAFF"
      siswaItems={siswaItems}
      projectGroups={toGroups(projectAgg)}
      kelasGroups={toGroups(kelasAgg)}
      campusGroups={toGroups(campusAgg)}
    />
  );
}
