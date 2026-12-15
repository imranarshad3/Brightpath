'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useApp } from '../../components/AppProvider';
import Icon from '../../components/Icons';
import { Badge, Button, Card, Tabs } from '../../components/ui';
import QuizResultsDashboard from '../../components/QuizResultsDashboard';
import { QUIZ_BANK } from '@/lib/schoolData';

export default function QuizClient() {
  const { lang, tr, showToast } = useApp();
  const [section, setSection] = useState('Primary');
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [done, setDone] = useState(false);
  const [sec, setSec] = useState(15 * 60);

  const bank = QUIZ_BANK[section] || QUIZ_BANK.Primary;
  const questions = bank.questions;

  useEffect(() => {
    if (done) return undefined;
    const t = setInterval(() => setSec((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, [done]);

  const switchSection = (nextSection) => {
    setSection(nextSection);
    setIdx(0);
    setPicked(null);
    setScore(0);
    setAnswers([]);
    setDone(false);
    setSec(15 * 60);
  };

  const mm = String(Math.floor(sec / 60)).padStart(2, '0');
  const ss = String(sec % 60).padStart(2, '0');

  const persistAttempt = (finalScore, finalAnswers, remainingSec) => {
    const pctScore = Math.round((finalScore / questions.length) * 100);
    fetch('/api/quiz/attempts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        section,
        score: pctScore,
        totalQuestions: questions.length,
        correct: finalScore,
        timeTaken: Math.max(0, 15 * 60 - remainingSec),
        answers: finalAnswers.map((a) => a.picked),
      }),
    }).catch(() => {
      // Demo mode or offline: skip server persistence.
    });
  };

  const next = () => {
    const curQ = questions[idx];
    const correct = picked === curQ.answer;
    const nextScore = correct ? score + 1 : score;
    const nextAnswers = [...answers, { q: curQ, picked, correct }];
    setAnswers(nextAnswers);
    setScore(nextScore);

    if (idx + 1 < questions.length) {
      setIdx(idx + 1);
      setPicked(null);
    } else {
      setDone(true);
      persistAttempt(nextScore, nextAnswers, sec);
      showToast(
        lang === 'ur'
          ? `کوئز مکمل! اسکور: ${nextScore}/${questions.length}`
          : `Quiz submitted! Score: ${nextScore}/${questions.length}`
      );
    }
  };

  const retry = () => switchSection(section);

  // Honour ?section=Primary|Middle|Secondary links (e.g. from a course page).
  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get('section');
    if (requested && QUIZ_BANK[requested]) {
      switchSection(requested);
    }
    // Runs once on mount; switchSection is intentionally not a dependency.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Finish the quiz automatically when the 15-minute timer runs out.
  useEffect(() => {
    if (done || sec > 0) return;
    setDone(true);
    persistAttempt(score, answers, 0);
    showToast(
      lang === 'ur'
        ? `وقت ختم! آپ کا اسکور: ${score}/${questions.length}`
        : `Time is up! Your score: ${score}/${questions.length}`
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sec, done]);

  const SECTION_TABS = [
    { id: 'Primary', label: lang === 'ur' ? 'پرائمری (پلے گروپ–4)' : 'Primary (PG – 4)' },
    { id: 'Middle', label: lang === 'ur' ? 'مڈل (5–8)' : 'Middle (5 – 8)' },
    { id: 'Secondary', label: lang === 'ur' ? 'سیکنڈری (9–10)' : 'Secondary (9 – 10)' },
  ];

  const q = questions[idx];
  const pct = Math.round((score / questions.length) * 100);

  return (
    <div className="container page">
      <div className="auth-wrap" style={{ maxWidth: 680 }}>
        <div className="page-head" style={{ marginBottom: 18 }}>
          <span className="eyebrow">
            {lang === 'ur' ? 'آن لائن انٹرایکٹو کوئز' : 'Interactive Assessment'}
          </span>
          <h1 style={{ fontSize: '1.85rem' }}>{tr(bank.title)}</h1>
        </div>

        <Tabs
          tabs={SECTION_TABS}
          active={section}
          onChange={switchSection}
          ariaLabel={lang === 'ur' ? 'سیکشن منتخب کریں' : 'Select quiz level'}
        />

        <Card>
          {done ? (
            <div style={{ textAlign: 'center', padding: '12px 0' }}>
              <span
                className={`icon-tile ${pct >= 60 ? 'tile-green' : 'tile-amber'}`}
                style={{ width: 72, height: 72, margin: '0 auto 14px' }}
              >
                <Icon name="award" size={36} />
              </span>
              <h2>{lang === 'ur' ? 'کوئز مکمل ہو گیا!' : 'Quiz Complete!'}</h2>
              <p style={{ marginTop: 6 }}>
                {lang === 'ur' ? 'آپ کا اسکور: ' : 'Your Score: '}
                <strong className="num" style={{ color: 'var(--navy)' }}>
                  {score} / {questions.length} ({pct}%)
                </strong>
              </p>

              <div className="list-stack" style={{ textAlign: 'start', marginTop: 20 }}>
                {answers.map((item, i) => (
                  <div key={i} className="row-item">
                    <div>
                      <strong>
                        {i + 1}. {tr(item.q.q)}
                      </strong>
                      <small>
                        {lang === 'ur' ? 'درست جواب: ' : 'Correct Answer: '}
                        {item.q.options[item.q.answer]}
                      </small>
                    </div>
                    <Badge tone={item.correct ? 'green' : 'red'}>
                      {item.correct
                        ? lang === 'ur' ? 'درست' : 'Correct'
                        : lang === 'ur' ? 'غلط' : 'Incorrect'}
                    </Badge>
                  </div>
                ))}
              </div>

              <div className="actions-row" style={{ justifyContent: 'center', marginTop: 22 }}>
                <Button onClick={retry}>
                  {lang === 'ur' ? 'دوبارہ کوشش کریں' : 'Try Again'}
                </Button>
                <Link href="/rewards" className="btn btn-ghost">
                  {lang === 'ur' ? 'انعامات دیکھیں' : 'View Rewards'}
                </Link>
              </div>
            </div>
          ) : (
            <div>
              <div className="card-head">
                <span className="badge badge-purple num">
                  {lang === 'ur'
                    ? `سوال ${idx + 1} از ${questions.length}`
                    : `Question ${idx + 1} of ${questions.length}`}
                </span>
                <span className="timer num">
                  <Icon name="clock" size={16} />
                  {mm}:{ss}
                </span>
              </div>

              <h2 style={{ marginBottom: 18, fontSize: '1.25rem' }}>{tr(q.q)}</h2>

              <div role="radiogroup" aria-label={tr(q.q)}>
                {q.options.map((opt, i) => (
                  <button
                    key={opt}
                    type="button"
                    role="radio"
                    aria-checked={picked === i}
                    className={`opt ${picked === i ? 'selected' : ''}`}
                    onClick={() => setPicked(i)}
                  >
                    <b className="num">{String.fromCharCode(65 + i)})</b> {opt}
                  </button>
                ))}
              </div>

              <div className="actions-row" style={{ justifyContent: 'flex-end', marginTop: 18 }}>
                <Button disabled={picked === null} onClick={next}>
                  {idx + 1 === questions.length
                    ? lang === 'ur' ? 'نتیجہ دیکھیں' : 'See Result'
                    : lang === 'ur' ? 'اگلا سوال' : 'Next Question'}
                  <Icon name="arrowRight" size={16} flipRtl />
                </Button>
              </div>
            </div>
          )}
        </Card>
      </div>

      <div style={{ marginTop: 24 }}>
        <QuizResultsDashboard />
      </div>
    </div>
  );
}
