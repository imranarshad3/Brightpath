import 'server-only';
import { supabaseAdmin } from '@/lib/supabase/admin';

export async function getRewards(profile) {
  if (profile.role !== 'student') {
    return {
      eligible: false,
      stats: { stars: 0, submitted: 0, homework: 0, quizAttempts: 0, bestQuiz: 0, average: 0, streak: 0 },
      earned: {},
    };
  }

  const db = supabaseAdmin();
  const [subsRes, quizzesRes, resultsRes, attendanceRes] = await Promise.all([
    db
      .from('homework_submissions')
      .select('status, stars, homework_id, homework(subject)')
      .eq('student_id', profile.id),
    db.from('quiz_attempts').select('score, section, created_at').eq('student_id', profile.id),
    db.from('results').select('subject, marks, total').eq('student_id', profile.id),
    db.from('attendance').select('status, date').eq('student_id', profile.id).order('date', { ascending: false }),
  ]);

  const firstError = [subsRes.error, quizzesRes.error, resultsRes.error, attendanceRes.error].find(Boolean);
  if (firstError) throw firstError;

  const submissions = subsRes.data || [];
  const quizzes = quizzesRes.data || [];
  const results = resultsRes.data || [];
  const attendance = attendanceRes.data || [];

  const submitted = submissions.filter((s) => s.status === 'Submitted');
  const stars = submitted.reduce((sum, s) => sum + (s.stars || 0), 0);
  const bestQuiz = quizzes.reduce((max, q) => Math.max(max, q.score || 0), 0);
  const average = results.length
    ? Math.round(results.reduce((sum, r) => sum + (r.marks / (r.total || 100)) * 100, 0) / results.length)
    : 0;

  // Consecutive present school days, newest first (attendance rows are weekdays).
  let streak = 0;
  for (const row of attendance) {
    if (row.status !== 'Present') break;
    streak += 1;
  }

  const scienceSubmissions = submitted.filter((s) =>
    String(s.homework?.subject || '').toLowerCase().includes('science') ||
    String(s.homework?.subject || '').toLowerCase().includes('physics') ||
    String(s.homework?.subject || '').toLowerCase().includes('chemistry'),
  ).length;

  const mathResult = results
    .filter((r) => String(r.subject).toLowerCase().includes('math'))
    .reduce((max, r) => Math.max(max, (r.marks / (r.total || 100)) * 100), 0);

  const earned = {
    1: submitted.length >= 5,
    2: quizzes.filter((q) => (q.score || 0) >= 90).length >= 3,
    3: streak >= 7,
    4: average >= 90,
    5: mathResult >= 90,
    6: scienceSubmissions >= 4,
    7: quizzes.length >= 1 && submitted.length >= 3,
    8: bestQuiz >= 100,
  };

  return {
    eligible: true,
    stats: {
      stars,
      submitted: submitted.length,
      homework: submissions.length,
      quizAttempts: quizzes.length,
      bestQuiz,
      average,
      streak,
    },
    earned,
  };
}
