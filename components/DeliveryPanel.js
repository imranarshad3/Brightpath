'use client';
import { useState } from 'react';
import { useApp } from './AppProvider';
import { Badge, Button, Card, FilterChips, Table } from './ui';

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

const CHANNELS = ['email', 'whatsapp', 'push'];
const STATUS_TONES = { sent: 'green', failed: 'red', skipped: 'amber' };

export default function DeliveryPanel({ initialDeliveries = [], initialProviders = null }) {
  const { lang } = useApp();
  const ur = lang === 'ur';
  const [deliveries, setDeliveries] = useState(initialDeliveries || []);
  const [providers, setProviders] = useState(initialProviders);
  const [status, setStatus] = useState('all');
  const [channel, setChannel] = useState('all');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const load = async (nextStatus = status, nextChannel = channel) => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams({ limit: '100' });
      if (nextStatus !== 'all') params.set('status', nextStatus);
      if (nextChannel !== 'all') params.set('channel', nextChannel);
      const res = await fetch(`/api/notifications/deliveries?${params.toString()}`, { cache: 'no-store' });
      if (!res.ok) throw new Error('load_failed');
      const payload = await res.json();
      setDeliveries(Array.isArray(payload.deliveries) ? payload.deliveries : []);
      setProviders(payload.providers || null);
    } catch {
      setError(ur ? 'ڈیلیوری لاگ لوڈ نہیں ہو سکا۔' : 'Delivery logs could not be loaded.');
    } finally {
      setLoading(false);
    }
  };

  const channels = providers
    ? {
        email: Boolean(providers.email),
        whatsapp: Boolean(providers.whatsapp),
        push: Boolean(providers.push),
      }
    : null;

  const filtered = deliveries.filter(
    (d) => (status === 'all' || d.status === status) && (channel === 'all' || d.channel === channel)
  );

  const columns = [
    {
      key: 'created_at',
      label: ur ? 'وقت' : 'Time',
      render: (r) => <span className="num">{formatDateTime(r.created_at, lang)}</span>,
    },
    {
      key: 'channel',
      label: ur ? 'چینل' : 'Channel',
      render: (r) => <Badge tone="blue">{(r.channel || '').toUpperCase()}</Badge>,
    },
    {
      key: 'status',
      label: ur ? 'حالت' : 'Status',
      render: (r) => <Badge tone={STATUS_TONES[r.status] || 'neutral'}>{r.status || 'unknown'}</Badge>,
    },
    {
      key: 'user',
      label: ur ? 'وصول کنندہ' : 'Recipient',
      render: (r) => (
        <span>
          {r.userName || r.user_id || '—'}
          {r.destination ? (
            <span style={{ display: 'block', color: 'var(--muted)', fontSize: '0.78rem' }}>{r.destination}</span>
          ) : null}
        </span>
      ),
    },
    {
      key: 'notification',
      label: ur ? 'اطلاع' : 'Notification',
      render: (r) => r.notificationTitle || r.notification_id || '—',
    },
    {
      key: 'error',
      label: ur ? 'خرابی' : 'Detail',
      render: (r) => r.error || '—',
    },
  ];

  return (
    <Card>
      <div className="card-head">
        <div>
          <h3>{ur ? 'اطلاعات کی ترسیل' : 'Notification Delivery Log'}</h3>
          <p style={{ color: 'var(--muted)', margin: '4px 0 0', fontSize: '0.85rem' }}>
            {ur
              ? 'ای میل، واٹس ایپ اور پش صرف اس صورت میں بھیجے جاتے ہیں جب ان کے پرووائیڈر ترتیب دیے گئے ہوں۔'
              : 'Email, WhatsApp and push are attempted only when provider credentials are configured; unconfigured channels are not shown as sent.'}
          </p>
        </div>
        <Button size="sm" variant="ghost" onClick={() => load()} disabled={loading}>
          {loading ? (ur ? 'لوڈ ہو رہا ہے…' : 'Loading…') : ur ? 'لاگ تازہ کریں' : 'Refresh Log'}
        </Button>
      </div>

      {channels && (
        <div className="actions-row" style={{ flexWrap: 'wrap', marginBottom: 14 }}>
          {CHANNELS.map((name) => (
            <Badge key={name} tone={channels[name] ? 'green' : 'neutral'}>
              {name}: {channels[name] ? (ur ? 'فعال' : 'Configured') : ur ? 'ترتیب نہیں' : 'Not configured'}
            </Badge>
          ))}
        </div>
      )}

      <div className="toolbar">
        <FilterChips
          items={[
            { value: 'all', label: ur ? 'تمام' : 'All' },
            { value: 'sent', label: ur ? 'بھیجی گئی' : 'Sent' },
            { value: 'failed', label: ur ? 'ناکام' : 'Failed' },
            { value: 'skipped', label: ur ? 'چھوڑی گئی' : 'Skipped' },
          ]}
          active={status}
          onSelect={(value) => {
            setStatus(value);
            load(value, channel);
          }}
          ariaLabel={ur ? 'حالت کے مطابق فلٹر' : 'Filter by delivery status'}
        />
        <FilterChips
          items={[
            { value: 'all', label: ur ? 'تمام چینلز' : 'All Channels' },
            ...CHANNELS.map((c) => ({ value: c, label: c.charAt(0).toUpperCase() + c.slice(1) })),
          ]}
          active={channel}
          onSelect={(value) => {
            setChannel(value);
            load(status, value);
          }}
          ariaLabel={ur ? 'چینل کے مطابق فلٹر' : 'Filter by channel'}
        />
      </div>

      {error && (
        <p className="alert red" role="alert">
          {error}
        </p>
      )}

      {!filtered.length ? (
        <p style={{ color: 'var(--muted)', margin: 0 }}>
          {ur
            ? 'کوئی ترسیلی ریکارڈ موجود نہیں۔ جب کوئی چینل ترتیب دیا جائے گا تو یہاں لاگ دکھائی دے گا۔'
            : 'No delivery attempts logged yet. Once a provider is configured, every attempt appears here with its real status.'}
        </p>
      ) : (
        <Table columns={columns} rows={filtered} />
      )}
    </Card>
  );
}
