import 'server-only';
import { NextResponse } from 'next/server';
import { getCurrentProfile } from './auth';
import { createNotification } from './notifications';
import { logAudit } from './audit';
import { QUIZ_BANK } from './schoolData';
import { supabaseAdmin } from './supabase/admin';

const VALID_SECTIONS = new Set(['Primary', 'Middle', 'Secondary']);

/**
 * Computes authoritative quiz scores when answers are provided, or validates
 * submitted numeric totals against section bounds.
 */
export function evaluateQuizSubmission(section, body = {}) {
  const bank = QUIZ_BANK[section];
  const questions = bank?.questions || [];
  const rawAnswers = body.answers;

  const hasArrayAnswers = Array.isArray(rawAnswers) && rawAnswers.length > 0;
  const hasObjectAnswers =
    rawAnswers &&
    typeof rawAnswers === 'object' &&
    !Array.isArray(rawAnswers) &&
    Object.keys(rawAnswers).length > 0;

  if (hasArrayAnswers || hasObjectAnswers) {
    let correctCount = 0;
    questions.forEach((q, idx) => {
      const picked = hasArrayAnswers
        ? rawAnswers[idx]?.picked ?? rawAnswers[idx]
        : rawAnswers[idx] ?? rawAnswers[String(idx)];
      if (Number(picked) === q.answer) {
        correctCount += 1;
      }
    });
    const totalQuestions = questions.length;
    const score = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
    const rawTime = Number(body.timeTaken ?? body.time_taken ?? 0);
    if (!Number.isFinite(rawTime) || rawTime < 0) {
      return { error: 'invalid_time_taken' };
    }
    return {
      score,
      totalQuestions,
      correct: correctCount,
      timeTaken: Math.trunc(rawTime),
      answers: rawAnswers,
    };
  }

  const rawScore = body.score;
  if (rawScore === undefined || rawScore === null) {
    return { error: 'score_or_answers_required' };
  }

  const numericScore = Number(rawScore);
  const totalQuestions = Number(body.totalQuestions ?? body.total ?? questions.length);
  const correct = Number(body.correct ?? 0);
  const timeTaken = Number(body.timeTaken ?? body.time_taken ?? 0);

  if (
    !Number.isFinite(numericScore) ||
    numericScore < 0 ||
    numericScore > 100 ||
    !Number.isFinite(totalQuestions) ||
    totalQuestions < 0 ||
    !Number.isFinite(correct) ||
    correct < 0 ||
    (totalQuestions > 0 && correct > totalQuestions) ||
    !Number.isFinite(timeTaken) ||
    timeTaken < 0
  ) {
    return { error: 'invalid_quiz_metrics' };
  }

  return {
    score: Math.round(numericScore),
    totalQuestions: Math.trunc(totalQuestions),
    correct: Math.trunc(correct),
    timeTaken: Math.trunc(timeTaken),
    answers: rawAnswers && typeof rawAnswers === 'object' ? rawAnswers : {},
  };
}

export async function handleGetQuizAttempts(routeName) {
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
    console.error(`GET ${routeName}`, err);
    return NextResponse.json({ error: 'quiz_attempts_unavailable' }, { status: 500 });
  }
}

export async function handlePostQuizAttempt(request, routeName, { notify = true } = {}) {
  try {
    const profile = await getCurrentProfile();
    if (!profile) {
      return NextResponse.json({ error: 'unauthenticated' }, { status: 401 });
    }

    const body = await request.json().catch(() => ({}));
    const { section } = body;

    if (!section || !VALID_SECTIONS.has(section)) {
      return NextResponse.json({ error: 'invalid_section' }, { status: 400 });
    }

    const evaluated = evaluateQuizSubmission(section, body);
    if (evaluated.error) {
      return NextResponse.json({ error: evaluated.error }, { status: 422 });
    }

    const db = supabaseAdmin();
    const { data, error } = await db
      .from('quiz_attempts')
      .insert({
        student_id: profile.id,
        section,
        score: evaluated.score,
        total_questions: evaluated.totalQuestions,
        correct: evaluated.correct,
        time_taken: evaluated.timeTaken,
        answers: evaluated.answers,
      })
      .select()
      .single();

    if (error) throw error;

    if (notify) {
      await createNotification({
        userId: profile.id,
        title: `Quiz Completed — ${section}`,
        titleUr: `${section} سیکشن کوئز مکمل`,
        body: `You scored ${evaluated.score}% on the ${section} quiz.`,
        bodyUr: `${section} کوئز میں آپ کے نمبر ${evaluated.score}%`,
        type: 'success',
      }).catch(() => {});
    }

    await logAudit({
      profile,
      action: 'quiz.attempted',
      entityType: 'quiz_attempt',
      entityId: data.id,
      summary: `Completed ${section} quiz with score ${evaluated.score}%`,
      metadata: { section, score: evaluated.score, correct: evaluated.correct },
      request,
    });

    return NextResponse.json({ attempt: data }, { status: 201 });
  } catch (err) {
    console.error(`POST ${routeName}`, err);
    return NextResponse.json({ error: 'quiz_attempt_failed' }, { status: 500 });
  }
}
