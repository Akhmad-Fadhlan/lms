import { requireUserContext } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { NotificationsCenter } from '@/components/features/notifications/NotificationsCenter';

export const dynamic = 'force-dynamic';

export default async function NotificationsPage() {
  const ctx = await requireUserContext();
  const supabase = await createClient();

  const { data } = await supabase
    .from('notifications')
    .select('id, title, message, type, action_url, is_read, created_at')
    .eq('user_id', ctx.id)
    .order('created_at', { ascending: false })
    .limit(100);

  return <NotificationsCenter userId={ctx.id} initialItems={data ?? []} />;
}
