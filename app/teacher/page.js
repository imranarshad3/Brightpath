import TeacherClient from './TeacherClient';
import { requirePortal } from '@/lib/portal';
import { getTeacherPortal } from '@/lib/queries/staff';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Teacher Portal — BrightPath School & LMS',
  description: 'Manage classes, daily attendance, homework assignments, recorded lectures, and student marks.',
};

export default async function TeacherPage() {
  const profile = await requirePortal({ roles: ['teacher', 'principal', 'admin'] });
  const data = await getTeacherPortal(profile);
  return <TeacherClient initialProfile={profile} data={data} />;
}
