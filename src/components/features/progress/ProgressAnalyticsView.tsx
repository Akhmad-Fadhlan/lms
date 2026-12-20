'use client';

import * as React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Activity,
  Award,
  Building2,
  Cpu,
  FolderKanban,
  Layers,
  Search,
  Trophy,
  Users,
} from 'lucide-react';
import {
  Avatar,
  Badge,
  Card,
  EmptyState,
  Input,
  ProgressBar,
  StatCard,
} from '@/components/ui/primitives';
import { cn, formatDateId, formatDecimal } from '@/lib/utils';
import type { StudentGamificationStats } from '@/services/gamification.service';

export interface ProgressSiswaItem {
  readonly siswa_id: string;
  readonly nama: string;
  readonly nis: string | null;
  readonly photo_url: string | null;
  readonly campus_nama: string;
  readonly total_projects: number;
  readonly completed_projects: number;
  readonly avg_score: number;
  readonly progress_pct: number;
}

export interface ProgressGroupItem {
  readonly id: string;
  readonly nama: string;
  readonly subtitle: string;
  readonly total_items: number;
  readonly avg_progress: number;
  readonly avg_score: number;
}

export interface MicrobitProgressRow {
  readonly id: string;
  readonly materi_id: string;
  readonly completed_at: string;
}

interface ProgressAnalyticsViewProps {
  readonly mode: 'STAFF' | 'SISWA';
  readonly siswaItems: readonly ProgressSiswaItem[];
  readonly projectGroups: readonly ProgressGroupItem[];
  readonly kelasGroups: readonly ProgressGroupItem[];
  readonly campusGroups: readonly ProgressGroupItem[];
  readonly gamification?: StudentGamificationStats | null;
  readonly microbitRows?: readonly MicrobitProgressRow[];
}

type StaffTab = 'SISWA' | 'PROJECT' | 'KELAS' | 'KAMPUS';

export function ProgressAnalyticsView({
  mode,
  siswaItems,
  projectGroups,
  kelasGroups,
  campusGroups,
  gamification,
  microbitRows = [],
}: ProgressAnalyticsViewProps) {
  const [tab, setTab] = React.useState<StaffTab>('SISWA');
  const [search, setSearch] = React.useState('');

  const avgProgress = React.useMemo(() => {
    if (siswaItems.length === 0) return 0;
    return Math.round(
      siswaItems.reduce((s, item) => s + item.progress_pct, 0) / siswaItems.length
    );
  }, [siswaItems]);

  const avgScore = React.useMemo(() => {
    const scored = siswaItems.filter((s) => s.avg_score > 0);
    if (scored.length === 0) return 0;
    return scored.reduce((s, item) => s + item.avg_score, 0) / scored.length;
  }, [siswaItems]);

  const chartData = React.useMemo(() => {
    const source =
      tab === 'KAMPUS'
        ? campusGroups
        : tab === 'KELAS'
          ? kelasGroups
          : projectGroups;
    return source.slice(0, 8).map((g) => ({
      name: g.nama.length > 16 ? `${g.nama.slice(0, 15)}…` : g.nama,
      Progress: g.avg_progress,
      Nilai: Math.round(g.avg_score),
    }));
  }, [tab, campusGroups, kelasGroups, projectGroups]);

  const q = search.trim().toLowerCase();

  const filteredSiswa = React.useMemo(
    () =>
      siswaItems.filter(
        (s) =>
          !q ||
          s.nama.toLowerCase().includes(q) ||
          (s.nis ?? '').toLowerCase().includes(q) ||
          s.campus_nama.toLowerCase().includes(q)
      ),
    [siswaItems, q]
  );

  const activeGroups = React.useMemo(() => {
    const list =
      tab === 'PROJECT'
        ? projectGroups
        : tab === 'KELAS'
          ? kelasGroups
          : campusGroups;
    return list.filter(
      (g) =>
        !q ||
        g.nama.toLowerCase().includes(q) ||
        g.subtitle.toLowerCase().includes(q)
    );
  }, [tab, projectGroups, kelasGroups, campusGroups, q]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)]">
          {mode === 'SISWA' ? 'Perkembangan Belajar Saya' : 'Perkembangan Belajar'}
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          {mode === 'SISWA'
            ? 'Lihat capaian proyek, poin XP, lencana, dan latihan Micro:bit Anda.'
            : 'Pantau ketuntasan proyek dan nilai santri per siswa, proyek, kelas, dan kampus.'}
        </p>
      </div>

      {/* Tactile Clay Gamification Hero for Siswa */}
      {mode === 'SISWA' && gamification && (
        <div className="clay-hero-emerald p-5 sm:p-6 text-white">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold shadow-[inset_0_1px_2px_rgba(255,255,255,0.25)]">
                <Trophy className="h-3.5 w-3.5" /> Level {gamification.level} ·{' '}
                {gamification.levelName}
              </div>
              <h2 className="mt-2.5 font-mono-num text-3xl font-black">
                {gamification.xp} XP
              </h2>
              <p className="mt-1 text-xs text-emerald-100">
                {gamification.progressToNextPct}% menuju {gamification.nextLevelXp} XP
              </p>
              <div className="mt-2.5 h-2.5 w-full max-w-sm overflow-hidden rounded-full bg-black/20 shadow-inner">
                <div
                  className="h-full rounded-full bg-amber-300 transition-all duration-500"
                  style={{ width: `${gamification.progressToNextPct}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {gamification.badges.map((b) => (
                <div
                  key={b.code}
                  className={cn(
                    'rounded-2xl border px-3 py-2.5 text-center transition-all',
                    b.unlocked
                      ? 'border-amber-200/60 bg-white/15 text-white shadow-[inset_0_1px_2px_rgba(255,255,255,0.28),0_8px_16px_-8px_rgba(0,0,0,0.3)]'
                      : 'border-white/15 bg-black/15 text-white/50'
                  )}
                >
                  <Award className="mx-auto h-4 w-4" />
                  <p className="mt-1 text-[11px] font-bold leading-tight">{b.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Rata-Rata Progres"
          value={`${avgProgress}%`}
          sublabel="Ketuntasan proyek berjalan"
          tone="emerald"
          icon={<Activity className="h-5 w-5" />}
        />
        <StatCard
          label="Rata-Rata Nilai"
          value={avgScore > 0 ? formatDecimal(avgScore, 1) : '-'}
          sublabel="Nilai resmi terpublikasi"
          tone="amber"
          icon={<Award className="h-5 w-5" />}
        />
        <StatCard
          label="Total Proyek"
          value={projectGroups.length}
          sublabel="Terdata pada periode ini"
          tone="teal"
          icon={<FolderKanban className="h-5 w-5" />}
        />
        <StatCard
          label={mode === 'SISWA' ? 'Modul Micro:bit' : 'Siswa Aktif'}
          value={mode === 'SISWA' ? microbitRows.length : siswaItems.length}
          sublabel={mode === 'SISWA' ? 'Latihan diselesaikan' : 'Mengikuti pembelajaran proyek'}
          tone="emerald"
          icon={mode === 'SISWA' ? <Cpu className="h-5 w-5" /> : <Users className="h-5 w-5" />}
        />
      </div>

      {/* Micro:bit Strip for Siswa */}
      {mode === 'SISWA' && (
        <Card className="p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Cpu className="h-4 w-4 text-emerald-600" />
              <h2 className="text-sm font-bold text-[var(--text-primary)]">
                Progres Modul Micro:bit
              </h2>
            </div>
            <Badge tone="teal">{microbitRows.length} Selesai</Badge>
          </div>
          {microbitRows.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)]">
              Belum ada aktivitas modul Micro:bit yang tercatat.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {microbitRows.map((m) => (
                <div
                  key={m.id}
                  className="flex items-center justify-between rounded-xl border border-emerald-200/70 bg-emerald-50/50 px-3.5 py-2.5 dark:border-emerald-900 dark:bg-emerald-950/30"
                >
                  <span className="text-xs font-bold text-[var(--text-primary)]">
                    Modul {m.materi_id}
                  </span>
                  <span className="text-[11px] text-emerald-700 dark:text-emerald-400">
                    {formatDateId(m.completed_at)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {/* Chart Comparison */}
      {chartData.length > 0 && (
        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-bold text-[var(--text-primary)]">
              Perbandingan Progress & Rata-Rata Nilai
            </h2>
            <Badge tone="emerald">Skala 0–100</Badge>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 12, left: -16, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(16,185,129,0.12)" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="Progress" fill="#059669" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Nilai" fill="#0D9488" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      )}

      {/* Staff Multi-Tab Breakdown or Siswa Project List */}
      {mode === 'STAFF' ? (
        <Card className="p-5 space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: 'SISWA', label: 'Per Siswa', icon: Users },
                  { id: 'PROJECT', label: 'Per Project', icon: FolderKanban },
                  { id: 'KELAS', label: 'Per Kelas', icon: Layers },
                  { id: 'KAMPUS', label: 'Per Kampus', icon: Building2 },
                ] as const
              ).map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTab(id)}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer',
                    tab === id
                      ? 'border-emerald-600 bg-emerald-600 text-white'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {label}
                </button>
              ))}
            </div>

            <div className="relative sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari data..."
                className="pl-9"
              />
            </div>
          </div>

          {tab === 'SISWA' ? (
            filteredSiswa.length === 0 ? (
              <EmptyState
                icon={<Users className="h-6 w-6" />}
                title="Tidak Ada Data Siswa"
                description="Belum ada catatan progress siswa yang sesuai filter."
              />
            ) : (
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {filteredSiswa.slice(0, 60).map((s) => (
                  <div
                    key={s.siswa_id}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3.5 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Avatar name={s.nama} src={s.photo_url} size="sm" />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-[var(--text-primary)]">
                            {s.nama}
                          </p>
                          <p className="truncate text-[11px] text-[var(--text-muted)]">
                            {s.nis ? `NIS ${s.nis} • ` : ''}
                            {s.campus_nama}
                          </p>
                        </div>
                      </div>
                      <Badge tone={s.avg_score >= 80 ? 'emerald' : 'teal'}>
                        {s.avg_score > 0 ? formatDecimal(s.avg_score, 1) : 'Belum dinilai'}
                      </Badge>
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-[var(--text-muted)]">
                          {s.completed_projects} / {s.total_projects} project tuntas
                        </span>
                        <span className="font-mono-num font-bold text-emerald-700 dark:text-emerald-400">
                          {s.progress_pct}%
                        </span>
                      </div>
                      <ProgressBar value={s.progress_pct} />
                    </div>
                  </div>
                ))}
              </div>
            )
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {activeGroups.map((g) => (
                <div
                  key={g.id}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-[var(--text-primary)]">
                        {g.nama}
                      </p>
                      <p className="truncate text-xs text-[var(--text-muted)]">
                        {g.subtitle} • {g.total_items} data
                      </p>
                    </div>
                    <Badge tone="emerald">
                      Nilai {g.avg_score > 0 ? formatDecimal(g.avg_score, 1) : '-'}
                    </Badge>
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[var(--text-muted)]">Rata-rata ketuntasan</span>
                      <span className="font-mono-num font-bold text-emerald-700 dark:text-emerald-400">
                        {g.avg_progress}%
                      </span>
                    </div>
                    <ProgressBar value={g.avg_progress} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      ) : (
        <Card className="p-5 space-y-3">
          <h2 className="text-sm font-bold text-[var(--text-primary)]">
            Detail Progress per Project ({projectGroups.length})
          </h2>
          {projectGroups.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)]">
              Belum ada project yang diikuti saat ini.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {projectGroups.map((g) => (
                <div
                  key={g.id}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-[var(--text-primary)]">
                        {g.nama}
                      </p>
                      <p className="text-xs text-[var(--text-muted)]">{g.subtitle}</p>
                    </div>
                    <Badge tone={g.avg_score > 0 ? 'emerald' : 'slate'}>
                      {g.avg_score > 0 ? formatDecimal(g.avg_score, 1) : 'Proses'}
                    </Badge>
                  </div>
                  <ProgressBar value={g.avg_progress} />
                </div>
              ))}
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
