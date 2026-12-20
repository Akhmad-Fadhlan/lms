'use client';

import * as React from 'react';
import * as XLSX from 'xlsx';
import {
  Building2,
  Download,
  FileSpreadsheet,
  FolderKanban,
  GraduationCap,
  TrendingUp,
} from 'lucide-react';
import { Badge, Button, Card, ProgressBar, StatCard } from '@/components/ui/primitives';
import { formatDecimal, formatNumber } from '@/lib/utils';

export interface CampusReportRow {
  readonly campusId: string;
  readonly campusNama: string;
  readonly totalSiswa: number;
  readonly totalGuru: number;
  readonly totalKelas: number;
  readonly totalProjects: number;
  readonly publishedGrades: number;
  readonly avgScore: number;
}

interface ExecutiveReportsViewProps {
  readonly title: string;
  readonly subtitle: string;
  readonly rows: readonly CampusReportRow[];
}

export function ExecutiveReportsView({
  title,
  subtitle,
  rows,
}: ExecutiveReportsViewProps) {
  const totals = React.useMemo(() => {
    const siswa = rows.reduce((s, r) => s + r.totalSiswa, 0);
    const projects = rows.reduce((s, r) => s + r.totalProjects, 0);
    const grades = rows.reduce((s, r) => s + r.publishedGrades, 0);
    const scored = rows.filter((r) => r.avgScore > 0);
    const avg =
      scored.length > 0
        ? scored.reduce((s, r) => s + r.avgScore, 0) / scored.length
        : 0;
    return { siswa, projects, grades, avg };
  }, [rows]);

  function handleExport() {
    const data = rows.map((r, idx) => ({
      No: idx + 1,
      Kampus: r.campusNama,
      'Total Siswa': r.totalSiswa,
      'Total Guru': r.totalGuru,
      'Total Kelas': r.totalKelas,
      'Total Project': r.totalProjects,
      'Nilai Terbit': r.publishedGrades,
      'Rata-Rata Nilai': r.avgScore > 0 ? Number(r.avgScore.toFixed(2)) : 0,
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Laporan Kampus');
    XLSX.writeFile(wb, `laporan-eksekutif-lms-${new Date().toISOString().slice(0, 10)}.xlsx`);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)]">
            {title}
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">{subtitle}</p>
        </div>
        <Button variant="secondary" onClick={handleExport}>
          <FileSpreadsheet className="h-4 w-4" />
          Unduh Laporan Excel
          <Download className="h-3.5 w-3.5" />
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Total Kampus"
          value={rows.length}
          icon={<Building2 className="h-4 w-4" />}
        />
        <StatCard
          label="Total Siswa"
          value={formatNumber(totals.siswa)}
          icon={<GraduationCap className="h-4 w-4" />}
        />
        <StatCard
          label="Total Project"
          value={formatNumber(totals.projects)}
          icon={<FolderKanban className="h-4 w-4" />}
        />
        <StatCard
          label="Rata-Rata Nilai"
          value={totals.avg > 0 ? formatDecimal(totals.avg, 1) : '-'}
          sublabel={`${formatNumber(totals.grades)} nilai terbit`}
          icon={<TrendingUp className="h-4 w-4" />}
        />
      </div>

      <Card className="overflow-hidden">
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                <th className="px-5 py-3.5">Kampus</th>
                <th className="px-4 py-3.5 text-right">Siswa</th>
                <th className="px-4 py-3.5 text-right">Guru</th>
                <th className="px-4 py-3.5 text-right">Kelas</th>
                <th className="px-4 py-3.5 text-right">Proyek</th>
                <th className="px-4 py-3.5 text-right">Nilai Terbit</th>
                <th className="px-5 py-3.5 w-52">Rata-Rata Capaian</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {rows.map((r) => (
                <tr key={r.campusId} className="hover:bg-[var(--bg-subtle)]/60">
                  <td className="px-5 py-3.5 font-bold text-[var(--text-primary)]">
                    {r.campusNama}
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono-num">
                    {formatNumber(r.totalSiswa)}
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono-num">
                    {formatNumber(r.totalGuru)}
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono-num">
                    {formatNumber(r.totalKelas)}
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono-num">
                    {formatNumber(r.totalProjects)}
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono-num">
                    {formatNumber(r.publishedGrades)}
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2.5">
                      <ProgressBar value={r.avgScore} />
                      <Badge tone={r.avgScore >= 80 ? 'emerald' : 'teal'}>
                        {r.avgScore > 0 ? formatDecimal(r.avgScore, 1) : '-'}
                      </Badge>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Clean Stacked Report Rows */}
        <div className="md:hidden divide-y divide-[var(--border-subtle)]">
          {rows.map((r) => (
            <div key={r.campusId} className="p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-sm text-[var(--text-primary)]">
                  {r.campusNama}
                </span>
                <Badge tone={r.avgScore >= 80 ? 'emerald' : 'teal'}>
                  Nilai {r.avgScore > 0 ? formatDecimal(r.avgScore, 1) : '-'}
                </Badge>
              </div>
              <ProgressBar value={r.avgScore} />
              <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-[var(--text-muted)]">
                <span>Siswa: <strong className="text-[var(--text-primary)]">{formatNumber(r.totalSiswa)}</strong></span>
                <span>Guru: <strong className="text-[var(--text-primary)]">{formatNumber(r.totalGuru)}</strong></span>
                <span>Kelas: <strong className="text-[var(--text-primary)]">{formatNumber(r.totalKelas)}</strong></span>
                <span>Proyek: <strong className="text-[var(--text-primary)]">{formatNumber(r.totalProjects)}</strong></span>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
