import { requireUserContext } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { PortfolioManager } from '@/components/features/portfolio/PortfolioManager';

export const dynamic = 'force-dynamic';

export default async function SiswaPortfolioPage() {
  const ctx = await requireUserContext(['SISWA']);
  const supabase = await createClient();

  if (!ctx.siswaId) {
    return (
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center text-sm text-[var(--text-muted)]">
        Profil siswa belum terhubung pada akun ini.
      </div>
    );
  }

  const [certRes, teachRes, compRes] = await Promise.all([
    supabase
      .from('siswa_sertifikat')
      .select('id, semester_id, lingkup, tanggal, tema, gambar_url')
      .eq('siswa_id', ctx.siswaId)
      .order('created_at', { ascending: false }),
    supabase
      .from('siswa_mengajar')
      .select(
        'id, semester_id, lokasi, tanggal, tema, jumlah_peserta, cerita_siswa, testimoni_peserta, foto_1_url, foto_2_url'
      )
      .eq('siswa_id', ctx.siswaId)
      .order('created_at', { ascending: false }),
    supabase
      .from('siswa_kompetisi')
      .select(
        'id, semester_id, nama_lomba, tingkat, peringkat, tanggal, deskripsi, sertifikat_url'
      )
      .eq('siswa_id', ctx.siswaId)
      .order('created_at', { ascending: false }),
  ]);

  return (
    <PortfolioManager
      siswaId={ctx.siswaId}
      defaultSemesterId={ctx.activeSemester?.id ?? null}
      sertifikat={certRes.data ?? []}
      mengajar={teachRes.data ?? []}
      kompetisi={compRes.data ?? []}
    />
  );
}
