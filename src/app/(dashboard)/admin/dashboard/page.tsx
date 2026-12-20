import { requireUserContext } from '@/lib/auth';
import { AdminDashboardView } from '@/components/features/dashboard/AdminDashboardView';

export default async function SuperAdminDashboardPage() {
  const user = await requireUserContext(['SUPER_ADMIN']);
  return <AdminDashboardView user={user} />;
}
