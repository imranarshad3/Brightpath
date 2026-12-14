import { NextResponse } from 'next/server';
import { getCurrentProfile } from '../../../../lib/auth';
import { supabaseAdmin } from '../../../../lib/supabase/admin';

export const dynamic = 'force-dynamic';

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
    console.error('GET /api/quiz/attempts', err);
    return NextResponse.json({ error: 'quiz_attempts_unavailable' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const profile = await getCurrentProfile();
    if (!profile) {
      return NextResponse.json({ error: 'unauthenticated' }, { status: 401 });
    }

    const body = await request.json().catch(() => ({}));
    const { section, score, totalQuestions, correct, timeTaken, answers } = body;

    if (!section || !['Primary', 'Middle', 'Secondary'].includes(section)) {
      return NextResponse.json({ error: 'invalid_section' }, { status: 400 });
    }

    const db = supabaseAdmin();
    const { data, error } = await db
      .from('quiz_attempts')
      .insert({
        student_id: profile.id,
        section,
        score: Math.max(0, Math.min(100, score || 0)),
        total_questions: totalQuestions || 0,
        correct: correct || 0,
        time_taken: timeTaken || 0,
        answers: answers || {},
      })
      .select()
      .single();

    if (error) throw error;

    // Create notification for student
    await fetch(`${process.env.NEXT_PUBLIC_SITE_URL || ''}/api/notifications`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: profile.id,
        title: `Quiz Completed — ${section}`,
        titleUr: `${section} سیکشن کوئز مکمل`,
        body: `You scored ${score}% on the ${section} quiz.`,
        bodyUr: `${section} کوئز میں آپ کے نمبر ${score}%`,
        type: 'success',
      }),
    }).catch(() => {}); // Non-critical

    return NextResponse.json({ attempt: data }, { status: 201 });
  } catch (err) {
    console.error('POST /api/quiz/attempts', err);
    return NextResponse.json({ error: 'quiz_attempt_failed' }, { status: 500 });
  }
}
