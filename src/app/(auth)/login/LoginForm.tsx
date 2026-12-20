'use client';

import * as React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { AlertCircle, Eye, EyeOff, GraduationCap, Lock, Mail } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { getDefaultDashboardPath } from '@/lib/utils';
import { Button } from '@/components/ui/primitives';

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get('next');

  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [showPassword, setShowPassword] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const supabase = createClient();
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });

      if (signInError || !data.user) {
        setError('Email atau kata sandi tidak sesuai. Silakan periksa kembali.');
        setLoading(false);
        return;
      }

      const role = (data.user.app_metadata?.role as string | undefined) ?? 'SISWA';
      const destination =
        nextPath && nextPath.startsWith('/') && !nextPath.startsWith('//')
          ? nextPath
          : getDefaultDashboardPath(role);

      router.push(destination);
      router.refresh();
    } catch {
      setError('Layanan masuk sedang tidak tersedia. Silakan coba beberapa saat lagi atau hubungi administrator sekolah.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[var(--bg-canvas)]">
      {/* Institutional Brand Panel */}
      <div className="relative lg:w-[48%] overflow-hidden bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-950 px-6 py-9 sm:px-12 lg:p-16 text-white flex flex-col justify-between">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.08]"
          style={{
            backgroundImage:
              'radial-gradient(circle at 1px 1px, #A7F3D0 1px, transparent 0)',
            backgroundSize: '28px 28px',
          }}
        />
        <div className="pointer-events-none absolute -top-28 -right-24 h-80 w-80 rounded-full bg-emerald-400/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 -left-24 h-80 w-80 rounded-full bg-teal-400/15 blur-3xl" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 border border-white/15 backdrop-blur-sm">
            <GraduationCap className="h-6 w-6 text-emerald-200" />
          </div>
          <div>
            <div className="font-display text-base font-bold tracking-tight text-white">
              SMP IDN Boarding School
            </div>
            <div className="text-xs text-emerald-200/75">
              Portal Pembelajaran PBL
            </div>
          </div>
        </div>

        <div className="relative z-10 my-8 lg:my-0 max-w-md">
          <div className="inline-flex items-center rounded-full border border-emerald-400/25 bg-emerald-400/10 px-3 py-1 text-[11px] font-semibold tracking-wide text-emerald-200">
            Sistem Informasi Akademik
          </div>
          <h1 className="mt-4 font-display text-2xl sm:text-4xl font-extrabold leading-snug tracking-tight text-white">
            Portal Pembelajaran Berbasis Proyek
          </h1>
          <p className="mt-3 text-sm sm:text-[15px] text-emerald-100/75 leading-relaxed">
            Pengelolaan proyek, pengumpulan karya, penilaian rubrik kompetensi, portofolio, serta laporan hasil belajar santri.
          </p>
        </div>

        <div className="relative z-10 hidden lg:flex items-center justify-between border-t border-white/10 pt-5 text-xs text-emerald-200/70">
          <span>Unit Kampus: Solo · Jonggol · Pamijahan · Akhwat</span>
          <span>Tahun Ajaran 2026/2027</span>
        </div>
      </div>

      {/* Sign-In Form Panel */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10 lg:p-16">
        <div className="w-full max-w-[420px] rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-7 sm:p-9 shadow-[0_2px_12px_rgba(6,78,59,0.05)]">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)]">
              Masuk ke Akun
            </h2>
            <p className="mt-1.5 text-sm text-[var(--text-muted)]">
              Gunakan email dan kata sandi yang terdaftar di sekolah.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300"
            >
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]"
              >
                Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
                <input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@idn.sch.id"
                  className="h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] pl-10 pr-4 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-emerald-600 focus:bg-[var(--bg-surface)] focus:outline-none focus:ring-2 focus:ring-emerald-600/15"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]"
              >
                Kata Sandi
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan kata sandi"
                  className="h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] pl-10 pr-11 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-emerald-600 focus:bg-[var(--bg-surface)] focus:outline-none focus:ring-2 focus:ring-emerald-600/15"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                  aria-label="Tampilkan kata sandi"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              size="lg"
              disabled={loading}
              className="w-full h-11 text-sm font-semibold mt-2"
            >
              {loading ? 'Memproses...' : 'Masuk'}
            </Button>
          </form>

          <p className="mt-7 text-center text-xs text-[var(--text-muted)]">
            &copy; {new Date().getFullYear()} SMP IDN Boarding School
          </p>
        </div>
      </div>
    </div>
  );
}
