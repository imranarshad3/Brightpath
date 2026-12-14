'use client';
import { useEffect, useState } from 'react';
import { useApp } from '../../../components/AppProvider';
import { Card, Button, Badge, FilterChips } from '../../../components/ui';
import Icon from '../../../components/Icons';

export default function NotificationsClient() {
  const { lang, tr, notifications, markNotificationsRead, showToast } = useApp();
  const [filter, setFilter] = useState('all'); // all | unread | read
  const [loading, setLoading] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const readCount = notifications.filter((n) => n.read).length;

  const filtered = notifications.filter((n) => {
    if (filter === 'unread') return !n.read;
    if (filter === 'read') return n.read;
    return true;
  });

  const handleMarkAllRead = async () => {
    setLoading(true);
    await markNotificationsRead();
    setLoading(false);
    showToast(
      lang === 'ur' ? 'تمام اعلانات پڑھے ہوئے نشان زد کر دیے گئے' : 'All notifications marked as read'
    );
  };

  const handleMarkRead = async (id) => {
    setLoading(true);
    await markNotificationsRead([id]);
    setLoading(false);
  };

  const filterChips = [
    { value: 'all', label: lang === 'ur' ? 'تمام' : 'All' },
    { value: 'unread', label: lang === 'ur' ? 'نہ پڑھی گئی' : 'Unread' },
    { value: 'read', label: lang === 'ur' ? 'پڑھی گئی' : 'Read' },
  ];

  const typeColors = {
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

  return (
    <div className="container page notifications-page">
      <div className="page-head">
        <h1>{lang === 'ur' ? 'اطلاعات' : 'Notifications'}</h1>
        <p>
          {lang === 'ur'
            ? 'فیس، نتائج، حاضری اور کوئز کے بارے میں تازہ ترین اطلاعیاں۔'
            : 'Stay updated with fee alerts, results, attendance, quiz notifications, and school announcements.'}
        </p>
      </div>

      <div className="notif-stats">
        <div className="stat-card">
          <div className="stat-value">{notifications.length}</div>
          <div className="stat-label">{lang === 'ur' ? 'کل معلومات' : 'Total Notifications'}</div>
        </div>
        <div className="stat-card">
          <div className="stat-value" style={{ color: 'var(--amber)' }}>
            {unreadCount}
          </div>
          <div className="stat-label">{lang === 'ur' ? 'نہ پڑھی گئی' : 'Unread'}</div>
        </div>
        <div className="stat-card">
          <div className="stat-value" style={{ color: 'var(--green)' }}>
            {readCount}
          </div>
          <div className="stat-label">{lang === 'ur' ? 'پڑھی گئی' : 'Read'}</div>
        </div>
      </div>

      <FilterChips items={filterChips} active={filter} onSelect={setFilter} ariaLabel="Filter notifications" />

      {filtered.length === 0 ? (
        <Card className="empty-notif-card">
          <div className="empty-notif">
            <Icon name="bell" size={48} style={{ opacity: 0.3 }} />
            <h3>{lang === 'ur' ? 'کوئی اطلاع نہیں' : 'No notifications'}</h3>
            <p>{lang === 'ur' ? 'آپ کی تمام सूचनाएं پڑھی جا چکی ہیں۔' : 'You are all caught up!'}</p>
          </div>
        </Card>
      ) : (
        <Card>
          {unreadCount > 0 && (
            <div className="mark-all-banner">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleMarkAllRead}
                disabled={loading}
              >
                {loading && <span className="spinner" aria-hidden="true" />}
                {lang === 'ur' ? 'تمام کو پڑھے ہوئے کے طور پر نشان زد کریں' : 'Mark All as Read'}
              </Button>
            </div>
          )}
          <div className="notif-list">
            {filtered.map((n) => (
              <div
                key={n.id}
                className={`notif-row ${!n.read ? 'unread' : ''}`}
              >
                <span className="notif-bullet" aria-hidden="true" />
                <div className="notif-content">
                  <div className="notif-meta">
                    <Badge tone={typeColors[n.type] || 'neutral'} size="sm">
                      {n.type.charAt(0).toUpperCase() + n.type.slice(1)}
                    </Badge>
                    <span className="notif-time">{n.time || n.created_at || ''}</span>
                  </div>
                  <strong className={!n.read ? 'font-bold' : ''}>{n.title}</strong>
                  <p>{n.body || ''}</p>
                  {n.link && (
                    <a href={n.link} className="notif-link">
                      {lang === 'ur' ? 'تفصیل دیکھیں' : 'View Details'}
                      <Icon name="arrowRight" size={12} style={{ marginLeft: 4 }} />
                    </a>
                  )}
                </div>
                {!n.read && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleMarkRead(n.id)}
                    aria-label={lang === 'ur' ? 'پڑھے ہوئے کے طور پر نشان زد کریں' : 'Mark as read'}
                  >
                    <Icon name="check" size={14} />
                  </Button>
                )}
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
