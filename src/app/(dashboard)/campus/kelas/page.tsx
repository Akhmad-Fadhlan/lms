import { requireUserContext } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { KelasManager, type KelasRowItem } from '@/components/features/kelas/KelasManager';

export default async function CampusKelasPage() {
  const user = await requireUserContext(['SUPER_ADMIN', 'ADMIN_CAMPUS']);
  const supabase = await createClient();
  const isSuper = user.role === 'SUPER_ADMIN';

  const kelasQuery = supabase
    .from('kelas')
    .select('*, campuses(nama), tahun_ajaran(nama), users!kelas_ibfk_3(nama)')
    .order('tingkat')
    .order('nama');

  if (!isSuper) {
    kelasQuery.eq('campus_id', user.campusId);
  }

  const [kelasRes, campusesRes, taRes, ksRes, kgRes] = await Promise.all([
    kelasQuery,
    isSuper
      ? supabase.from('campuses').select('id, nama').order('nama')
      : supabase.from('campuses').select('id, nama').eq('id', user.campusId),
    supabase.from('tahun_ajaran').select('id, nama, is_active').order('start_date', { ascending: false }),
    supabase.from('kelas_siswa').select('kelas_id').eq('status', 'AKTIF'),
    supabase.from('kelas_guru').select('kelas_id'),
  ]);

  const rows: KelasRowItem[] = (kelasRes.data ?? []).map((k) => {
    const campus = Array.isArray(k.campuses) ? k.campuses[0] : k.campuses;
    const ta = Array.isArray(k.tahun_ajaran) ? k.tahun_ajaran[0] : k.tahun_ajaran;
    const wali = Array.isArray(k.users) ? k.users[0] : k.users;
    return {
      id: k.id,
      nama: k.nama,
      kode: k.kode,
      tingkat: k.tingkat,
      kapasitas: k.kapasitas,
      ruangan: k.ruangan,
      is_active: k.is_active,
      campus_id: k.campus_id,
      campusNama: campus?.nama ?? '-',
      tahunAjaranId: k.tahun_ajaran_id,
      tahunAjaranNama: ta?.nama ?? '-',
      waliKelasNama: wali?.nama ?? null,
      siswaCount: (ksRes.data ?? []).filter((r) => r.kelas_id === k.id).length,
      guruCount: (kgRes.data ?? []).filter((r) => r.kelas_id === k.id).length,
    };
  });

  return (
    <KelasManager
      initialClasses={rows}
      campuses={campusesRes.data ?? []}
      academicYears={taRes.data ?? []}
      canManage={true}
      defaultCampusId={user.campusId}
    />
  );
}
