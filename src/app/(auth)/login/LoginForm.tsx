'use client';

import * as React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  AlertCircle,
  BookOpen,
  ClipboardCheck,
  Eye,
  EyeOff,
  FileText,
  GraduationCap,
  Lock,
  Mail,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { getDefaultDashboardPath } from '@/lib/utils';
import { Button } from '@/components/ui/primitives';

const SCHOOL_PILLARS = [
  {
    icon: BookOpen,
    title: 'Proyek Praktik',
    caption: 'IoT, Robotik, Game & Multimedia',
  },
  {
    icon: ClipboardCheck,
    title: 'Penilaian Rubrik',
    caption: 'Evaluasi bertahap skala 1–5',
  },
  {
    icon: FileText,
    title: 'Rapor & Portofolio',
    caption: 'Rekam karya dan sertifikat santri',
  },
] as const;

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
        setError('Email atau kata sandi belum sesuai. Silakan periksa kembali.');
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
      setError(
        'Layanan masuk sedang tidak tersedia. Silakan coba beberapa saat lagi atau hubungi administrator sekolah.'
      );
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[var(--bg-canvas)]">
      {/* Left Institutional Emerald Panel */}
      <div className="relative lg:w-[48%] bg-gradient-to-br from-emerald-800 via-emerald-900 to-teal-950 px-6 py-8 sm:px-12 lg:p-14 text-white flex flex-col justify-between">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-300 to-teal-400 text-emerald-950 shadow-[0_10px_20px_-6px_rgba(0,0,0,0.35),inset_0_2px_3px_rgba(255,255,255,0.65)]">
            <GraduationCap className="h-6 w-6" />
          </div>
          <div>
            <div className="font-display text-base font-extrabold tracking-tight text-white">
              SMP IDN Boarding School
            </div>
            <div className="text-xs text-emerald-200/80">
              Sistem Akademik Pembelajaran Proyek
            </div>
          </div>
        </div>

        <div className="my-8 lg:my-0 space-y-6 max-w-md">
          <div>
            <h1 className="font-display text-2xl sm:text-4xl font-extrabold leading-snug tracking-tight text-white">
              Portal Belajar Santri &amp; Guru
            </h1>
            <p className="mt-2.5 text-sm sm:text-[15px] text-emerald-100/80 leading-relaxed">
              Satu tempat untuk mengerjakan proyek, menerima arahan guru, dan memantau perkembangan belajar.
            </p>
          </div>

          {/* Tactile Clay Academic Highlights (visible on tablet/desktop) */}
          <div className="hidden sm:grid grid-cols-1 gap-3">
            {SCHOOL_PILLARS.map(({ icon: Icon, title, caption }) => (
              <div
                key={title}
                className="flex items-center gap-3.5 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-xs shadow-[inset_0_1px_2px_rgba(255,255,255,0.22),0_10px_20px_-10px_rgba(0,0,0,0.35)]"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-400/20 text-emerald-200 shadow-[inset_0_1px_2px_rgba(255,255,255,0.25)]">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-white">{title}</div>
                  <div className="text-xs text-emerald-100/75">{caption}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="hidden lg:flex items-center justify-between border-t border-white/10 pt-5 text-xs text-emerald-200/75">
          <span>Solo · Jonggol · Pamijahan · Akhwat</span>
          <span>Tahun Ajaran 2026/2027</span>
        </div>
      </div>

      {/* Right Floating Clay Sign-In Card */}
      <div className="flex-1 flex items-center justify-center p-5 sm:p-10 lg:p-16">
        <div className="clay-card w-full max-w-[430px] p-7 sm:p-9">
          <div>
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-[var(--text-primary)]">
              Masuk ke Akun
            </h2>
            <p className="mt-1.5 text-sm text-[var(--text-muted)]">
              Gunakan email dan kata sandi sekolah Anda.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300"
            >
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-xs font-bold text-[var(--text-secondary)]"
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
                  className="clay-input h-12 w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] pl-10 pr-4 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-emerald-600 focus:bg-[var(--bg-surface)] focus:outline-none focus:ring-2 focus:ring-emerald-600/20 transition-all"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-xs font-bold text-[var(--text-secondary)]"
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
                  className="clay-input h-12 w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] pl-10 pr-11 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-emerald-600 focus:bg-[var(--bg-surface)] focus:outline-none focus:ring-2 focus:ring-emerald-600/20 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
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
              className="w-full mt-2 text-sm font-bold"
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
