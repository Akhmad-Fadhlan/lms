import { requireUserContext } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import {
  RaporStudio,
  type RaporCatatanEntry,
  type RaporNilaiEntry,
  type RaporProjectEntry,
  type RaporSemesterOption,
  type RaporSiswaOption,
} from '@/components/features/rapor/RaporStudio';

export const dynamic = 'force-dynamic';

export default async function RaporPage() {
  const ctx = await requireUserContext(['SUPER_ADMIN', 'ADMIN_CAMPUS', 'GURU']);
  const supabase = await createClient();

  const [semRes, siswaRes, ksRes, raporNilaiRes, catatanRes, nilaiProjRes] =
    await Promise.all([
      supabase
        .from('semester')
        .select('id, nama, tahun_ajaran(nama, is_active)')
        .order('start_date', { ascending: false }),
      supabase
        .from('siswa')
        .select('id, nis, gender, photo_url, user_id, users!inner(id, nama, campus_id, campuses(nama))')
        .limit(200),
      supabase
        .from('kelas_siswa')
        .select('user_id, kelas(nama)')
        .eq('status', 'AKTIF')
        .limit(400),
      supabase
        .from('rapor_nilai')
        .select(
          'siswa_id, semester_id, nilai, rapor_indikator(kode, deskripsi, rapor_materi(judul, mata_pelajaran(nama)))'
        )
        .limit(4500),
      supabase
        .from('rapor_catatan')
        .select('id, siswa_id, semester_id, catatan')
        .limit(300),
      supabase
        .from('nilai_project')
        .select(
          'siswa_id, nilai_akhir, grade, projects(nama, jenis_project, teknologi, kompetensi_siswa, flyer_url, mata_pelajaran(nama))'
        )
        .limit(800),
    ]);

  const kelasByUser = new Map<string, string>();
  for (const ks of ksRes.data ?? []) {
    const k = Array.isArray(ks.kelas) ? ks.kelas[0] : ks.kelas;
    if (k?.nama) kelasByUser.set(ks.user_id, k.nama);
  }

  const semesters: RaporSemesterOption[] = (semRes.data ?? []).map((s) => {
    const ta = Array.isArray(s.tahun_ajaran) ? s.tahun_ajaran[0] : s.tahun_ajaran;
    return {
      id: s.id,
      label: `${ta?.nama ?? '-'} — Semester ${s.nama}`,
    };
  });

  const siswaList: RaporSiswaOption[] = (siswaRes.data ?? [])
    .filter((s) => {
      if (ctx.role !== 'ADMIN_CAMPUS') return true;
      const u = Array.isArray(s.users) ? s.users[0] : s.users;
      return u?.campus_id === ctx.campusId;
    })
    .map((s) => {
      const u = Array.isArray(s.users) ? s.users[0] : s.users;
      const c = u ? (Array.isArray(u.campuses) ? u.campuses[0] : u.campuses) : null;
      return {
        id: s.id,
        nama: u?.nama ?? 'Siswa',
        nis: s.nis,
        gender: s.gender,
        photo_url: s.photo_url,
        campus_nama: c?.nama ?? 'SMP IDN',
        kelas_nama: kelasByUser.get(s.user_id) ?? 'Reguler',
      };
    })
    .sort((a, b) => a.nama.localeCompare(b.nama));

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

  const raporCatatan: RaporCatatanEntry[] = (catatanRes.data ?? []).map((c) => ({
    id: c.id,
    siswa_id: c.siswa_id,
    semester_id: c.semester_id,
    catatan: c.catatan,
  }));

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
      canEdit
      defaultMode="DIGITAL"
      currentGuruId={ctx.guruId}
      semesters={semesters}
      siswaList={siswaList}
      raporNilai={raporNilai}
      raporCatatan={raporCatatan}
      raporProjects={raporProjects}
      supabasePublicUrl={process.env.NEXT_PUBLIC_SUPABASE_URL ?? ''}
    />
  );
}
