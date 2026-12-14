import { NextResponse } from 'next/server';
import { getCurrentProfile } from '../../../../lib/auth';
import { supabaseAdmin } from '../../../../lib/supabase/admin';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  try {
    const profile = await getCurrentProfile();
    if (!profile) {
      return NextResponse.json({ error: 'unauthenticated' }, { status: 401 });
    }

    const body = await request.json().catch(() => ({}));
    const { section, score, total, correct, time_taken, answers } = body;

    if (!section || score == null) {
      return NextResponse.json({ error: 'invalid_request' }, { status: 422 });
    }

    const db = supabaseAdmin();
    const { data, error } = await db
      .from('quiz_attempts')
      .insert({
        student_id: profile.id,
        section,
        score,
        total_questions: total || 0,
        correct: correct || 0,
        time_taken: time_taken || 0,
        answers: answers || {},
      })
      .select()
      .single();

    if (error) throw error;
    return NextResponse.json({ attempt: data }, { status: 201 });
  } catch (err) {
    console.error('POST /api/quiz-attempts', err);
    return NextResponse.json({ error: 'quiz_attempt_failed' }, { status: 500 });
  }
}

export async function GET() {
  try {
    const profile = await getCurrentProfile();
    if (!profile) {
      return NextResponse.json({ error: 'unauthenticated' }, { status: 401 });
    }

    const db = supabaseAdmin();
    const { data, error } = await db
      .from('quiz_attempts')
      .select('*')
      .eq('student_id', profile.id)
      .order('created_at', { ascending: false })
      .limit(50);

    if (error) throw error;
    return NextResponse.json({ attempts: data || [] });
  } catch (err) {
    console.error('GET /api/quiz-attempts', err);
    return NextResponse.json({ error: 'quiz_attempts_unavailable' }, { status: 500 });
  }
}
