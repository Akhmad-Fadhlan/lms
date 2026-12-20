import { requireUserContext } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { CampusManager, type CampusItem } from '@/components/features/campus/CampusManager';

export default async function CampusesPage() {
  const user = await requireUserContext(['SUPER_ADMIN', 'ADMIN_CAMPUS']);
  const supabase = await createClient();

  const [campusesRes, usersRes, kelasRes, projectsRes] = await Promise.all([
    supabase.from('campuses').select('*').order('nama'),
    supabase.from('users').select('campus_id, role_id').eq('role_id', 4),
    supabase.from('kelas').select('campus_id'),
    supabase.from('projects').select('campus_id'),
  ]);

  const campuses: CampusItem[] = (campusesRes.data ?? []).map((c) => ({
    id: c.id,
    kode: c.kode,
    nama: c.nama,
    alamat: c.alamat,
    email: c.email,
    phone: c.phone,
    is_active: c.is_active,
    siswaCount: (usersRes.data ?? []).filter((u) => u.campus_id === c.id).length,
    kelasCount: (kelasRes.data ?? []).filter((k) => k.campus_id === c.id).length,
    projectCount: (projectsRes.data ?? []).filter((p) => p.campus_id === c.id).length,
  }));

  return (
    <CampusManager initialCampuses={campuses} canEdit={user.role === 'SUPER_ADMIN'} />
  );
}
