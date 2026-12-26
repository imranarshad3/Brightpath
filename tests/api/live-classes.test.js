import { describe, it, expect, vi, beforeEach } from 'vitest';

const mockState = vi.hoisted(() => ({
  profile: null,
  rows: [
    {
      id: 'lc-1',
      title: 'Morning Math',
      subject: 'Mathematics',
      section: 'primary',
      provider: 'meet',
      meeting_url: 'https://meet.google.com/abc-defg-hij',
      scheduled_at: '2026-12-28T09:00:00Z',
      duration_min: 45,
      status: 'scheduled',
      teacher_id: 'tch-1',
      teacher_name: 'Ms. Ayesha',
    },
  ],
}));

vi.mock('@/lib/auth', () => ({
  getCurrentProfile: vi.fn(async () => mockState.profile),
  sectionKey: (v) => (v ? String(v).toLowerCase() : null),
}));

vi.mock('@/lib/audit', () => ({
  logAudit: vi.fn(async () => {}),
}));

vi.mock('@/lib/supabase/admin', () => ({
  supabaseAdmin: () => ({
    from: () => ({
      select: () => ({
        order: async () => ({ data: mockState.rows, error: null }),
        eq: () => ({
          order: async () => ({ data: mockState.rows, error: null }),
        }),
      }),
      insert: (payload) => ({
        select: () => ({
          single: async () => {
            const created = { id: `lc-${mockState.rows.length + 1}`, ...payload };
            mockState.rows.push(created);
            return { data: created, error: null };
          },
        }),
      }),
      update: (updates) => ({
        eq: (_col, id) => ({
          select: () => ({
            single: async () => {
              const idx = mockState.rows.findIndex((r) => r.id === id);
              mockState.rows[idx] = { ...mockState.rows[idx], ...updates };
              return { data: mockState.rows[idx], error: null };
            },
          }),
        }),
      }),
      delete: () => ({
        eq: async (_col, id) => {
          mockState.rows = mockState.rows.filter((r) => r.id !== id);
          return { error: null };
        },
      }),
    }),
  }),
}));

import { GET, POST, PATCH, DELETE } from '@/app/api/live-classes/route';

describe('Live Classes API (/api/live-classes)', () => {
  beforeEach(() => {
    mockState.profile = null;
  });

  it('requires authentication on GET', async () => {
    const res = await GET(new Request('http://localhost/api/live-classes'));
    expect(res.status).toBe(401);
  });

  it('forbids students from creating live classes', async () => {
    mockState.profile = { id: 'stu-1', role: 'student', section: 'primary' };
    const res = await POST(
      new Request('http://localhost/api/live-classes', {
        method: 'POST',
        body: JSON.stringify({
          title: 'Test',
          subject: 'Math',
          meetingUrl: 'https://meet.google.com/xyz',
          scheduledAt: '2026-12-29T10:00:00Z',
        }),
      })
    );
    expect(res.status).toBe(403);
  });

  it('validates meeting URL on POST', async () => {
    mockState.profile = { id: 'tch-1', role: 'teacher', full_name: 'Ms. Ayesha' };
    const res = await POST(
      new Request('http://localhost/api/live-classes', {
        method: 'POST',
        body: JSON.stringify({
          title: 'Test',
          subject: 'Math',
          meetingUrl: 'not-a-url',
          scheduledAt: '2026-12-29T10:00:00Z',
        }),
      })
    );
    expect(res.status).toBe(400);
  });

  it('allows teacher to create, start, and delete a live class', async () => {
    mockState.profile = { id: 'tch-1', role: 'teacher', full_name: 'Ms. Ayesha' };
    const createRes = await POST(
      new Request('http://localhost/api/live-classes', {
        method: 'POST',
        body: JSON.stringify({
          title: 'Physics Lab',
          subject: 'Physics',
          section: 'secondary',
          provider: 'zoom',
          meetingUrl: 'https://zoom.us/j/123456',
          scheduledAt: '2026-12-29T10:00:00Z',
        }),
      })
    );
    expect(createRes.status).toBe(201);
    const { liveClass } = await createRes.json();
    expect(liveClass.status).toBe('scheduled');

    const patchRes = await PATCH(
      new Request('http://localhost/api/live-classes', {
        method: 'PATCH',
        body: JSON.stringify({ id: liveClass.id, status: 'live' }),
      })
    );
    expect(patchRes.status).toBe(200);
    const patched = await patchRes.json();
    expect(patched.liveClass.status).toBe('live');

    const delRes = await DELETE(new Request(`http://localhost/api/live-classes?id=${liveClass.id}`, { method: 'DELETE' }));
    expect(delRes.status).toBe(200);
  });
});
