import StudentAttendanceClient from './StudentAttendanceClient';
import { getStudentAttendance } from '@/lib/queries/attendance';
import { requirePortal } from '@/lib/portal';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'My Attendance — BrightPath Student Portal',
  description: 'View your personal monthly attendance rate and daily school attendance log.',
};

export default async function StudentAttendancePage() {
  const profile = await requirePortal({ roles: ['student'] });
  const data = await getStudentAttendance(profile);
  return <StudentAttendanceClient initialProfile={profile} data={data} />;
}
