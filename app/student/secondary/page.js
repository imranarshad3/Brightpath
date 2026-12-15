import SecondaryStudentClient from './SecondaryStudentClient';
import { requirePortal } from '@/lib/portal';
import { getStudentPortal } from '@/lib/queries/student';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Secondary Student Portal (Class 9 – 10) — BrightPath School & LMS',
  description: 'Matric exam analytics, physics/chemistry lectures, assignments, and exam schedules for Class 9–10.',
};

export default async function SecondaryStudentPage() {
  const profile = await requirePortal({ roles: ['student'], section: 'secondary' });
  const data = await getStudentPortal(profile);
  return <SecondaryStudentClient initialProfile={profile} data={data} />;
}
