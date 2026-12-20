import { requireUserContext } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import {
  UsersDirectoryManager,
  type DirectoryPerson,
} from '@/components/features/users/UsersDirectoryManager';

export default async function AdminGuruPage() {
  const user = await requireUserContext(['SUPER_ADMIN', 'ADMIN_CAMPUS']);
  const supabase = await createClient();
  const isSuper = user.role === 'SUPER_ADMIN';

  const [guruRes, campusesRes] = await Promise.all([
    supabase
      .from('guru')
      .select('id, user_id, nip, gender, phone, users!inner(id, nama, email, campus_id, avatar_url, is_active, campuses(nama))')
      .order('created_at', { ascending: false }),
    isSuper
      ? supabase.from('campuses').select('id, nama').order('nama')
      : supabase.from('campuses').select('id, nama').eq('id', user.campusId),
  ]);

  const people: DirectoryPerson[] = (guruRes.data ?? [])
    .map((g) => {
      const u = Array.isArray(g.users) ? g.users[0] : g.users;
      const c = u?.campuses ? (Array.isArray(u.campuses) ? u.campuses[0] : u.campuses) : null;
      return {
        userId: g.user_id,
        profileId: g.id,
        nama: u?.nama ?? 'Guru',
        email: u?.email ?? '-',
        code: g.nip,
        gender: g.gender,
        phone: g.phone,
        photoUrl: u?.avatar_url ?? null,
        website: null,
        campusId: u?.campus_id ?? '',
        campusNama: c?.nama ?? '-',
        kelasNama: null,
        isActive: u?.is_active !== false,
      };
    })
    .filter((p) => isSuper || p.campusId === user.campusId);

  return (
    <UsersDirectoryManager
      kind="guru"
      initialPeople={people}
      campuses={campusesRes.data ?? []}
    />
  );
}
