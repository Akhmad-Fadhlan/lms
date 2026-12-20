import Link from 'next/link';
import {
  Building2,
  Download,
  FolderKanban,
  Plus,
  TrendingUp,
  Users,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import type { AuthUserContext } from '@/lib/auth';
import { formatDateId, formatNumber } from '@/lib/utils';
import { Avatar, Badge, Button, Card, ProgressBar, StatCard } from '@/components/ui/primitives';
import { CampusComparisonChart, type CampusChartPoint } from './DashboardCharts';

export async function AdminDashboardView({ user }: { readonly user: AuthUserContext }) {
  const supabase = await createClient();
  const isSuper = user.role === 'SUPER_ADMIN';

  const campusQuery = supabase.from('campuses').select('id, kode, nama, is_active').order('nama');
  const usersQuery = supabase.from('users').select('id, campus_id, role_id, is_active');
  const projectsQuery = supabase.from('projects').select('id, campus_id, status');
  const submissionsQuery = supabase.from('submissions').select('id, status');
  const recentSubsQuery = supabase
    .from('submissions')
    .select('id, status, versi, submitted_at, projects(nama, campuses(nama)), siswa(users(nama, avatar_url))')
    .order('submitted_at', { ascending: false })
    .limit(6);

  if (!isSuper) {
    campusQuery.eq('id', user.campusId);
    usersQuery.eq('campus_id', user.campusId);
    projectsQuery.eq('campus_id', user.campusId);
  }

  const [campusesRes, usersRes, projectsRes, subsRes, recentRes] = await Promise.all([
    campusQuery,
    usersQuery,
    projectsQuery,
    submissionsQuery,
    recentSubsQuery,
  ]);

  const campuses = campusesRes.data ?? [];
  const allUsers = (usersRes.data ?? []).filter((u) => u.is_active !== false);
  const allProjects = projectsRes.data ?? [];
  const allSubs = subsRes.data ?? [];
  const recentSubs = recentRes.data ?? [];

  const totalSiswa = allUsers.filter((u) => u.role_id === 4).length;
  const totalGuru = allUsers.filter((u) => u.role_id === 3).length;
  const activeProjects = allProjects.filter((p) => p.status === 'AKTIF' || p.status === 'SELESAI').length;
  const draftProjects = allProjects.filter((p) => p.status === 'DRAFT').length;

  const pendingSubs = allSubs.filter((s) => s.status === 'SUBMIT').length;
  const revisiSubs = allSubs.filter((s) => s.status === 'DIREVISI').length;
  const dinilaiSubs = allSubs.filter((s) => s.status === 'DINILAI').length;
  const totalSubCount = Math.max(allSubs.length, 1);

  const chartData: CampusChartPoint[] = campuses.map((c) => ({
    nama: c.nama.replace(/^SMP IDN\s+/i, ''),
    siswa: allUsers.filter((u) => u.campus_id === c.id && u.role_id === 4).length,
    projects: allProjects.filter((p) => p.campus_id === c.id).length,
  }));

  const completionPct =
    allProjects.length > 0 ? Math.round((activeProjects / allProjects.length) * 100) : 0;

  const firstName = user.nama.split(' ')[0] ?? user.nama;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
            {isSuper ? 'Seluruh Unit SMP IDN' : user.campusName}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight">
            Halo, {firstName}
          </h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Ringkasan kegiatan proyek, pengumpulan tugas, dan perkembangan santri hari ini.
          </p>
        </div>
        <div className="flex items-center gap-2.5 flex-wrap">
          <Link href={isSuper ? '/admin/reports' : '/campus/reports'}>
            <Button variant="outline" size="md">
              <Download className="h-4 w-4" />
              Laporan
            </Button>
          </Link>
          <Link href="/guru/projects">
            <Button variant="primary" size="md">
              <Plus className="h-4 w-4" />
              Kelola Proyek
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI Clay Bento Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard
          label="Kampus Aktif"
          value={formatNumber(campuses.length)}
          sublabel={campuses.map((c) => c.kode).join(', ') || 'SMP IDN'}
          tone="emerald"
          icon={<Building2 className="h-4 w-4 sm:h-5 sm:w-5" />}
        />
        <StatCard
          label="Siswa & Guru"
          value={formatNumber(totalSiswa + totalGuru)}
          sublabel={`${formatNumber(totalSiswa)} Siswa · ${formatNumber(totalGuru)} Guru`}
          trend="Aktif"
          tone="teal"
          icon={<Users className="h-4 w-4 sm:h-5 sm:w-5" />}
        />
        <StatCard
          label="Total Proyek"
          value={formatNumber(allProjects.length)}
          sublabel={`${formatNumber(activeProjects)} Berjalan · ${formatNumber(draftProjects)} Draft`}
          tone="amber"
          icon={<FolderKanban className="h-4 w-4 sm:h-5 sm:w-5" />}
        />
        <StatCard
          label="Proyek Aktif"
          value={`${completionPct}%`}
          sublabel="Rasio proyek berjalan & selesai"
          tone="emerald"
          icon={<TrendingUp className="h-4 w-4 sm:h-5 sm:w-5" />}
        />
      </div>

      {/* Charts + Submission Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card variant="clay" className="lg:col-span-8 p-4 sm:p-6 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-2">
            <div>
              <h2 className="font-display text-base font-bold">
                Distribusi Proyek &amp; Siswa per Kampus
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Perbandingan jumlah proyek dan peserta didik aktif
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs font-semibold">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" />
                Proyek
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-teal-600" />
                Siswa
              </span>
            </div>
          </div>
          <CampusComparisonChart data={chartData} />
        </Card>

        <Card variant="clay" className="lg:col-span-4 p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div>
            <h2 className="font-display text-base font-bold">Status Tugas Masuk</h2>
            <p className="text-xs text-[var(--text-muted)]">
              Ringkasan pengumpulan tugas santri
            </p>
          </div>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold">
                <Badge tone="amber">Menunggu Periksa</Badge>
                <span className="font-mono-num text-sm font-bold">{pendingSubs}</span>
              </div>
              <ProgressBar value={(pendingSubs / totalSubCount) * 100} />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold">
                <Badge tone="rose">Perlu Revisi</Badge>
                <span className="font-mono-num text-sm font-bold">{revisiSubs}</span>
              </div>
              <ProgressBar value={(revisiSubs / totalSubCount) * 100} />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold">
                <Badge tone="emerald">Selesai Dinilai</Badge>
                <span className="font-mono-num text-sm font-bold">{dinilaiSubs}</span>
              </div>
              <ProgressBar value={(dinilaiSubs / totalSubCount) * 100} />
            </div>
          </div>

          <Link href="/guru/submissions" className="block">
            <Button variant="secondary" className="w-full">
              Buka Antrean Tugas →
            </Button>
          </Link>
        </Card>
      </div>

      {/* Recent Submissions */}
      <Card className="overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border-subtle)]">
          <div>
            <h2 className="font-display text-base font-bold">Pengumpulan Terbaru</h2>
            <p className="text-xs text-[var(--text-muted)]">
              Tugas terakhir yang dikumpulkan santri
            </p>
          </div>
          <Link href="/progress" className="text-xs font-bold text-emerald-700 hover:underline dark:text-emerald-400">
            Lihat Semua →
          </Link>
        </div>

        {recentSubs.length === 0 ? (
          <div className="p-8 text-center text-sm text-[var(--text-muted)]">
            Belum ada submission terbaru pada periode ini.
          </div>
        ) : (
          <div className="divide-y divide-[var(--border-subtle)]">
            {recentSubs.map((sub) => {
              const proj = Array.isArray(sub.projects) ? sub.projects[0] : sub.projects;
              const campus = proj?.campuses
                ? Array.isArray(proj.campuses)
                  ? proj.campuses[0]
                  : proj.campuses
                : null;
              const siswaObj = Array.isArray(sub.siswa) ? sub.siswa[0] : sub.siswa;
              const uObj = siswaObj?.users
                ? Array.isArray(siswaObj.users)
                  ? siswaObj.users[0]
                  : siswaObj.users
                : null;
              const studentName = uObj?.nama ?? 'Siswa';
              const tone =
                sub.status === 'DINILAI'
                  ? 'emerald'
                  : sub.status === 'DIREVISI'
                  ? 'rose'
                  : 'amber';

              return (
                <div
                  key={sub.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-3.5 hover:bg-[var(--bg-subtle)]/50 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar name={studentName} src={uObj?.avatar_url} size="sm" />
                    <div className="min-w-0">
                      <div className="text-sm font-bold truncate">{studentName}</div>
                      <div className="text-xs text-[var(--text-muted)] truncate">
                        {proj?.nama ?? 'Project'} · {campus?.nama ?? 'SMP IDN'}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between sm:justify-end gap-3">
                    <Badge tone={tone}>
                      {sub.status} · v{sub.versi}
                    </Badge>
                    <span className="text-xs text-[var(--text-muted)] whitespace-nowrap">
                      {formatDateId(sub.submitted_at)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}
