'use client';
import Link from 'next/link';
import { useApp } from '../../../components/AppProvider';
import Icon from '../../../components/Icons';
import { SubjectArtwork } from '../../../components/Illustrations';
import { Badge, Card } from '../../../components/ui';
import { COURSES } from '@/lib/schoolData';

export default function CourseDetailClient({ slug }) {
  const { lang, tr } = useApp();
  const course = COURSES.find((c) => c.slug === slug) || COURSES[0];

  const modules = course.modules || [];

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

          <h2 style={{ fontSize: '1.15rem', margin: '22px 0 12px' }}>
            {lang === 'ur' ? 'اسباق اور مواد' : 'Course Syllabus & Modules'}
          </h2>
          <div className="list-stack">
            {modules.map((m, idx) => (
                <div key={idx} className="row-item">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span className="icon-tile tile-purple" style={{ width: 42, height: 42 }}>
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
                </div>
            ))}
          </div>

          <div className="actions-row" style={{ marginTop: 22 }}>
            <Link href="/portals" className="btn">
              {lang === 'ur' ? 'کلاس پورٹل کھولیں' : 'Open Your Class Portal'}
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
