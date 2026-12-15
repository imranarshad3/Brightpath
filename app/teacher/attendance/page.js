import AttendanceClient from './AttendanceClient';
import { getAttendanceRegister } from '@/lib/queries/attendance';
import { requirePortal } from '@/lib/portal';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Mark Attendance — BrightPath Teacher Portal',
  description: 'Daily student roll-call attendance register for BrightPath faculty.',
};

export default async function TeacherAttendancePage() {
  const profile = await requirePortal({ roles: ['teacher', 'admin', 'principal'] });
  const data = await getAttendanceRegister(profile);
  return <AttendanceClient data={data} profile={profile} />;
}
