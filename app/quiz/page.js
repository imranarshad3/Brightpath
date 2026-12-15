import QuizClient from './QuizClient';
import { requirePortal } from '@/lib/portal';

export const metadata = {
  title: 'Online Quizzes — BrightPath School & LMS',
  description: 'Interactive level-based online quizzes for Primary, Middle, and Secondary sections.',
};

export default async function QuizPage() {
  // Middleware confirms a session; this server gate confirms the right role.
  // Students take quizzes; staff can view results and manage quizzes.
  await requirePortal({
    roles: ['student', 'teacher', 'admin', 'principal', 'accountant'],
  });
  return <QuizClient />;
}
