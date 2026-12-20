import { redirect } from 'next/navigation';
import { getCurrentUserContext } from '@/lib/auth';
import { getDefaultDashboardPath } from '@/lib/utils';

export default async function HomePage() {
  const user = await getCurrentUserContext();
  if (!user) {
    redirect('/login');
  }
  redirect(getDefaultDashboardPath(user.role));
}
