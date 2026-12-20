import { requireUserContext } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import {
  ExecutiveReportsView,
  type CampusReportRow,
} from '@/components/features/reports/ExecutiveReportsView';

export const dynamic = 'force-dynamic';

export default async function AdminReportsPage() {
  await requireUserContext(['SUPER_ADMIN']);
  const supabase = await createClient();

  const [campusesRes, usersRes, kelasRes, projRes, nilaiRes] = await Promise.all([
    supabase.from('campuses').select('id, nama').order('nama'),
    supabase.from('users').select('campus_id, roles(nama)'),
    supabase.from('kelas').select('id, campus_id'),
    supabase.from('projects').select('id, campus_id'),
    supabase
      .from('nilai_project')
      .select('nilai_akhir, projects(campus_id)')
      .eq('status', 'PUBLISHED'),
  ]);

  const rows: CampusReportRow[] = (campusesRes.data ?? []).map((c) => {
    const cUsers = (usersRes.data ?? []).filter((u) => u.campus_id === c.id);
    const totalSiswa = cUsers.filter((u) => {
      const r = Array.isArray(u.roles) ? u.roles[0] : u.roles;
      return r?.nama === 'SISWA';
    }).length;
    const totalGuru = cUsers.filter((u) => {
      const r = Array.isArray(u.roles) ? u.roles[0] : u.roles;
      return r?.nama === 'GURU';
    }).length;
    const totalKelas = (kelasRes.data ?? []).filter((k) => k.campus_id === c.id).length;
    const totalProjects = (projRes.data ?? []).filter((p) => p.campus_id === c.id).length;

    const cScores = (nilaiRes.data ?? [])
      .filter((n) => {
        const p = Array.isArray(n.projects) ? n.projects[0] : n.projects;
        return p?.campus_id === c.id && n.nilai_akhir !== null;
      })
      .map((n) => Number(n.nilai_akhir));

    const avgScore =
      cScores.length > 0
        ? cScores.reduce((a, b) => a + b, 0) / cScores.length
        : 0;

    return {
      campusId: c.id,
      campusNama: c.nama,
      totalSiswa,
      totalGuru,
      totalKelas,
      totalProjects,
      publishedGrades: cScores.length,
      avgScore,
    };
  });

  return (
    <ExecutiveReportsView
      title="Laporan Eksekutif Multi-Kampus"
      subtitle="Ringkasan performa akademik PBL seluruh unit SMP IDN Boarding School."
      rows={rows}
    />
  );
}
