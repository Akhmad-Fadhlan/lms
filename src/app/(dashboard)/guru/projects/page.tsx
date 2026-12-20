import { requireUserContext } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import {
  ProjectsCatalog,
  type ProjectCardItem,
} from '@/components/features/projects/ProjectsCatalog';

export const dynamic = 'force-dynamic';

export default async function GuruProjectsPage() {
  const user = await requireUserContext(['SUPER_ADMIN', 'ADMIN_CAMPUS', 'GURU']);
  const supabase = await createClient();
  const isSuper = user.role === 'SUPER_ADMIN';

  const projQuery = supabase
    .from('projects')
    .select(
      'id, nama, deskripsi, jenis_project, teknologi, status, tanggal_mulai, tanggal_selesai, campus_id, kelas_id, mapel_id, campuses(nama), kelas(nama), mata_pelajaran(nama)'
    )
    .order('created_at', { ascending: false })
    .limit(500);

  if (!isSuper) {
    projQuery.eq('campus_id', user.campusId);
  }

  const [projRes, campusesRes, kelasRes, mapelRes, guruRes] = await Promise.all([
    projQuery,
    isSuper
      ? supabase.from('campuses').select('id, nama').order('nama')
      : supabase.from('campuses').select('id, nama').eq('id', user.campusId),
    isSuper
      ? supabase.from('kelas').select('id, nama, campus_id').order('tingkat').order('nama')
      : supabase
          .from('kelas')
          .select('id, nama, campus_id')
          .eq('campus_id', user.campusId)
          .order('tingkat')
          .order('nama'),
    supabase.from('mata_pelajaran').select('id, nama').order('nama'),
    supabase.from('guru').select('id').limit(1).maybeSingle(),
  ]);

  const items: ProjectCardItem[] = (projRes.data ?? []).map((p) => {
    const c = Array.isArray(p.campuses) ? p.campuses[0] : p.campuses;
    const k = Array.isArray(p.kelas) ? p.kelas[0] : p.kelas;
    const m = Array.isArray(p.mata_pelajaran) ? p.mata_pelajaran[0] : p.mata_pelajaran;
    return {
      id: p.id,
      nama: p.nama,
      deskripsi: p.deskripsi,
      jenis_project: p.jenis_project,
      teknologi: p.teknologi,
      status: p.status,
      tanggal_mulai: p.tanggal_mulai,
      tanggal_selesai: p.tanggal_selesai,
      campusId: p.campus_id,
      campusNama: c?.nama ?? '-',
      kelasId: p.kelas_id,
      kelasNama: k?.nama ?? '-',
      mapelNama: m?.nama ?? '-',
      mapelId: p.mapel_id,
    };
  });

  return (
    <ProjectsCatalog
      initialProjects={items}
      campuses={campusesRes.data ?? []}
      classes={kelasRes.data ?? []}
      subjects={mapelRes.data ?? []}
      activeYearId={user.activeAcademicYear?.id ?? ''}
      activeSemesterId={user.activeSemester?.id ?? null}
      defaultGuruId={user.guruId ?? guruRes.data?.id ?? ''}
      defaultCampusId={user.campusId}
      canCreate={true}
    />
  );
}
