import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

export type UserRole = 'SUPER_ADMIN' | 'ADMIN_CAMPUS' | 'GURU' | 'SISWA';

export interface AuthUserContext {
  readonly id: string;
  readonly nama: string;
  readonly email: string;
  readonly role: UserRole;
  readonly campusId: string;
  readonly campusName: string;
  readonly avatarUrl: string | null;
  readonly onboardingCompleted: boolean;
  readonly guruId: string | null;
  readonly siswaId: string | null;
  readonly unreadNotifications: number;
  readonly activeAcademicYear: { id: string; nama: string } | null;
  readonly activeSemester: { id: string; nama: string } | null;
}

export async function getCurrentUserContext(): Promise<AuthUserContext | null> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    return null;
  }

  let supabase;
  let user = null;
  try {
    supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    user = data.user;
  } catch {
    return null;
  }

  if (!user) return null;

  const [userRes, guruRes, siswaRes, notifRes, taRes] = await Promise.all([
    supabase
      .from('users')
      .select('id, nama, email, campus_id, avatar_url, onboarding_completed, roles(nama), campuses(nama)')
      .eq('id', user.id)
      .single(),
    supabase.from('guru').select('id').eq('user_id', user.id).maybeSingle(),
    supabase.from('siswa').select('id, photo_url').eq('user_id', user.id).maybeSingle(),
    supabase
      .from('notifications')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .eq('is_read', false),
    supabase
      .from('tahun_ajaran')
      .select('id, nama, semester(id, nama)')
      .eq('is_active', true)
      .maybeSingle(),
  ]);

  if (!userRes.data) return null;

  const u = userRes.data;
  const roleObj = Array.isArray(u.roles) ? u.roles[0] : u.roles;
  const campusObj = Array.isArray(u.campuses) ? u.campuses[0] : u.campuses;
  const semesters = taRes.data?.semester
    ? Array.isArray(taRes.data.semester)
      ? taRes.data.semester
      : [taRes.data.semester]
    : [];

  return {
    id: u.id,
    nama: u.nama,
    email: u.email,
    role: (roleObj?.nama as UserRole) ?? 'SISWA',
    campusId: u.campus_id,
    campusName: campusObj?.nama ?? 'SMP IDN',
    avatarUrl: siswaRes.data?.photo_url ?? u.avatar_url ?? null,
    onboardingCompleted: Boolean(u.onboarding_completed),
    guruId: guruRes.data?.id ?? null,
    siswaId: siswaRes.data?.id ?? null,
    unreadNotifications: notifRes.count ?? 0,
    activeAcademicYear: taRes.data ? { id: taRes.data.id, nama: taRes.data.nama } : null,
    activeSemester: semesters[0] ? { id: semesters[0].id, nama: semesters[0].nama } : null,
  };
}

export async function requireUserContext(
  allowedRoles?: readonly UserRole[]
): Promise<AuthUserContext> {
  const ctx = await getCurrentUserContext();
  if (!ctx) {
    redirect('/login');
  }
  if (allowedRoles && !allowedRoles.includes(ctx.role)) {
    redirect('/');
  }
  return ctx;
}
