import TeacherClient from './TeacherClient';

export const metadata = {
  title: 'Teacher Portal — BrightPath School & LMS',
  description: 'Manage classes, daily attendance, homework assignments, recorded lectures, and student marks.',
};

export default function TeacherPage() {
  return <TeacherClient />;
}
