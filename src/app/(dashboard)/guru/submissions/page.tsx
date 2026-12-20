import { requireUserContext } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import {
  GuruSubmissionsStudio,
  type GuruSubmissionRow,
} from '@/components/features/submissions/GuruSubmissionsStudio';

export const dynamic = 'force-dynamic';

export default async function GuruSubmissionsPage() {
  const ctx = await requireUserContext(['SUPER_ADMIN', 'ADMIN_CAMPUS', 'GURU']);
  const supabase = await createClient();

  let projectQuery = supabase
    .from('projects')
    .select('id, nama, campus_id, guru_id, mata_pelajaran(nama), kelas(nama)');

  if (ctx.role === 'ADMIN_CAMPUS') {
    projectQuery = projectQuery.eq('campus_id', ctx.campusId);
  } else if (ctx.role === 'GURU' && ctx.guruId) {
    projectQuery = projectQuery.eq('guru_id', ctx.guruId);
  }

  const { data: projectsData } = await projectQuery;
  const projectMap = new Map(
    (projectsData ?? []).map((p) => {
      const mapel = Array.isArray(p.mata_pelajaran) ? p.mata_pelajaran[0] : p.mata_pelajaran;
      const kelas = Array.isArray(p.kelas) ? p.kelas[0] : p.kelas;
      return [
        p.id,
        {
          nama: p.nama,
          mapel: mapel?.nama ?? '-',
          kelas: kelas?.nama ?? '-',
        },
      ];
    })
  );

  const projectIds = Array.from(projectMap.keys());
  let rows: GuruSubmissionRow[] = [];

  if (projectIds.length > 0) {
    const { data: subs } = await supabase
      .from('submissions')
      .select(
        'id, project_id, siswa_id, versi, catatan_siswa, status, submitted_at, siswa(id, nis, photo_url, user_id, users(id, nama)), submission_files(id, file_type, file_url, original_name, file_size, mime_type, deleted_at), feedback(id, catatan, status, created_at, guru(users(nama)))'
      )
      .in('project_id', projectIds)
      .order('submitted_at', { ascending: false })
      .limit(150);

    rows = (subs ?? []).map((s) => {
      const proj = projectMap.get(s.project_id);
      const siswaObj = Array.isArray(s.siswa) ? s.siswa[0] : s.siswa;
      const siswaUser = siswaObj
        ? Array.isArray(siswaObj.users)
          ? siswaObj.users[0]
          : siswaObj.users
        : null;

      const files = (Array.isArray(s.submission_files) ? s.submission_files : [])
        .filter((f) => !f.deleted_at)
        .map((f) => ({
          id: f.id,
          file_type: f.file_type,
          file_url: f.file_url,
          original_name: f.original_name,
          file_size: f.file_size,
          mime_type: f.mime_type,
        }));

      const feedbacks = (Array.isArray(s.feedback) ? s.feedback : [])
        .map((fb) => {
          const g = Array.isArray(fb.guru) ? fb.guru[0] : fb.guru;
          const gu = g ? (Array.isArray(g.users) ? g.users[0] : g.users) : null;
          return {
            id: fb.id,
            catatan: fb.catatan,
            status: fb.status,
            created_at: fb.created_at,
            guru_nama: gu?.nama ?? 'Guru Pembimbing',
          };
        })
        .sort((a, b) => (b.created_at ?? '').localeCompare(a.created_at ?? ''));

      return {
        id: s.id,
        project_id: s.project_id,
        project_nama: proj?.nama ?? 'Project',
        mapel_nama: proj?.mapel ?? '-',
        kelas_nama: proj?.kelas ?? '-',
        siswa_id: s.siswa_id,
        siswa_user_id: siswaUser?.id ?? siswaObj?.user_id ?? '',
        siswa_nama: siswaUser?.nama ?? 'Siswa',
        siswa_nis: siswaObj?.nis ?? null,
        siswa_photo: siswaObj?.photo_url ?? null,
        versi: s.versi,
        catatan_siswa: s.catatan_siswa,
        status: s.status,
        submitted_at: s.submitted_at,
        files,
        feedbacks,
      };
    });
  }

  return <GuruSubmissionsStudio submissions={rows} currentGuruId={ctx.guruId} />;
}
