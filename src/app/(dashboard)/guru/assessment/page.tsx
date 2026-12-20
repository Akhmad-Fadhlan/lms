import { requireUserContext } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import {
  GuruAssessmentStudio,
  type AssessmentProjectMeta,
  type AssessmentRow,
} from '@/components/features/assessment/GuruAssessmentStudio';

export const dynamic = 'force-dynamic';

export default async function GuruAssessmentPage() {
  const ctx = await requireUserContext(['SUPER_ADMIN', 'ADMIN_CAMPUS', 'GURU']);
  const supabase = await createClient();

  let projQuery = supabase
    .from('projects')
    .select(
      'id, nama, campus_id, guru_id, mata_pelajaran(nama), kelas(nama), project_indikator(id, nama, bobot, urutan, project_sub_indikator(id, nama, bobot, urutan))'
    )
    .order('created_at', { ascending: false })
    .limit(80);

  if (ctx.role === 'ADMIN_CAMPUS') {
    projQuery = projQuery.eq('campus_id', ctx.campusId);
  } else if (ctx.role === 'GURU' && ctx.guruId) {
    projQuery = projQuery.eq('guru_id', ctx.guruId);
  }

  const { data: projectsRaw } = await projQuery;

  const projects: AssessmentProjectMeta[] = (projectsRaw ?? []).map((p) => {
    const mapel = Array.isArray(p.mata_pelajaran) ? p.mata_pelajaran[0] : p.mata_pelajaran;
    const kelas = Array.isArray(p.kelas) ? p.kelas[0] : p.kelas;
    const rawInds = Array.isArray(p.project_indikator) ? p.project_indikator : [];

    const indikators = [...rawInds]
      .sort((a, b) => a.urutan - b.urutan)
      .map((ind) => {
        const rawSubs = Array.isArray(ind.project_sub_indikator)
          ? ind.project_sub_indikator
          : [];
        return {
          id: ind.id,
          nama: ind.nama,
          bobot: Number(ind.bobot),
          subs: [...rawSubs]
            .sort((a, b) => a.urutan - b.urutan)
            .map((sub) => ({
              id: sub.id,
              nama: sub.nama,
              bobot: Number(sub.bobot),
            })),
        };
      });

    return {
      id: p.id,
      nama: p.nama,
      mapel: mapel?.nama ?? '-',
      kelas: kelas?.nama ?? '-',
      indikators,
    };
  });

  const projectIds = projects.map((p) => p.id);
  const projectMap = new Map(projects.map((p) => [p.id, p]));
  const rows: AssessmentRow[] = [];

  if (projectIds.length > 0) {
    const [psRes, nilaiRes, subsRes] = await Promise.all([
      supabase
        .from('project_siswa')
        .select('project_id, siswa_id, siswa(id, nis, photo_url, user_id, users(id, nama))')
        .in('project_id', projectIds)
        .limit(300),
      supabase
        .from('nilai_project')
        .select('id, project_id, siswa_id, nilai_akhir, grade, status, published_at')
        .in('project_id', projectIds)
        .limit(500),
      supabase
        .from('submissions')
        .select('id, project_id, siswa_id, versi, penilaian(sub_indikator_id, skor)')
        .in('project_id', projectIds)
        .order('versi', { ascending: false })
        .limit(300),
    ]);

    const nilaiMap = new Map(
      (nilaiRes.data ?? []).map((n) => [`${n.project_id}:${n.siswa_id}`, n])
    );

    const subMap = new Map<
      string,
      { id: string; scores: Record<string, number> }
    >();
    for (const s of subsRes.data ?? []) {
      const key = `${s.project_id}:${s.siswa_id}`;
      if (subMap.has(key)) continue;
      const scores: Record<string, number> = {};
      const penList = Array.isArray(s.penilaian) ? s.penilaian : [];
      for (const pen of penList) {
        scores[pen.sub_indikator_id] = Number(pen.skor);
      }
      subMap.set(key, { id: s.id, scores });
    }

    for (const ps of psRes.data ?? []) {
      const proj = projectMap.get(ps.project_id);
      if (!proj) continue;
      const siswa = Array.isArray(ps.siswa) ? ps.siswa[0] : ps.siswa;
      const user = siswa
        ? Array.isArray(siswa.users)
          ? siswa.users[0]
          : siswa.users
        : null;
      const key = `${ps.project_id}:${ps.siswa_id}`;
      const nilai = nilaiMap.get(key);
      const sub = subMap.get(key);

      const status: 'UNGRADED' | 'DRAFT' | 'PUBLISHED' =
        nilai?.status === 'PUBLISHED'
          ? 'PUBLISHED'
          : nilai?.status === 'DRAFT'
            ? 'DRAFT'
            : 'UNGRADED';

      rows.push({
        key,
        project_id: ps.project_id,
        project_nama: proj.nama,
        mapel_nama: proj.mapel,
        kelas_nama: proj.kelas,
        siswa_id: ps.siswa_id,
        siswa_user_id: user?.id ?? siswa?.user_id ?? '',
        siswa_nama: user?.nama ?? 'Siswa',
        siswa_nis: siswa?.nis ?? null,
        siswa_photo: siswa?.photo_url ?? null,
        submission_id: sub?.id ?? null,
        nilai_project_id: nilai?.id ?? null,
        nilai_akhir: nilai?.nilai_akhir !== null && nilai?.nilai_akhir !== undefined ? Number(nilai.nilai_akhir) : null,
        grade: nilai?.grade ?? null,
        status,
        published_at: nilai?.published_at ?? null,
        existingScores: sub?.scores ?? {},
      });
    }
  }

  return (
    <GuruAssessmentStudio
      projects={projects}
      rows={rows}
      currentGuruId={ctx.guruId}
    />
  );
}
