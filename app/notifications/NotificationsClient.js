'use client';
import { useEffect, useMemo, useState } from 'react';
import { useApp } from '../../components/AppProvider';
import Icon from '../../components/Icons';
import { Panel, PortalHero, StatTile } from '../../components/Portal';
import { Badge, Button, FilterChips } from '../../components/ui';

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

const TYPE_LABELS_UR = {
  homework: 'ہوم ورک',
  fee: 'فیس',
  exam: 'امتحان',
  message: 'پیغام',
  system: 'سسٹم',
  info: 'اطلاع',
  success: 'کامیابی',
  warning: 'انتباہ',
  error: 'خرابی',
};

function typeLabel(type, ur) {
  const key = type || 'info';
  if (ur) return TYPE_LABELS_UR[key] || 'اطلاع';
  return key.charAt(0).toUpperCase() + key.slice(1);
}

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
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch('/api/notifications', { cache: 'no-store' });
        if (!res.ok) throw new Error('load failed');
        const data = await res.json();
        if (!cancelled) {
          setItems(Array.isArray(data.notifications) ? data.notifications : []);
          setLoadError(false);
        }
      } catch {
        if (!cancelled) {
          setItems([]);
          setLoadError(true);
        }
      } finally {
        if (!cancelled) setLoading(false);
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
    try {
      const res = await fetch('/api/notifications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ all: true }),
      });
      if (!res.ok) throw new Error('update failed');
      setItems((prev) => prev.map((n) => ({ ...n, read: true })));
      showToast(ur ? 'تمام اطلاعات پڑھی ہوئی نشان زد ہو گئیں' : 'All notifications marked as read');
    } catch {
      showToast(ur ? 'اطلاعات اپ ڈیٹ نہیں ہو سکیں' : 'Notifications could not be updated');
    } finally {
      setLoading(false);
    }
  };

  const markOne = async (id) => {
    try {
      const res = await fetch('/api/notifications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: [id] }),
      });
      if (!res.ok) throw new Error('update failed');
      setItems((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    } catch {
      showToast(ur ? 'اطلاع کو پڑھا ہوا نشان زد نہیں کیا جا سکا' : 'Notification could not be marked as read');
    }
  };

  return (
    <div className="container page">
      <PortalHero
        eyebrow={ur ? 'ان باکس' : 'Inbox'}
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
        <StatTile icon="bell" label={ur ? 'کل اطلاعات' : 'Total'} value={items.length} note={ur ? 'کل اطلاعات' : 'all notifications'} />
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
            ariaLabel={ur ? 'اطلاعات فلٹر کریں' : 'Filter notifications'}
          />
        }
      >
        {loading ? (
          <div className="portal-soft" style={{ textAlign: 'center', padding: '34px 20px' }}>
            <p style={{ margin: 0, color: 'var(--muted)' }}>{ur ? 'اطلاعات لوڈ ہو رہی ہیں…' : 'Loading notifications…'}</p>
          </div>
        ) : loadError ? (
          <div className="portal-soft" role="alert" style={{ textAlign: 'center', padding: '34px 20px' }}>
            <p style={{ margin: 0, color: 'var(--muted)' }}>
              {ur ? 'اطلاعات لوڈ نہیں ہو سکیں۔ صفحہ ری فریش کریں۔' : 'Notifications could not be loaded. Please refresh the page.'}
            </p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="portal-soft" style={{ textAlign: 'center', padding: '34px 20px' }}>
            <Icon name="checkCircle" size={26} />
            <p style={{ margin: '8px 0 0', color: 'var(--muted)' }}>
              {filter !== 'all' && items.length > 0
                ? (ur ? 'اس فلٹر کے مطابق کوئی اطلاع نہیں' : 'No notifications match this filter.')
                : (ur ? 'ابھی کوئی اطلاع نہیں آئی' : 'You have no notifications yet.')}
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
                        {typeLabel(n.type, ur)}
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
