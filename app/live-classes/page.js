'use client';

import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { useProfile } from '@/lib/useProfile';

const STAFF_ROLES = new Set(['teacher', 'admin', 'principal']);

export default function LiveClassesPage() {
  const { profile } = useProfile();
  const isStaff = STAFF_ROLES.has(profile?.role);

  const [liveClasses, setLiveClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    title: '',
    subject: '',
    section: 'all',
    provider: 'meet',
    meetingUrl: '',
    scheduledAt: '',
    durationMin: 45,
  });
  const [submitting, setSubmitting] = useState(false);

  async function loadClasses() {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/live-classes');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load live classes');
      setLiveClasses(data.liveClasses || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadClasses();
  }, []);

  async function handleCreate(e) {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const res = await fetch('/api/live-classes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to schedule live class');
      setForm({
        title: '',
        subject: '',
        section: 'all',
        provider: 'meet',
        meetingUrl: '',
        scheduledAt: '',
        durationMin: 45,
      });
      await loadClasses();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleStatus(id, status) {
    try {
      const res = await fetch('/api/live-classes', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status }),
      });
      if (!res.ok) throw new Error('Failed to update status');
      await loadClasses();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    try {
      const res = await fetch(`/api/live-classes?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete live class');
      await loadClasses();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <DashboardLayout title="Live Classes" subtitle="Join or schedule online video sessions">
      <div className="space-y-6">
        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {isStaff && (
          <form onSubmit={handleCreate} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="mb-4 text-base font-semibold text-slate-900">Schedule Live Class</h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <input
                required
                placeholder="Class title (e.g. Algebra Revision)"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                required
                placeholder="Subject (e.g. Mathematics)"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <select
                value={form.section}
                onChange={(e) => setForm({ ...form, section: e.target.value })}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="all">All Sections</option>
                <option value="primary">Primary</option>
                <option value="middle">Middle</option>
                <option value="secondary">Secondary</option>
              </select>
              <select
                value={form.provider}
                onChange={(e) => setForm({ ...form, provider: e.target.value })}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="meet">Google Meet</option>
                <option value="zoom">Zoom</option>
                <option value="jitsi">Jitsi Meet</option>
                <option value="custom">Custom Link</option>
              </select>
              <input
                required
                type="url"
                placeholder="Meeting URL (https://...)"
                value={form.meetingUrl}
                onChange={(e) => setForm({ ...form, meetingUrl: e.target.value })}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                required
                type="datetime-local"
                value={form.scheduledAt}
                onChange={(e) => setForm({ ...form, scheduledAt: e.target.value })}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="mt-4 flex justify-end">
              <button
                type="submit"
                disabled={submitting}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                {submitting ? 'Scheduling...' : 'Schedule Session'}
              </button>
            </div>
          </form>
        )}

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-base font-semibold text-slate-900">Upcoming & Active Sessions</h2>
          {loading ? (
            <p className="text-sm text-slate-500">Loading live classes...</p>
          ) : liveClasses.length === 0 ? (
            <p className="text-sm text-slate-500">No live classes scheduled yet.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {liveClasses.map((item) => (
                <div key={item.id} className="flex flex-wrap items-center justify-between gap-4 py-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-slate-900">{item.title}</span>
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                        {item.subject}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                          item.status === 'live'
                            ? 'bg-emerald-100 text-emerald-700'
                            : item.status === 'ended'
                              ? 'bg-slate-100 text-slate-500'
                              : 'bg-amber-100 text-amber-700'
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      {item.teacher_name} · {item.provider} · {new Date(item.scheduled_at).toLocaleString()} ({item.duration_min} min)
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {item.status !== 'ended' && (
                      <a
                        href={item.meeting_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700"
                      >
                        Join Class
                      </a>
                    )}
                    {isStaff && item.status === 'scheduled' && (
                      <button
                        type="button"
                        onClick={() => handleStatus(item.id, 'live')}
                        className="rounded-lg border border-emerald-300 px-3 py-1.5 text-xs font-medium text-emerald-700 hover:bg-emerald-50"
                      >
                        Start
                      </button>
                    )}
                    {isStaff && item.status === 'live' && (
                      <button
                        type="button"
                        onClick={() => handleStatus(item.id, 'ended')}
                        className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        End
                      </button>
                    )}
                    {isStaff && (
                      <button
                        type="button"
                        onClick={() => handleDelete(item.id)}
                        className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
