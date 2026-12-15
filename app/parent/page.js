import ParentClient from './ParentClient';
import { requirePortal } from '@/lib/portal';
import { getParentPortal } from '@/lib/queries/parent';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Parent Portal — BrightPath School & LMS',
  description: 'Track your children across Primary, Middle, and Secondary: attendance, results, homework, and fees.',
};

export default async function ParentPage() {
  const profile = await requirePortal({ roles: ['parent'] });
  const data = await getParentPortal(profile);
  return <ParentClient initialProfile={profile} data={data} />;
}
