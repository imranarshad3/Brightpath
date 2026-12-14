'use client';
import { useState, useEffect, useCallback, useRef } from 'react';
import { useApp } from './AppProvider';
import { QUIZ_BANK } from '../lib/schoolData';
import { Button, Badge, Card } from './ui';
import Icon from './Icons';

export default function QuizClient() {
  const { lang, tr, toast, showToast } = useApp();
  const [section, setSection] = useState('Primary');
  const [phase, setPhase] = useState('select'); // select | quiz | results
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(300); // 5 minutes
  const [quizData, setQuizData] = useState(null);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const SECTIONS = [
    { value: 'Primary', label: lang === 'ur' ? 'پرائمری' : 'Primary' },
    { value: 'Middle', label: lang === 'ur' ? 'مڈل' : 'Middle' },
    { value: 'Secondary', label: lang === 'ur' ? 'سیکنڈری' : 'Secondary' },
  ];

  const startQuiz = useCallback((sec) => {
    if (timerRef.current) clearInterval(timerRef.current);
    setSection(sec);
    setQuizData(QUIZ_BANK[sec]);
    setCurrentQuestion(0);
    setAnswers({});
    setTimeLeft(300);
    setPhase('quiz');

    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(timerRef.current);
          timerRef.current = null;
          return 0;
        }
        return t - 1;
      });
    }, 1000);
  }, []);

  const handleAnswer = (questionIndex, optionIndex) => {
    setAnswers((prev) => ({ ...prev, [questionIndex]: optionIndex }));
  };

  const nextQuestion = () => {
    if (currentQuestion < quizData.questions.length - 1) {
      setCurrentQuestion((c) => c + 1);
    }
  };

  const prevQuestion = () => {
    setCurrentQuestion((c) => Math.max(0, c - 1));
  };

  const submitQuiz = useCallback(() => {
    if (!quizData) return;
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    const questions = quizData.questions;
    let correct = 0;
    questions.forEach((q, idx) => {
      if (answers[idx] === q.answer) correct += 1;
    });
    const score = Math.round((correct / questions.length) * 100);

    // Save to Supabase
    fetch('/api/quiz-attempts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        section,
        score,
        total: questions.length,
        correct,
        time_taken: 300 - timeLeft,
        answers,
      }),
    }).catch(() => {
      // Ignore errors if API not available
    });

    setPhase('results');
    showToast(
      lang === 'ur'
        ? `کوئز مکمل ہوا! اسکور: ${score}%`
        : `Quiz completed! Score: ${score}%`
    );
  }, [quizData, answers, section, timeLeft, showToast, lang]);

  useEffect(() => {
    if (phase === 'quiz' && timeLeft === 0) {
      submitQuiz();
    }
  }, [phase, timeLeft, submitQuiz]);

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  if (phase === 'select') {
    return (
      <Card>
        <div className="quiz-select">
          <h2>{lang === 'ur' ? 'کوئز منتخب کریں' : 'Select Quiz Section'}</h2>
          <p>{lang === 'ur' ? 'اپنے تعلیمی سیکشن کے لیے کوئز کا انتخاب کریں' : 'Choose your academic section to start the quiz'}</p>
          <div className="section-chips">
            {SECTIONS.map((s) => (
              <Button
                key={s.value}
                onClick={() => startQuiz(s.value)}
                className={`quiz-btn ${section === s.value ? 'selected' : ''}`}
              >
                {s.label}
              </Button>
            ))}
          </div>
        </div>
      </Card>
    );
  }

  if (phase === 'quiz') {
    const q = quizData.questions[currentQuestion];
    const answered = answers[currentQuestion] !== undefined;
    const timeStr = formatTime(timeLeft);

    return (
      <div className="quiz-active">
        <div className="quiz-header">
          <div className="quiz-progress">
            <span>{currentQuestion + 1} / {quizData.questions.length}</span>
            <Badge tone={timeLeft < 60 ? 'red' : 'amber'}>{timeStr}</Badge>
          </div>
          <div className="quiz-title">{tr(quizData.title)}</div>
        </div>

        <Card>
          <div className="question-card">
            <p className="question-text">{tr(q.q)}</p>
            <div className="options-grid">
              {q.options.map((opt, idx) => (
                <Button
                  key={idx}
                  variant={answered ? (answers[currentQuestion] === idx ? (idx === q.answer ? 'green' : 'danger') : 'ghost') : 'primary'}
                  onClick={() => !answered && handleAnswer(currentQuestion, idx)}
                  className="quiz-option"
                >
                  {opt}
                </Button>
              ))}
            </div>
          </div>
        </Card>

        <div className="quiz-nav">
          <Button
            variant="ghost"
            size="sm"
            onClick={prevQuestion}
            disabled={currentQuestion === 0}
          >
            <Icon name="chevronLeft" size={14} /> {lang === 'ur' ? 'پچھلا' : 'Previous'}
          </Button>
          <Button
            onClick={() => (currentQuestion < quizData.questions.length - 1 ? nextQuestion() : submitQuiz())}
            className="quiz-submit-btn"
          >
            {currentQuestion < quizData.questions.length - 1
              ? lang === 'ur' ? 'اگلا' : 'Next'
              : lang === 'ur' ? 'جمع کرائیں اور اسکور دیکھیں' : 'Submit & View Score'}
          </Button>
        </div>
      </div>
    );
  }

  // Results phase
  const questions = quizData.questions;
  let correct = 0;
  questions.forEach((q, idx) => {
    if (answers[idx] === q.answer) correct += 1;
  });
  const score = Math.round((correct / questions.length) * 100);
  const grade = score >= 90 ? 'A+' : score >= 80 ? 'A' : score >= 70 ? 'B' : score >= 60 ? 'C' : 'D';

  return (
    <Card className="quiz-results">
      <div className="quiz-result-content">
        <div className="score-circle">
          <span className="score-value">{score}%</span>
          <span className="score-label">{lang === 'ur' ? 'اسکور' : 'Score'}</span>
        </div>
        <Badge tone="purple" className="grade-badge">Grade: {grade}</Badge>
        <p className="result-detail">
          {correct} / {questions.length} {lang === 'ur' ? 'درست جوابات' : 'correct answers'}
        </p>
        <p className="result-time">
          {lang === 'ur' ? 'لگتا وقت' : 'Time taken'}: {formatTime(300 - timeLeft)}
        </p>

        <div className="review-section">
          <h3>{lang === 'ur' ? 'جائزہ' : 'Review'}</h3>
          {questions.map((q, idx) => (
            <div key={idx} className="review-item">
              <strong>{idx + 1}. {tr(q.q)}</strong>
              <div className={`review-answer ${answers[idx] === q.answer ? 'correct' : 'incorrect'}`}>
                {answers[idx] !== undefined
                  ? `Your answer: ${q.options[answers[idx]] || '—'} ${answers[idx] === q.answer ? '✓' : '✗'}`
                  : lang === 'ur' ? 'جواب نہیں دیا گیا' : 'Not answered'}
              </div>
              <div className="review-correct">
                {lang === 'ur' ? 'درست جواب:' : 'Correct answer:'} {q.options[q.answer]}
              </div>
            </div>
          ))}
        </div>

        <div className="quiz-actions">
          <Button onClick={() => { setPhase('select'); setQuizData(null); }} variant="ghost">
            {lang === 'ur' ? 'نیا کوئز' : 'New Quiz'}
          </Button>
          <Button onClick={() => { setPhase('select'); setQuizData(null); startQuiz(section); }}>
            {lang === 'ur' ? 'دوبارہ کوشش کریں' : 'Retry'}
          </Button>
        </div>
      </div>
    </Card>
  );
}
