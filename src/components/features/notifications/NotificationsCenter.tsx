'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Bell, CheckCheck, ExternalLink, Sparkles } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { Badge, Button, Card, EmptyState } from '@/components/ui/primitives';
import { cn, formatRelativeTime } from '@/lib/utils';

export interface NotificationRow {
  readonly id: string;
  readonly title: string;
  readonly message: string;
  readonly type: string;
  readonly action_url: string | null;
  readonly is_read: boolean | null;
  readonly created_at: string | null;
}

interface NotificationsCenterProps {
  readonly userId: string;
  readonly initialItems: readonly NotificationRow[];
}

export function NotificationsCenter({
  userId,
  initialItems,
}: NotificationsCenterProps) {
  const router = useRouter();
  const [items, setItems] = React.useState(initialItems);
  const [filter, setFilter] = React.useState<'ALL' | 'UNREAD'>('ALL');
  const [busy, setBusy] = React.useState(false);

  React.useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel(`notif-feed-${userId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          const row = payload.new as NotificationRow;
          setItems((prev) => [row, ...prev]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId]);

  const unreadCount = items.filter((n) => !n.is_read).length;
  const visible = filter === 'UNREAD' ? items.filter((n) => !n.is_read) : items;

  async function markOneRead(id: string) {
    const supabase = createClient();
    await supabase.from('notifications').update({ is_read: true }).eq('id', id);
    setItems((prev) =>
      prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))
    );
    router.refresh();
  }

  async function markAllRead() {
    if (unreadCount === 0) return;
    setBusy(true);
    try {
      const supabase = createClient();
      await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('user_id', userId)
        .eq('is_read', false);

      setItems((prev) => prev.map((n) => ({ ...n, is_read: true })));
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)]">
            Pusat Notifikasi
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Pembaruan langsung mengenai submission, revisi, penilaian, dan pengumuman akademik.
          </p>
        </div>
        <Button
          variant="secondary"
          disabled={busy || unreadCount === 0}
          onClick={markAllRead}
        >
          <CheckCheck className="h-4 w-4" />
          Tandai Semua Dibaca ({unreadCount})
        </Button>
      </div>

      <div className="flex gap-2">
        {(['ALL', 'UNREAD'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab)}
            className={cn(
              'rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer',
              filter === tab
                ? 'border-emerald-600 bg-emerald-600 text-white'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
            )}
          >
            {tab === 'ALL' ? `Semua (${items.length})` : `Belum Dibaca (${unreadCount})`}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <EmptyState
          icon={<Bell className="h-6 w-6" />}
          title="Tidak Ada Notifikasi"
          description="Semua notifikasi Anda sudah dibaca."
        />
      ) : (
        <div className="space-y-2.5">
          {visible.map((item) => (
            <Card
              key={item.id}
              className={cn(
                'p-4 transition-colors',
                !item.is_read &&
                  'border-emerald-300 bg-emerald-50/50 dark:border-emerald-800 dark:bg-emerald-950/30'
              )}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1 min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                    <h2 className="text-sm font-bold text-[var(--text-primary)]">
                      {item.title}
                    </h2>
                    {!item.is_read && <Badge tone="emerald">Baru</Badge>}
                  </div>
                  <p className="text-xs text-[var(--text-secondary)]">{item.message}</p>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    {formatRelativeTime(item.created_at)}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {item.action_url && item.action_url.startsWith('/') && (
                    <Link
                      href={item.action_url}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                    >
                      Buka <ExternalLink className="h-3 w-3" />
                    </Link>
                  )}
                  {!item.is_read && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => markOneRead(item.id)}
                    >
                      Tandai Dibaca
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
