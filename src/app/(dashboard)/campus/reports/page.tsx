import { requireUserContext } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import {
  ExecutiveReportsView,
  type CampusReportRow,
} from '@/components/features/reports/ExecutiveReportsView';

export const dynamic = 'force-dynamic';

export default async function CampusReportsPage() {
  const ctx = await requireUserContext(['SUPER_ADMIN', 'ADMIN_CAMPUS']);
  const supabase = await createClient();

  const [usersRes, kelasRes, projRes, nilaiRes] = await Promise.all([
    supabase
      .from('users')
      .select('campus_id, roles(nama)')
      .eq('campus_id', ctx.campusId),
    supabase.from('kelas').select('id').eq('campus_id', ctx.campusId),
    supabase.from('projects').select('id').eq('campus_id', ctx.campusId),
    supabase
      .from('nilai_project')
      .select('nilai_akhir, projects!inner(campus_id)')
      .eq('projects.campus_id', ctx.campusId)
      .eq('status', 'PUBLISHED'),
  ]);

  const cUsers = usersRes.data ?? [];
  const totalSiswa = cUsers.filter((u) => {
    const r = Array.isArray(u.roles) ? u.roles[0] : u.roles;
    return r?.nama === 'SISWA';
  }).length;
  const totalGuru = cUsers.filter((u) => {
    const r = Array.isArray(u.roles) ? u.roles[0] : u.roles;
    return r?.nama === 'GURU';
  }).length;

  const scores = (nilaiRes.data ?? [])
    .filter((n) => n.nilai_akhir !== null)
    .map((n) => Number(n.nilai_akhir));
  const avgScore =
    scores.length > 0 ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;

  const rows: CampusReportRow[] = [
    {
      campusId: ctx.campusId,
      campusNama: ctx.campusName,
      totalSiswa,
      totalGuru,
      totalKelas: (kelasRes.data ?? []).length,
      totalProjects: (projRes.data ?? []).length,
      publishedGrades: scores.length,
      avgScore,
    },
  ];

  return (
    <ExecutiveReportsView
      title={`Laporan Akademik ${ctx.campusName}`}
      subtitle="Rekapitulasi jumlah siswa, guru, project aktif, dan capaian penilaian di unit kampus Anda."
      rows={rows}
    />
  );
}
