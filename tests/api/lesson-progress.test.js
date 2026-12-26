import { describe, it, expect, vi, beforeEach } from 'vitest';

const mockState = vi.hoisted(() => ({
  profile: null,
  rows: [
    { id: 'lp-1', student_id: 'stu-1', lesson_id: 'les-1', course_id: 'crs-1', completed: true },
    { id: 'lp-2', student_id: 'stu-1', lesson_id: 'les-2', course_id: 'crs-1', completed: false },
  ],
}));

vi.mock('@/lib/auth', () => ({
  getCurrentProfile: vi.fn(async () => mockState.profile),
}));

vi.mock('@/lib/audit', () => ({
  logAudit: vi.fn(async () => {}),
}));

vi.mock('@/lib/supabase/admin', () => ({
  supabaseAdmin: () => ({
    from: () => ({
      select: () => ({
        eq: (_col, val) => {
          const filtered = mockState.rows.filter((r) => r.student_id === val);
          return {
            eq: (_col2, val2) => Promise.resolve({ data: filtered.filter((r) => r.course_id === val2), error: null }),
            then: (resolve) => resolve({ data: filtered, error: null }),
          };
        },
      }),
      upsert: (payload) => ({
        select: () => ({
          single: async () => {
            const idx = mockState.rows.findIndex(
              (r) => r.student_id === payload.student_id && r.lesson_id === payload.lesson_id
            );
            if (idx >= 0) {
              mockState.rows[idx] = { ...mockState.rows[idx], ...payload };
              return { data: mockState.rows[idx], error: null };
            }
            const created = { id: `lp-${mockState.rows.length + 1}`, ...payload };
            mockState.rows.push(created);
            return { data: created, error: null };
          },
        }),
      }),
    }),
  }),
}));

import { GET, POST } from '@/app/api/lessons/progress/route';

describe('Lesson Progress API (/api/lessons/progress)', () => {
  beforeEach(() => {
    mockState.profile = null;
  });

  it('requires authentication on GET and POST', async () => {
    expect((await GET(new Request('http://localhost/api/lessons/progress'))).status).toBe(401);
    expect(
      (
        await POST(
          new Request('http://localhost/api/lessons/progress', {
            method: 'POST',
            body: JSON.stringify({ lessonId: 'les-1' }),
          })
        )
      ).status
    ).toBe(401);
  });

  it('returns progress summary for authenticated student', async () => {
    mockState.profile = { id: 'stu-1', role: 'student' };
    const res = await GET(new Request('http://localhost/api/lessons/progress'));
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.summary).toEqual({ completedCount: 1, totalCount: 2, percentage: 50 });
  });

  it('validates missing lessonId on POST', async () => {
    mockState.profile = { id: 'stu-1', role: 'student' };
    const res = await POST(
      new Request('http://localhost/api/lessons/progress', {
        method: 'POST',
        body: JSON.stringify({}),
      })
    );
    expect(res.status).toBe(400);
  });

  it('marks a lesson complete on POST', async () => {
    mockState.profile = { id: 'stu-1', role: 'student' };
    const res = await POST(
      new Request('http://localhost/api/lessons/progress', {
        method: 'POST',
        body: JSON.stringify({ lessonId: 'les-2', courseId: 'crs-1', completed: true }),
      })
    );
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.progress.completed).toBe(true);
  });
});
