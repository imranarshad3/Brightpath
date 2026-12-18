'use client';
import { useState } from 'react';
import { useApp } from './AppProvider';
import { Badge, Button, Card, FormField, Input, Select, Table } from './ui';

function formatDateTime(iso, lang) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleString(lang === 'ur' ? 'ur-PK' : 'en-GB', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function AuditLogPanel({ initialLogs = [] }) {
  const { lang } = useApp();
  const ur = lang === 'ur';
  const [logs, setLogs] = useState(initialLogs || []);
  const [action, setAction] = useState('');
  const [entityType, setEntityType] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams({ limit: '100' });
      if (action.trim()) params.set('action', action.trim());
      if (entityType) params.set('entityType', entityType);
      if (from) params.set('from', new Date(`${from}T00:00:00`).toISOString());
      if (to) params.set('to', new Date(`${to}T23:59:59.999`).toISOString());
      const res = await fetch(`/api/audit-logs?${params.toString()}`, { cache: 'no-store' });
      if (!res.ok) throw new Error('load_failed');
      const payload = await res.json();
      setLogs(Array.isArray(payload.logs) ? payload.logs : []);
    } catch {
      setError(ur ? 'آڈٹ لاگ لوڈ نہیں ہو سکے۔' : 'Audit logs could not be loaded.');
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    {
      key: 'created_at',
      label: ur ? 'وقت' : 'Time',
      render: (r) => <span className="num">{formatDateTime(r.created_at, lang)}</span>,
    },
    {
      key: 'actor',
      label: ur ? 'صارف' : 'Actor',
      render: (r) => (
        <span>
          {r.actorName || r.actor_id || (ur ? 'نظام / مہمان' : 'System / Guest')}
          {r.actor_role ? (
            <span style={{ display: 'block', color: 'var(--muted)', fontSize: '0.78rem' }}>{r.actor_role}</span>
          ) : null}
        </span>
      ),
    },
    { key: 'action', label: ur ? 'عمل' : 'Action', render: (r) => <Badge tone="purple">{r.action}</Badge> },
    {
      key: 'entity',
      label: ur ? 'ریکارڈ' : 'Entity',
      render: (r) => (
        <span>
          {r.entity_type || '—'}
          {r.entity_id ? (
            <span style={{ display: 'block', color: 'var(--muted)', fontSize: '0.78rem' }}>{r.entity_id}</span>
          ) : null}
        </span>
      ),
    },
    { key: 'summary', label: ur ? 'تفصیل' : 'Summary', render: (r) => r.summary || '—' },
  ];

  return (
    <Card>
      <div className="card-head">
        <div>
          <h3>{ur ? 'آڈٹ لاگ' : 'Audit Trail'}</h3>
          <p style={{ color: 'var(--muted)', margin: '4px 0 0', fontSize: '0.85rem' }}>
            {ur
              ? 'اسکول کے اہم انتظامی اقدامات کا ریکارڈ۔'
              : 'Record of important administrative actions across the school.'}
          </p>
        </div>
        <Button size="sm" variant="ghost" onClick={load} disabled={loading}>
          {loading ? (ur ? 'لوڈ ہو رہا ہے…' : 'Loading…') : ur ? 'لاگ لوڈ کریں' : 'Load Logs'}
        </Button>
      </div>

      <div className="grid grid-2" style={{ marginBottom: 12 }}>
        <FormField label={ur ? 'عمل (جیسے profile.updated)' : 'Action (e.g. profile.updated)'} htmlFor="audit-action">
          <Input id="audit-action" value={action} onChange={(e) => setAction(e.target.value)} placeholder="exam.created" />
        </FormField>
        <FormField label={ur ? 'ریکارڈ کی قسم' : 'Entity Type'} htmlFor="audit-entity">
          <Select id="audit-entity" value={entityType} onChange={(e) => setEntityType(e.target.value)}>
            <option value="">{ur ? 'تمام' : 'All'}</option>
            <option value="profile">profile</option>
            <option value="fee">fee</option>
            <option value="attendance">attendance</option>
            <option value="result">result</option>
            <option value="homework">homework</option>
            <option value="exam_schedule">exam_schedule</option>
            <option value="notice">notice</option>
            <option value="message">message</option>
            <option value="admission">admission</option>
          </Select>
        </FormField>
      </div>
      <div className="grid grid-2" style={{ marginBottom: 16 }}>
        <FormField label={ur ? 'سے (تاریخ)' : 'From (date)'} htmlFor="audit-from">
          <Input id="audit-from" type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
        </FormField>
        <FormField label={ur ? 'تک (تاریخ)' : 'To (date)'} htmlFor="audit-to">
          <Input id="audit-to" type="date" value={to} onChange={(e) => setTo(e.target.value)} />
        </FormField>
      </div>

      {error && (
        <p className="alert red" role="alert">
          {error}
        </p>
      )}

      {!logs.length ? (
        <p style={{ color: 'var(--muted)', margin: 0 }}>
          {ur ? 'کوئی آڈٹ ریکارڈ موجود نہیں۔' : 'No audit log entries match yet.'}
        </p>
      ) : (
        <Table columns={columns} rows={logs} />
      )}
    </Card>
  );
}
