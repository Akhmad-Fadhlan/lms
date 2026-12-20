'use client';

import * as React from 'react';
import { ChevronDown, ChevronUp, Search, ShieldCheck } from 'lucide-react';
import { Badge, Card, EmptyState, Input, Select } from '@/components/ui/primitives';
import { formatDateId, formatRelativeTime } from '@/lib/utils';

export interface AuditLogRow {
  readonly id: string;
  readonly action: string;
  readonly entity: string;
  readonly entity_id: string | null;
  readonly user_nama: string;
  readonly ip_address: string | null;
  readonly old_value: string | null;
  readonly new_value: string | null;
  readonly created_at: string | null;
}

interface AuditLogViewerProps {
  readonly logs: readonly AuditLogRow[];
}

export function AuditLogViewer({ logs }: AuditLogViewerProps) {
  const [search, setSearch] = React.useState('');
  const [entityFilter, setEntityFilter] = React.useState('ALL');
  const [expandedId, setExpandedId] = React.useState<string | null>(null);

  const entities = React.useMemo(
    () => Array.from(new Set(logs.map((l) => l.entity))).sort(),
    [logs]
  );

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return logs.filter((log) => {
      if (entityFilter !== 'ALL' && log.entity !== entityFilter) return false;
      if (!q) return true;
      return (
        log.action.toLowerCase().includes(q) ||
        log.entity.toLowerCase().includes(q) ||
        log.user_nama.toLowerCase().includes(q)
      );
    });
  }, [logs, search, entityFilter]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)]">
          Audit Log Aktivitas
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Jejak rekaman perubahan data akademik, login, dan aktivitas administrasi sistem.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari aksi, entitas, atau nama pengguna..."
            className="pl-9"
          />
        </div>
        <Select
          value={entityFilter}
          onChange={(e) => setEntityFilter(e.target.value)}
          className="sm:w-56"
        >
          <option value="ALL">Semua Entitas ({logs.length})</option>
          {entities.map((ent) => (
            <option key={ent} value={ent}>
              {ent}
            </option>
          ))}
        </Select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<ShieldCheck className="h-6 w-6" />}
          title="Tidak Ada Catatan Audit"
          description="Tidak ditemukan log aktivitas untuk filter tersebut."
        />
      ) : (
        <Card className="divide-y divide-[var(--border-subtle)] overflow-hidden">
          {filtered.slice(0, 120).map((log) => {
            const hasDiff = Boolean(log.old_value || log.new_value);
            const open = expandedId === log.id;
            return (
              <div key={log.id} className="p-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      tone={
                        log.action.includes('DELETE')
                          ? 'rose'
                          : log.action.includes('UPDATE')
                            ? 'amber'
                            : 'emerald'
                      }
                    >
                      {log.action}
                    </Badge>
                    <Badge tone="slate">{log.entity}</Badge>
                    <span className="text-sm font-bold text-[var(--text-primary)]">
                      {log.user_nama}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-[var(--text-muted)]">
                    <span>
                      {formatDateId(log.created_at)} • {formatRelativeTime(log.created_at)}
                    </span>
                    {hasDiff && (
                      <button
                        type="button"
                        onClick={() => setExpandedId(open ? null : log.id)}
                        className="inline-flex items-center gap-1 font-semibold text-emerald-700 hover:underline dark:text-emerald-400 cursor-pointer"
                      >
                        Detail
                        {open ? (
                          <ChevronUp className="h-3.5 w-3.5" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5" />
                        )}
                      </button>
                    )}
                  </div>
                </div>

                {open && hasDiff && (
                  <div className="grid grid-cols-1 gap-2 pt-2 md:grid-cols-2">
                    {log.old_value && (
                      <pre className="overflow-x-auto rounded-xl bg-rose-50/70 p-3 text-[11px] text-rose-900 dark:bg-rose-950/40 dark:text-rose-200">
                        {log.old_value}
                      </pre>
                    )}
                    {log.new_value && (
                      <pre className="overflow-x-auto rounded-xl bg-emerald-50/70 p-3 text-[11px] text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200">
                        {log.new_value}
                      </pre>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </Card>
      )}
    </div>
  );
}
