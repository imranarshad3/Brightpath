import RewardsClient from './RewardsClient';
import { requirePortal } from '@/lib/portal';
import { getRewards } from '@/lib/queries/rewards';
import DashboardLayout from '@/components/DashboardLayout';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Rewards & Badges — BrightPath School & LMS',
  description: 'View earned learning badges, streaks, and XP achievements.',
};

export default async function RewardsPage() {
  const profile = await requirePortal({ roles: ['student'] });
  const data = await getRewards(profile);
  return (
    <DashboardLayout profile={profile}>
      <RewardsClient data={data} />
    </DashboardLayout>
  );
}
