'use client';

import { useEffect, useState } from 'react';

export default function LessonProgressWidget({ lessons = [], courseId = null, studentId = null }) {
  const [completedIds, setCompletedIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (studentId) params.set('studentId', studentId);
        if (courseId) params.set('courseId', courseId);
        const res = await fetch(`/api/lessons/progress?${params.toString()}`);
        if (!res.ok) return;
        const data = await res.json();
        if (active) {
          const ids = new Set((data.progress || []).filter((p) => p.completed).map((p) => p.lesson_id));
          setCompletedIds(ids);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [courseId, studentId]);

  async function toggleLesson(lessonId) {
    const nextCompleted = !completedIds.has(lessonId);
    setSavingId(lessonId);
    try {
      const res = await fetch('/api/lessons/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lessonId, courseId, completed: nextCompleted }),
      });
      if (res.ok) {
        setCompletedIds((prev) => {
          const next = new Set(prev);
          if (nextCompleted) next.add(lessonId);
          else next.delete(lessonId);
          return next;
        });
      }
    } finally {
      setSavingId(null);
    }
  }

  const total = lessons.length;
  const done = lessons.filter((l) => completedIds.has(l.id)).length;
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-900">Lesson Progress</h3>
        <span className="text-xs font-medium text-indigo-600">
          {done}/{total} ({pct}%)
        </span>
      </div>
      <div className="mb-4 h-2 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-indigo-600 transition-all"
          style={{ width: `${pct}%` }}
        />
      </div>
      {loading ? (
        <p className="text-xs text-slate-500">Loading progress...</p>
      ) : lessons.length === 0 ? (
        <p className="text-xs text-slate-500">No lessons available.</p>
      ) : (
        <ul className="space-y-2">
          {lessons.map((lesson) => {
            const isDone = completedIds.has(lesson.id);
            return (
              <li
                key={lesson.id}
                className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2 text-sm"
              >
                <span className={isDone ? 'text-slate-500 line-through' : 'text-slate-800'}>
                  {lesson.title}
                </span>
                <button
                  type="button"
                  disabled={savingId === lesson.id}
                  onClick={() => toggleLesson(lesson.id)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                    isDone
                      ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {isDone ? 'Completed' : 'Mark Complete'}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
