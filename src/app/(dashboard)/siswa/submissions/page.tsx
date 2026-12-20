import { requireUserContext } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import {
  SiswaSubmissionsManager,
  type SiswaProjectOption,
  type SiswaSubmissionHistoryRow,
} from '@/components/features/submissions/SiswaSubmissionsManager';

export const dynamic = 'force-dynamic';

export default async function SiswaSubmissionsPage() {
  const ctx = await requireUserContext(['SISWA']);
  const supabase = await createClient();

  if (!ctx.siswaId) {
    return (
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center text-sm text-[var(--text-muted)]">
        Profil siswa belum terhubung pada akun ini.
      </div>
    );
  }

  const [psRes, subsRes] = await Promise.all([
    supabase
      .from('project_siswa')
      .select(
        'project_id, projects(id, nama, tanggal_selesai, status, mata_pelajaran(nama), guru(user_id))'
      )
      .eq('siswa_id', ctx.siswaId),
    supabase
      .from('submissions')
      .select(
        'id, project_id, versi, status, catatan_siswa, submitted_at, projects(nama), submission_files(id, original_name, file_url, file_type, deleted_at), feedback(id, catatan, status, created_at)'
      )
      .eq('siswa_id', ctx.siswaId)
      .order('submitted_at', { ascending: false }),
  ]);

  const projectOptions: SiswaProjectOption[] = [];
  for (const row of psRes.data ?? []) {
    const p = Array.isArray(row.projects) ? row.projects[0] : row.projects;
    if (!p) continue;
    const mapel = Array.isArray(p.mata_pelajaran) ? p.mata_pelajaran[0] : p.mata_pelajaran;
    const guru = Array.isArray(p.guru) ? p.guru[0] : p.guru;
    projectOptions.push({
      id: p.id,
      nama: p.nama,
      mapel: mapel?.nama ?? '-',
      deadline: p.tanggal_selesai,
      guruUserId: guru?.user_id ?? null,
    });
  }

  const history: SiswaSubmissionHistoryRow[] = (subsRes.data ?? []).map((s) => {
    const p = Array.isArray(s.projects) ? s.projects[0] : s.projects;
    const files = (Array.isArray(s.submission_files) ? s.submission_files : [])
      .filter((f) => !f.deleted_at)
      .map((f) => ({
        id: f.id,
        original_name: f.original_name,
        file_url: f.file_url,
        file_type: f.file_type,
      }));
    const feedbacks = (Array.isArray(s.feedback) ? s.feedback : []).map((fb) => ({
      id: fb.id,
      catatan: fb.catatan,
      status: fb.status,
      created_at: fb.created_at,
    }));

    return {
      id: s.id,
      project_id: s.project_id,
      project_nama: p?.nama ?? 'Project',
      versi: s.versi,
      status: s.status,
      catatan_siswa: s.catatan_siswa,
      submitted_at: s.submitted_at,
      files,
      feedbacks,
    };
  });

  return (
    <SiswaSubmissionsManager
      siswaId={ctx.siswaId}
      siswaNama={ctx.nama}
      projects={projectOptions}
      submissions={history}
    />
  );
}
