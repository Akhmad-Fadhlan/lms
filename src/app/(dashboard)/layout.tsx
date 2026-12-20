import { requireUserContext } from '@/lib/auth';
import { AppShell } from '@/components/layout/AppShell';

export default async function DashboardLayout({
  children,
}: {
  readonly children: React.ReactNode;
}) {
  const user = await requireUserContext();
  return <AppShell user={user}>{children}</AppShell>;
}
