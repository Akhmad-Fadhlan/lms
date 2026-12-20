'use client';

import Link from 'next/link';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { Button, Card } from '@/components/ui/primitives';

export default function GlobalError({
  reset,
}: {
  readonly error: Error & { digest?: string };
  readonly reset: () => void;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--bg-canvas)] p-6">
      <Card className="w-full max-w-md p-7 text-center space-y-4">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-lg font-extrabold text-[var(--text-primary)]">
            Halaman Tidak Dapat Dimuat
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Terjadi kendala saat memproses permintaan di server. Silakan muat ulang atau masuk kembali.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
          <Button onClick={() => reset()}>
            <RefreshCw className="h-4 w-4" />
            Muat Ulang
          </Button>
          <Link
            href="/login"
            className="inline-flex h-10 items-center justify-center rounded-xl border border-[var(--border-subtle)] px-4 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
          >
            Ke Halaman Login
          </Link>
        </div>
      </Card>
    </div>
  );
}
