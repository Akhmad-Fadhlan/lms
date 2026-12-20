import { requireUserContext } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import {
  UsersDirectoryManager,
  type DirectoryPerson,
} from '@/components/features/users/UsersDirectoryManager';

export default async function AdminSiswaPage() {
  const user = await requireUserContext(['SUPER_ADMIN', 'ADMIN_CAMPUS']);
  const supabase = await createClient();
  const isSuper = user.role === 'SUPER_ADMIN';

  const [siswaRes, campusesRes, kelasSiswaRes] = await Promise.all([
    supabase
      .from('siswa')
      .select('id, user_id, nis, gender, phone, photo_url, personal_website, users!inner(id, nama, email, campus_id, is_active, campuses(nama))')
      .order('created_at', { ascending: false }),
    isSuper
      ? supabase.from('campuses').select('id, nama').order('nama')
      : supabase.from('campuses').select('id, nama').eq('id', user.campusId),
    supabase.from('kelas_siswa').select('user_id, kelas(nama)').eq('status', 'AKTIF'),
  ]);

  const classMap = new Map<string, string>();
  for (const ks of kelasSiswaRes.data ?? []) {
    const kObj = Array.isArray(ks.kelas) ? ks.kelas[0] : ks.kelas;
    if (kObj?.nama) classMap.set(ks.user_id, kObj.nama);
  }

  const people: DirectoryPerson[] = (siswaRes.data ?? [])
    .map((s) => {
      const u = Array.isArray(s.users) ? s.users[0] : s.users;
      const c = u?.campuses ? (Array.isArray(u.campuses) ? u.campuses[0] : u.campuses) : null;
      return {
        userId: s.user_id,
        profileId: s.id,
        nama: u?.nama ?? 'Siswa',
        email: u?.email ?? '-',
        code: s.nis,
        gender: s.gender,
        phone: s.phone,
        photoUrl: s.photo_url,
        website: s.personal_website,
        campusId: u?.campus_id ?? '',
        campusNama: c?.nama ?? '-',
        kelasNama: classMap.get(s.user_id) ?? null,
        isActive: u?.is_active !== false,
      };
    })
    .filter((p) => isSuper || p.campusId === user.campusId);

  return (
    <UsersDirectoryManager
      kind="siswa"
      initialPeople={people}
      campuses={campusesRes.data ?? []}
    />
  );
}
