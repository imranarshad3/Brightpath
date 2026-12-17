import ProfileClient from './ProfileClient';
import { requirePortal } from '@/lib/portal';
import DashboardLayout from '@/components/DashboardLayout';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'My Profile — BrightPath School & LMS',
  description: 'Manage your BrightPath account, contact details, language, and notifications.',
};

export default async function ProfilePage() {
  const profile = await requirePortal({
    roles: ['student', 'parent', 'teacher', 'admin', 'principal', 'accountant'],
  });
  return (
    <DashboardLayout profile={profile}>
      <ProfileClient initialProfile={profile} />
    </DashboardLayout>
  );
}
