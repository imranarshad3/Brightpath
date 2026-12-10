import AttendanceClient from './AttendanceClient';

export const metadata = {
  title: 'Mark Attendance — BrightPath Teacher Portal',
  description: 'Daily student roll-call attendance register for BrightPath faculty.',
};

export default function TeacherAttendancePage() {
  return <AttendanceClient />;
}
