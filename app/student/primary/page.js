import PrimaryStudentClient from './PrimaryStudentClient';
import { requirePortal } from '@/lib/portal';
import { getStudentPortal } from '@/lib/queries/student';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Primary Student Portal (PG – Class 4) — BrightPath School & LMS',
  description: 'Playful and interactive learning portal for Play Group to Class 4 students.',
};

export default async function PrimaryStudentPage() {
  const profile = await requirePortal({ roles: ['student'], section: 'primary' });
  const data = await getStudentPortal(profile);
  return <PrimaryStudentClient initialProfile={profile} data={data} />;
}
