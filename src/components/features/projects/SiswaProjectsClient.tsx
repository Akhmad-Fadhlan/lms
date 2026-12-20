'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  FolderKanban,
  RotateCcw,
  Search,
} from 'lucide-react';
import { cn, formatDateId } from '@/lib/utils';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  ProgressBar,
  Select,
} from '@/components/ui/primitives';

export interface SiswaProjectItem {
  readonly id: string;
  readonly nama: string;
  readonly jenis_project: string;
  readonly mapelNama: string;
  readonly tanggal_selesai: string;
  readonly progressState: 'BELUM' | 'SUBMIT' | 'REVISI' | 'DINILAI';
  readonly pct: number;
}

const STATE_LABEL: Record<SiswaProjectItem['progressState'], string> = {
  BELUM: 'Belum Kumpul',
  SUBMIT: 'Menunggu Nilai',
  REVISI: 'Perlu Revisi',
  DINILAI: 'Selesai Dinilai',
};

const STATE_TONE: Record<
  SiswaProjectItem['progressState'],
  'slate' | 'teal' | 'amber' | 'emerald'
> = {
  BELUM: 'slate',
  SUBMIT: 'teal',
  REVISI: 'amber',
  DINILAI: 'emerald',
};

const PAGE_SIZE = 10;

export function SiswaProjectsClient({
  projects,
}: {
  readonly projects: readonly SiswaProjectItem[];
}) {
  const [search, setSearch] = React.useState('');
  const [stateFilter, setStateFilter] = React.useState<'ALL' | SiswaProjectItem['progressState']>(
    'ALL'
  );
  const [mapelFilter, setMapelFilter] = React.useState('ALL');
  const [page, setPage] = React.useState(1);

  const mapelOptions = React.useMemo(
    () => Array.from(new Set(projects.map((p) => p.mapelNama))).sort(),
    [projects]
  );

  React.useEffect(() => {
    setPage(1);
  }, [search, stateFilter, mapelFilter]);

  const counts = React.useMemo(
    () => ({
      ALL: projects.length,
      BELUM: projects.filter((p) => p.progressState === 'BELUM').length,
      SUBMIT: projects.filter((p) => p.progressState === 'SUBMIT').length,
      REVISI: projects.filter((p) => p.progressState === 'REVISI').length,
      DINILAI: projects.filter((p) => p.progressState === 'DINILAI').length,
    }),
    [projects]
  );

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      if (stateFilter !== 'ALL' && p.progressState !== stateFilter) return false;
      if (mapelFilter !== 'ALL' && p.mapelNama !== mapelFilter) return false;
      if (!q) return true;
      return (
        p.nama.toLowerCase().includes(q) ||
        p.mapelNama.toLowerCase().includes(q) ||
        p.jenis_project.toLowerCase().includes(q)
      );
    });
  }, [projects, search, stateFilter, mapelFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const hasFilters = search.trim() !== '' || stateFilter !== 'ALL' || mapelFilter !== 'ALL';

  function resetFilters() {
    setSearch('');
    setStateFilter('ALL');
    setMapelFilter('ALL');
  }

  return (
    <div className="space-y-4">
      {/* Status Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {(['ALL', 'BELUM', 'REVISI', 'SUBMIT', 'DINILAI'] as const).map((tab) => {
          const active = stateFilter === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setStateFilter(tab)}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-2xl px-3.5 py-1.5 text-xs font-bold transition-all cursor-pointer border',
                active
                  ? 'clay-btn-primary border-emerald-600'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
              )}
            >
              <span>{tab === 'ALL' ? 'Semua Proyek' : STATE_LABEL[tab]}</span>
              <span
                className={cn(
                  'rounded-full px-1.5 py-0.5 text-[10.5px] font-mono-num',
                  active
                    ? 'bg-white/20 text-white'
                    : 'bg-[var(--bg-subtle)] text-[var(--text-muted)]'
                )}
              >
                {counts[tab]}
              </span>
            </button>
          );
        })}
      </div>

      {/* Filter Bar */}
      <Card variant="clay" className="p-3.5 flex flex-col sm:flex-row gap-2.5 sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari judul proyek atau kategori..."
            className="pl-10"
          />
        </div>
        <Select
          value={mapelFilter}
          onChange={(e) => setMapelFilter(e.target.value)}
          className="sm:w-48"
        >
          <option value="ALL">Semua Mapel</option>
          {mapelOptions.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </Select>
        {hasFilters && (
          <Button variant="ghost" size="sm" onClick={resetFilters}>
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </Button>
        )}
      </Card>

      {/* Clean Single-Container Scannable List */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={<FolderKanban className="h-6 w-6" />}
          title="Tidak Ada Proyek"
          description="Belum ada proyek yang sesuai dengan filter pilihanmu."
          action={
            hasFilters ? (
              <Button variant="secondary" onClick={resetFilters}>
                Tampilkan Semua
              </Button>
            ) : undefined
          }
        />
      ) : (
        <Card className="overflow-hidden divide-y divide-[var(--border-subtle)]">
          {paginated.map((p) => (
            <Link
              key={p.id}
              href={`/siswa/projects/${p.id}`}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 sm:px-5 py-4 hover:bg-[var(--bg-subtle)]/50 transition-colors"
            >
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold text-[var(--text-primary)]">
                    {p.nama}
                  </span>
                  <Badge tone="teal">{p.mapelNama}</Badge>
                </div>
                <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-muted)]">
                  <span>{p.jenis_project}</span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-emerald-600" />
                    Tenggat {formatDateId(p.tanggal_selesai)}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-4 sm:w-72 shrink-0">
                <div className="w-28 hidden sm:block">
                  <ProgressBar value={p.pct} />
                </div>
                <Badge tone={STATE_TONE[p.progressState]}>
                  {STATE_LABEL[p.progressState]}
                </Badge>
                <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
                  Buka →
                </span>
              </div>
            </Link>
          ))}
        </Card>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-1">
          <Button
            variant="outline"
            size="sm"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            <ChevronLeft className="h-4 w-4" />
            Sebelumnya
          </Button>
          <span className="text-xs font-semibold text-[var(--text-secondary)]">
            Halaman {safePage} dari {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          >
            Berikutnya
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  );
}
