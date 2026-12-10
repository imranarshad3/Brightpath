import StudentAttendanceClient from './StudentAttendanceClient';

export const metadata = {
  title: 'My Attendance — BrightPath Student Portal',
  description: 'View your personal monthly attendance rate and daily school attendance log.',
};

export default function StudentAttendancePage() {
  return <StudentAttendanceClient />;
}
