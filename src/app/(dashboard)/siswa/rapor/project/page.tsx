import { requireUserContext } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import {
  RaporStudio,
  type RaporNilaiEntry,
  type RaporProjectEntry,
  type RaporSemesterOption,
  type RaporSiswaOption,
} from '@/components/features/rapor/RaporStudio';

export const dynamic = 'force-dynamic';

export default async function SiswaRaporProjectPage() {
  const ctx = await requireUserContext(['SISWA']);
  const supabase = await createClient();

  if (!ctx.siswaId) {
    return (
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center text-sm text-[var(--text-muted)]">
        Profil siswa belum terhubung pada akun ini.
      </div>
    );
  }

  const [semRes, siswaRes, ksRes, raporNilaiRes, catatanRes, nilaiProjRes] =
    await Promise.all([
      supabase
        .from('semester')
        .select('id, nama, tahun_ajaran(nama)')
        .order('start_date', { ascending: false }),
      supabase
        .from('siswa')
        .select('id, nis, gender, photo_url')
        .eq('id', ctx.siswaId)
        .single(),
      supabase
        .from('kelas_siswa')
        .select('kelas(nama)')
        .eq('user_id', ctx.id)
        .eq('status', 'AKTIF')
        .maybeSingle(),
      supabase
        .from('rapor_nilai')
        .select(
          'siswa_id, semester_id, nilai, rapor_indikator(kode, deskripsi, rapor_materi(judul, mata_pelajaran(nama)))'
        )
        .eq('siswa_id', ctx.siswaId),
      supabase
        .from('rapor_catatan')
        .select('id, siswa_id, semester_id, catatan')
        .eq('siswa_id', ctx.siswaId),
      supabase
        .from('nilai_project')
        .select(
          'siswa_id, nilai_akhir, grade, projects(nama, jenis_project, teknologi, kompetensi_siswa, flyer_url, mata_pelajaran(nama))'
        )
        .eq('siswa_id', ctx.siswaId)
        .eq('status', 'PUBLISHED'),
    ]);

  const kelasObj = ksRes.data?.kelas
    ? Array.isArray(ksRes.data.kelas)
      ? ksRes.data.kelas[0]
      : ksRes.data.kelas
    : null;

  const semesters: RaporSemesterOption[] = (semRes.data ?? []).map((s) => {
    const ta = Array.isArray(s.tahun_ajaran) ? s.tahun_ajaran[0] : s.tahun_ajaran;
    return { id: s.id, label: `${ta?.nama ?? '-'} — Semester ${s.nama}` };
  });

  const siswaList: RaporSiswaOption[] = [
    {
      id: ctx.siswaId,
      nama: ctx.nama,
      nis: siswaRes.data?.nis ?? null,
      gender: siswaRes.data?.gender ?? null,
      photo_url: siswaRes.data?.photo_url ?? ctx.avatarUrl,
      campus_nama: ctx.campusName,
      kelas_nama: kelasObj?.nama ?? 'Reguler',
    },
  ];

  const raporNilai: RaporNilaiEntry[] = (raporNilaiRes.data ?? []).map((rn) => {
    const ind = Array.isArray(rn.rapor_indikator)
      ? rn.rapor_indikator[0]
      : rn.rapor_indikator;
    const mat = ind
      ? Array.isArray(ind.rapor_materi)
        ? ind.rapor_materi[0]
        : ind.rapor_materi
      : null;
    const mapel = mat
      ? Array.isArray(mat.mata_pelajaran)
        ? mat.mata_pelajaran[0]
        : mat.mata_pelajaran
      : null;
    return {
      siswa_id: rn.siswa_id,
      semester_id: rn.semester_id,
      mapel_nama: mapel?.nama ?? 'Kompetensi IT',
      materi_judul: mat?.judul ?? '-',
      indikator_kode: ind?.kode ?? '-',
      indikator_deskripsi: ind?.deskripsi ?? '-',
      nilai: Number(rn.nilai),
    };
  });

  const raporProjects: RaporProjectEntry[] = (nilaiProjRes.data ?? []).map((np) => {
    const p = Array.isArray(np.projects) ? np.projects[0] : np.projects;
    const mapel = p
      ? Array.isArray(p.mata_pelajaran)
        ? p.mata_pelajaran[0]
        : p.mata_pelajaran
      : null;
    return {
      siswa_id: np.siswa_id,
      project_nama: p?.nama ?? 'Project',
      mapel_nama: mapel?.nama ?? '-',
      jenis_project: p?.jenis_project ?? '-',
      teknologi: p?.teknologi ?? null,
      kompetensi_siswa: p?.kompetensi_siswa ?? null,
      flyer_url: p?.flyer_url ?? null,
      nilai_akhir: np.nilai_akhir !== null ? Number(np.nilai_akhir) : null,
      grade: np.grade,
    };
  });

  return (
    <RaporStudio
      canEdit={false}
      defaultMode="PROJECT"
      currentGuruId={null}
      semesters={semesters}
      siswaList={siswaList}
      raporNilai={raporNilai}
      raporCatatan={catatanRes.data ?? []}
      raporProjects={raporProjects}
      supabasePublicUrl={process.env.NEXT_PUBLIC_SUPABASE_URL ?? ''}
    />
  );
}
