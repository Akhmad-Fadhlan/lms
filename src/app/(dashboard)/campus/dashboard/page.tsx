import { requireUserContext } from '@/lib/auth';
import { AdminDashboardView } from '@/components/features/dashboard/AdminDashboardView';

export default async function CampusDashboardPage() {
  const user = await requireUserContext(['SUPER_ADMIN', 'ADMIN_CAMPUS']);
  return <AdminDashboardView user={user} />;
}
