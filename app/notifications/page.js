import NotificationsClient from './NotificationsClient';
import { requirePortal } from '@/lib/portal';
import DashboardLayout from '@/components/DashboardLayout';

export const metadata = {
  title: 'Notifications — BrightPath School & LMS',
  description: 'View and manage all your notifications.',
};

export default async function NotificationsPage() {
  // Middleware confirms a session; this server gate confirms an active profile
  // before rendering the notification inbox. Notifications are scoped by user_id
  // in the API layer so users only see their own.
  const profile = await requirePortal();
  return (
    <DashboardLayout profile={profile}>
      <NotificationsClient />
    </DashboardLayout>
  );
}
