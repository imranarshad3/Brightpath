import AdminClient from './AdminClient';
import { requirePortal } from '@/lib/portal';
import { getAdminPortal } from '@/lib/queries/staff';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Admin Portal — BrightPath School & LMS',
  description: 'Full campus management dashboard for Admin / Owner across students, faculty, fees, attendance, and permissions.',
};

export default async function AdminPage() {
  const profile = await requirePortal({ roles: ['admin'] });
  const data = await getAdminPortal();
  return <AdminClient initialProfile={profile} data={data} />;
}
