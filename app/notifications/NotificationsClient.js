'use client';
import { useEffect, useMemo, useState } from 'react';
import { useApp } from '../../components/AppProvider';
import Icon from '../../components/Icons';
import { Panel, PortalHero, StatTile } from '../../components/Portal';
import { Badge, Button, FilterChips } from '../../components/ui';

const DEMO_NOTIFICATIONS = [
  {
    id: 'n1',
    type: 'exam',
    title: 'Annual Exam 2026 schedule published',
    title_ur: 'سالانہ امتحانات 2026 کی ڈیٹ شیٹ جاری ہو گئی',
    body: 'Download the complete date sheet for Play Group to Class 10 from the notices board.',
    body_ur: 'پلے گروپ سے جماعت 10 تک مکمل ڈیٹ شیٹ اعلانات بورڈ سے حاصل کریں۔',
    read: false,
    created_at: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
  },
  {
    id: 'n2',
    type: 'homework',
    title: 'Class 4-A attendance marked (96%)',
    title_ur: 'جماعت 4-A کی حاضری مکمل ہو گئی (96%)',
    body: 'Daily register submitted by Ms. Hina Tariq.',
    body_ur: 'روزانہ رجسٹر محترمہ حنا طارق نے جمع کر دیا۔',
    read: false,
    created_at: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'n3',
    type: 'fee',
    title: 'Fee receipt INV-2026-01 verified',
    title_ur: 'فیس رسید INV-2026-01 کی تصدیق ہو گئی',
    body: 'Your December payment has been recorded by the accounts office.',
    body_ur: 'آپ کی دسمبر کی ادائیگی اکاؤنٹس آفس میں درج ہو گئی ہے۔',
    read: true,
    created_at: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
  },
];

const TYPE_TONE = {
  homework: 'blue',
  fee: 'amber',
  exam: 'purple',
  message: 'green',
  system: 'neutral',
  info: 'neutral',
  success: 'green',
  warning: 'amber',
  error: 'red',
};

const TYPE_ICON = {
  homework: 'clipboard',
  fee: 'wallet',
  exam: 'chart',
  message: 'mail',
  success: 'checkCircle',
  warning: 'bell',
  error: 'bell',
  info: 'bell',
  system: 'bell',
};

function timeAgo(iso, lang) {
  if (!iso) return '';
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.max(0, Math.round(diff / 60000));
  if (mins < 1) return lang === 'ur' ? 'ابھی' : 'just now';
  if (mins < 60) return lang === 'ur' ? `${mins} منٹ پہلے` : `${mins}m ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return lang === 'ur' ? `${hours} گھنٹے پہلے` : `${hours}h ago`;
  const days = Math.round(hours / 24);
  return lang === 'ur' ? `${days} دن پہلے` : `${days}d ago`;
}

export default function NotificationsClient() {
  const { lang, showToast } = useApp();
  const ur = lang === 'ur';
  const [items, setItems] = useState(DEMO_NOTIFICATIONS);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch('/api/notifications', { cache: 'no-store' });
        if (!res.ok) return;
        const data = await res.json();
        if (!cancelled && Array.isArray(data.notifications) && data.notifications.length > 0) {
          setItems(data.notifications);
        }
      } catch {
        // Signed out or offline: keep the demo inbox.
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const unreadCount = items.filter((n) => !n.read).length;
  const readCount = items.length - unreadCount;

  const filtered = useMemo(
    () =>
      items.filter((n) => {
        if (filter === 'unread') return !n.read;
        if (filter === 'read') return n.read;
        return true;
      }),
    [items, filter]
  );

  const markAll = async () => {
    setLoading(true);
    setItems((prev) => prev.map((n) => ({ ...n, read: true })));
    await fetch('/api/notifications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ all: true }),
    }).catch(() => {});
    setLoading(false);
    showToast(ur ? 'تمام اطلاعات پڑھی ہوئی نشان زد ہو گئیں' : 'All notifications marked as read');
  };

  const markOne = async (id) => {
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    await fetch('/api/notifications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ids: [id] }),
    }).catch(() => {});
  };

  return (
    <div className="container page">
      <PortalHero
        eyebrow={ur ? 'ان باکس · سیشن 2026' : 'Inbox · Session 2026'}
        title={ur ? 'اطلاعات' : 'Notifications'}
        subtitle={
          ur
            ? 'فیس، نتائج، حاضری اور کوئز کے بارے میں تازہ ترین اطلاعیں ایک ہی جگہ۔'
            : 'Fee receipts, results, attendance and quiz updates — everything the school has sent you.'
        }
        chips={[
          { icon: 'bell', label: `${unreadCount} ${ur ? 'نہ پڑھی' : 'unread'}`, gold: unreadCount > 0 },
          { icon: 'checkCircle', label: `${readCount} ${ur ? 'پڑھی گئی' : 'read'}` },
        ]}
        actions={
          <Button onClick={markAll} disabled={loading || unreadCount === 0}>
            <Icon name="checkCircle" size={16} />
            {ur ? 'سب پڑھی ہوئی نشان زد کریں' : 'Mark all as read'}
          </Button>
        }
        monogram="N"
      />

      <div className="portal-stats">
        <StatTile icon="bell" label={ur ? 'کل اطلاعات' : 'Total'} value={items.length} note={ur ? 'اس سیشن میں' : 'this session'} />
        <StatTile tone="rose" icon="mail" label={ur ? 'نہ پڑھی گئی' : 'Unread'} value={unreadCount} note={ur ? 'توجہ درکار' : 'needs attention'} />
        <StatTile tone="green" icon="checkCircle" label={ur ? 'پڑھی گئی' : 'Read'} value={readCount} note={ur ? 'مکمل' : 'all caught up'} />
      </div>

      <Panel
        eyebrow={ur ? 'ان باکس' : 'Inbox'}
        title={ur ? 'تازہ ترین اطلاعات' : 'Latest updates'}
        action={
          <FilterChips
            items={[
              { value: 'all', label: ur ? 'تمام' : 'All' },
              { value: 'unread', label: ur ? 'نہ پڑھی' : 'Unread' },
              { value: 'read', label: ur ? 'پڑھی گئی' : 'Read' },
            ]}
            active={filter}
            onSelect={setFilter}
            ariaLabel="Filter notifications"
          />
        }
      >
        {filtered.length === 0 ? (
          <div className="portal-soft" style={{ textAlign: 'center', padding: '34px 20px' }}>
            <Icon name="checkCircle" size={26} />
            <p style={{ margin: '8px 0 0', color: 'var(--muted)' }}>
              {ur ? 'کوئی اطلاع موجود نہیں' : 'Nothing here right now.'}
            </p>
          </div>
        ) : (
          <div className="portal-list">
            {filtered.map((n) => {
              const title = ur ? n.title_ur || n.title : n.title;
              const body = ur ? n.body_ur || n.body : n.body;
              const tone = TYPE_TONE[n.type] || 'neutral';
              return (
                <div key={n.id} className={`portal-row ${!n.read ? 'is-unread' : ''}`} style={{ alignItems: 'flex-start' }}>
                  <span className={`pr-mark ${tone === 'neutral' ? '' : tone}`} aria-hidden="true">
                    <Icon name={TYPE_ICON[n.type] || 'bell'} size={17} />
                  </span>
                  <div className="pr-body">
                    <span className="pr-title">{title}</span>
                    {body && (
                      <p style={{ margin: '4px 0 6px', color: 'var(--muted)', fontSize: '0.84rem' }}>{body}</p>
                    )}
                    <span className="pr-meta">
                      <Badge tone={tone} size="sm">
                        {(n.type || 'info').charAt(0).toUpperCase() + (n.type || 'info').slice(1)}
                      </Badge>
                      <span>{timeAgo(n.created_at, lang)}</span>
                    </span>
                  </div>
                  {!n.read && (
                    <div className="pr-action">
                      <Button size="sm" variant="ghost" onClick={() => markOne(n.id)}>
                        {ur ? 'پڑھا' : 'Mark read'}
                      </Button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </Panel>
    </div>
  );
}
