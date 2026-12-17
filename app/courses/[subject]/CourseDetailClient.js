'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useApp } from '../../../components/AppProvider';
import Icon from '../../../components/Icons';
import { SubjectArtwork } from '../../../components/Illustrations';
import { Badge, Button, Card, Modal, ProgressBar } from '../../../components/ui';
import { COURSES } from '@/lib/schoolData';

export default function CourseDetailClient({ slug }) {
  const { lang, tr, showToast } = useApp();
  const course = COURSES.find((c) => c.slug === slug) || COURSES[0];

  const [completedMap, setCompletedMap] = useState(() => {
    const map = {};
    (course.modules || []).forEach((m, i) => {
      map[i] = Boolean(m.done);
    });
    return map;
  });
  const [previewMod, setPreviewMod] = useState(null);

  const modules = course.modules || [];
  const doneCount = modules.filter((_, i) => completedMap[i]).length;
  const pct = modules.length ? Math.round((doneCount / modules.length) * 100) : 0;

  const toggleModule = (idx) => {
    setCompletedMap((prev) => {
      const next = { ...prev, [idx]: !prev[idx] };
      showToast(
        next[idx]
          ? lang === 'ur' ? 'سبق مکمل نشان زد ہو گیا!' : 'Lesson marked complete!'
          : lang === 'ur' ? 'سبق نامکمل نشان زد ہو گیا' : 'Lesson marked incomplete'
      );
      return next;
    });
  };

  return (
    <div className="container page">
      <div className="auth-wrap" style={{ maxWidth: 820 }}>
        <Card>
          <div className="card-head" style={{ alignItems: 'flex-start' }}>
            <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
              <span className={`icon-tile ${course.tile}`} style={{ width: 68, height: 68 }}>
                <SubjectArtwork slug={course.slug} size={34} />
              </span>
              <div>
                <div className="actions-row" style={{ marginBottom: 6 }}>
                  <Badge tone="purple">{tr(course.levelLabel)}</Badge>
                  <Badge tone="neutral">{course.teacher}</Badge>
                </div>
                <h1 style={{ fontSize: '1.75rem' }}>{tr(course.name)}</h1>
                <p>{tr(course.desc)}</p>
              </div>
            </div>
            <Link href="/courses" className="btn btn-ghost btn-sm">
              {lang === 'ur' ? 'تمام کورسز' : 'All Courses'}
            </Link>
          </div>

          <div
            className="grid grid-3"
            style={{
              background: 'var(--lavender)',
              padding: '14px 18px',
              borderRadius: 16,
              margin: '16px 0',
            }}
          >
            <div>
              <small style={{ color: 'var(--muted)' }}>{lang === 'ur' ? 'ابواب' : 'Chapters'}</small>
              <strong style={{ display: 'block', fontSize: '1.2rem' }} className="num">
                {course.chapters}
              </strong>
            </div>
            <div>
              <small style={{ color: 'var(--muted)' }}>{lang === 'ur' ? 'لیکچرز' : 'Lectures'}</small>
              <strong style={{ display: 'block', fontSize: '1.2rem' }} className="num">
                {course.lectures}
              </strong>
            </div>
            <div>
              <small style={{ color: 'var(--muted)' }}>{lang === 'ur' ? 'کوئزز' : 'Quizzes'}</small>
              <strong style={{ display: 'block', fontSize: '1.2rem' }} className="num">
                {course.quizzes}
              </strong>
            </div>
          </div>

          <ProgressBar
            value={pct}
            label={lang === 'ur' ? 'میری کورس پیشرفت' : 'Module Completion Progress'}
          />

          <h2 style={{ fontSize: '1.15rem', margin: '22px 0 12px' }}>
            {lang === 'ur' ? 'اسباق اور مواد' : 'Course Syllabus & Modules'}
          </h2>
          <div className="list-stack">
            {modules.map((m, idx) => {
              const isDone = Boolean(completedMap[idx]);
              return (
                <div key={idx} className="row-item">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span className={`icon-tile ${isDone ? 'tile-green' : 'tile-purple'}`} style={{ width: 42, height: 42 }}>
                      <Icon
                        name={m.type === 'video' ? 'video' : m.type === 'quiz' ? 'clipboard' : 'fileText'}
                        size={18}
                      />
                    </span>
                    <div>
                      <strong>{tr(m.title)}</strong>
                      <small>
                        {m.duration} • {m.type === 'video' ? (lang === 'ur' ? 'ویڈیو' : 'VIDEO') : m.type === 'quiz' ? (lang === 'ur' ? 'کوئز' : 'QUIZ') : (lang === 'ur' ? 'مطالعہ' : 'READING')}
                      </small>
                    </div>
                  </div>
                  <div className="actions-row">
                    <Button variant="ghost" size="sm" onClick={() => setPreviewMod({ ...m, idx })}>
                      <Icon name="play" size={14} /> {lang === 'ur' ? 'کھولیں' : 'Open'}
                    </Button>
                    <Button
                      variant={isDone ? 'green' : 'primary'}
                      size="sm"
                      onClick={() => toggleModule(idx)}
                    >
                      <Icon name="check" size={14} />
                      {isDone
                        ? lang === 'ur' ? 'مکمل' : 'Completed'
                        : lang === 'ur' ? 'مکمل کریں' : 'Mark Done'}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="actions-row" style={{ marginTop: 22 }}>
            <Link href={`/quiz?section=${course.level}`} className="btn">
              <Icon name="clipboard" size={16} />
              {lang === 'ur' ? 'باب کا کوئز شروع کریں' : 'Start Practice Quiz'}
            </Link>
            <Link href="/student/middle" className="btn btn-ghost">
              {lang === 'ur' ? 'طالب علم پورٹل' : 'Student Portal'}
            </Link>
          </div>
        </Card>
      </div>

      <Modal
        open={Boolean(previewMod)}
        onClose={() => setPreviewMod(null)}
        title={previewMod ? tr(previewMod.title) : ''}
      >
        {previewMod && (
          <div>
            <div
              style={{
                background: 'linear-gradient(135deg, var(--navy), var(--navy-2))',
                color: 'var(--on-dark)',
                borderRadius: 16,
                padding: '32px 22px',
                textAlign: 'center',
                marginBottom: 16,
              }}
            >
              <Icon name={previewMod.type === 'video' ? 'video' : 'fileText'} size={36} />
              <p style={{ color: 'var(--on-dark)', marginTop: 10, fontWeight: 600 }}>
                {tr(previewMod.title)}
              </p>
              <small style={{ color: 'var(--purple-light)' }}>
                {course.teacher} • {previewMod.duration}
              </small>
            </div>
            <p style={{ marginBottom: 16 }}>
              {lang === 'ur'
                ? 'اس انٹرایکٹو سبق میں اہم تصورات، مثالیں اور مشقی سوالات شامل ہیں۔ مکمل کرنے کے بعد نیچے بٹن دبائیں۔'
                : 'Interactive lesson summary, key definitions, and worked examples prepared for BrightPath students.'}
            </p>
            <div className="actions-row" style={{ justifyContent: 'flex-end' }}>
              <Button variant="ghost" onClick={() => setPreviewMod(null)}>
                {lang === 'ur' ? 'بند کریں' : 'Close'}
              </Button>
              <Button
                onClick={() => {
                  if (!completedMap[previewMod.idx]) toggleModule(previewMod.idx);
                  setPreviewMod(null);
                }}
              >
                {lang === 'ur' ? 'مکمل قرار دیں' : 'Mark Complete & Close'}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
