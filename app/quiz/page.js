import QuizClient from './QuizClient';
import { requirePortal } from '@/lib/portal';
import DashboardLayout from '@/components/DashboardLayout';

export const metadata = {
  title: 'Online Quizzes — BrightPath School & LMS',
  description: 'Interactive level-based online quizzes for Primary, Middle, and Secondary sections.',
};

export default async function QuizPage() {
  // Middleware confirms a session; this server gate confirms the right role.
  // Students take quizzes; staff can view results and manage quizzes.
  const profile = await requirePortal({
    roles: ['student', 'teacher', 'admin', 'principal', 'accountant'],
  });
  const allowedSection =
    profile.role === 'student' && profile.section
      ? profile.section.charAt(0).toUpperCase() + profile.section.slice(1)
      : null;
  return (
    <DashboardLayout profile={profile}>
      <QuizClient allowedSection={allowedSection} />
    </DashboardLayout>
  );
}
