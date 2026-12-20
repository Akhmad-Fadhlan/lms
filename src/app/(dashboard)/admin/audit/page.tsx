import { requireUserContext } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import {
  AuditLogViewer,
  type AuditLogRow,
} from '@/components/features/audit/AuditLogViewer';

export const dynamic = 'force-dynamic';

export default async function AdminAuditPage() {
  await requireUserContext(['SUPER_ADMIN']);
  const supabase = await createClient();

  const { data } = await supabase
    .from('activity_logs')
    .select(
      'id, action, entity, entity_id, ip_address, old_value, new_value, created_at, users(nama)'
    )
    .order('created_at', { ascending: false })
    .limit(200);

  const logs: AuditLogRow[] = (data ?? []).map((row) => {
    const u = Array.isArray(row.users) ? row.users[0] : row.users;
    return {
      id: row.id,
      action: row.action,
      entity: row.entity,
      entity_id: row.entity_id,
      user_nama: u?.nama ?? 'Sistem',
      ip_address: row.ip_address,
      old_value: row.old_value,
      new_value: row.new_value,
      created_at: row.created_at,
    };
  });

  return <AuditLogViewer logs={logs} />;
}
