import MiddleStudentClient from './MiddleStudentClient';
import { requirePortal } from '@/lib/portal';
import { getStudentPortal } from '@/lib/queries/student';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Middle Student Portal (Class 5 – 8) — BrightPath School & LMS',
  description: 'Structured homework, recorded lectures, STEM activities, and term marks for Class 5 to 8.',
};

export default async function MiddleStudentPage() {
  const profile = await requirePortal({ roles: ['student'], section: 'middle' });
  const data = await getStudentPortal(profile);
  return <MiddleStudentClient initialProfile={profile} data={data} />;
}
