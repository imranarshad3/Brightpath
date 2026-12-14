import { handleGetQuizAttempts, handlePostQuizAttempt } from '@/lib/quizAttempts';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  return handlePostQuizAttempt(request, '/api/quiz-attempts', { notify: false });
}

export async function GET() {
  return handleGetQuizAttempts('/api/quiz-attempts');
}
