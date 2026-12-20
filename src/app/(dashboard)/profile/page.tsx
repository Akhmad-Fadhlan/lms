import { requireUserContext } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { ProfileManager } from '@/components/features/profile/ProfileManager';

export const dynamic = 'force-dynamic';

export default async function ProfilePage() {
  const ctx = await requireUserContext();
  const supabase = await createClient();

  let phone = '';
  let website = '';
  if (ctx.siswaId) {
    const { data } = await supabase
      .from('siswa')
      .select('phone, personal_website')
      .eq('id', ctx.siswaId)
      .maybeSingle();
    phone = data?.phone ?? '';
    website = data?.personal_website ?? '';
  }

  return (
    <ProfileManager
      userId={ctx.id}
      role={ctx.role}
      campusName={ctx.campusName}
      initialNama={ctx.nama}
      email={ctx.email}
      initialAvatar={ctx.avatarUrl}
      siswaId={ctx.siswaId}
      initialPhone={phone}
      initialWebsite={website}
    />
  );
}
