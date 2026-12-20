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
  const isConfigMissing =
    searchParams.get('config') === 'missing' ||
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    (!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
      !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);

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
      setError('Terjadi kendala koneksi. Silakan coba beberapa saat lagi.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[var(--bg-canvas)]">
      {/* Left Hero Panel (Desktop) / Top Compact Brand Wave (Mobile App Mode) */}
      <div className="relative lg:w-1/2 overflow-hidden bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-900 px-6 py-10 sm:px-12 lg:p-16 text-white flex flex-col justify-between">
        <div
          className="pointer-events-none absolute inset-0 opacity-15"
          style={{
            backgroundImage:
              'linear-gradient(#34D399 1px, transparent 1px), linear-gradient(90deg, #34D399 1px, transparent 1px)',
            backgroundSize: '36px 36px',
          }}
        />
        <div className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-emerald-400/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-teal-400/20 blur-3xl" />

        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15 border border-white/20 backdrop-blur-md">
              <GraduationCap className="h-6 w-6 text-emerald-200" />
            </div>
            <div>
              <div className="font-display text-lg font-extrabold tracking-tight">
                LMS PBL · SMP IDN
              </div>
              <div className="text-xs text-emerald-200/80">
                IoT, Robotik, Game &amp; Multimedia
              </div>
            </div>
          </div>

          <h1 className="mt-8 lg:mt-14 font-display text-2xl sm:text-4xl lg:text-[42px] font-extrabold leading-tight tracking-tight">
            Belajar Lebih Cerdas,{' '}
            <span className="text-emerald-300">Berbasis Proyek Nyata.</span>
          </h1>
          <p className="mt-3 max-w-md text-sm sm:text-base text-emerald-100/80 leading-relaxed">
            Platform manajemen pembelajaran terpadu untuk siswa, guru pembimbing, dan pengelola lintas kampus SMP IDN Boarding School.
          </p>

          <div className="mt-8 hidden sm:grid grid-cols-2 gap-4 max-w-md">
            <div className="rounded-2xl border border-white/15 bg-white/10 backdrop-blur-md p-4">
              <div className="font-mono-num text-2xl font-extrabold text-white">4 Kampus</div>
              <div className="mt-1 text-xs text-emerald-200/80">
                Solo, Jonggol, Pamijahan &amp; Akhwat
              </div>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/10 backdrop-blur-md p-4">
              <div className="font-mono-num text-2xl font-extrabold text-emerald-300">
                Rubrik 1–5
              </div>
              <div className="mt-1 text-xs text-emerald-200/80">
                Penilaian real-time &amp; rapor digital A4
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 mt-8 hidden lg:block space-y-2.5 text-sm text-emerald-100/85">
          <div className="flex items-center gap-2.5">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            <span>Kurikulum Project Based Learning terstruktur per indikator</span>
          </div>
          <div className="flex items-center gap-2.5">
            <span className="h-2 w-2 rounded-full bg-teal-300" />
            <span>Portofolio Sertifikat, IDN Mengajar &amp; Kompetisi siswa</span>
          </div>
          <div className="flex items-center gap-2.5">
            <span className="h-2 w-2 rounded-full bg-amber-300" />
            <span>Akses responsif di desktop maupun perangkat mobile</span>
          </div>
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10 lg:p-16">
        <div className="w-full max-w-md rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-7 sm:p-9 shadow-sm">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-[var(--text-primary)]">
            Selamat Datang Kembali
          </h2>
          <p className="mt-1.5 text-sm text-[var(--text-muted)]">
            Masuk menggunakan akun sekolah Anda untuk melanjutkan.
          </p>

          {isConfigMissing && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-3 text-xs text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200"
            >
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>
                Konfigurasi server belum lengkap. Atur variabel{' '}
                <code className="font-mono font-semibold">NEXT_PUBLIC_SUPABASE_URL</code> dan{' '}
                <code className="font-mono font-semibold">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> di
                Environment Variables Vercel, lalu lakukan <strong>Redeploy</strong>.
              </span>
            </div>
          )}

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
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]"
              >
                Email Sekolah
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
                  className="h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] pl-10 pr-4 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-emerald-500 focus:bg-[var(--bg-surface)] focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]"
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
                  placeholder="••••••••"
                  className="h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] pl-10 pr-11 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-emerald-500 focus:bg-[var(--bg-surface)] focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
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
              className="w-full h-11 text-sm font-bold"
            >
              {loading ? 'Memverifikasi...' : 'Masuk ke Ruang Kerja'}
            </Button>
          </form>

          <p className="mt-7 text-center text-xs text-[var(--text-muted)]">
            LMS PBL SMP IDN Boarding School &copy; {new Date().getFullYear()}
          </p>
        </div>
      </div>
    </div>
  );
}
