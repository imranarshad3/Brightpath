'use client';
import { useState } from 'react';
import { useApp } from './AppProvider';
import Icon from './Icons';
import { Button } from './ui';

export default function NotificationCenter() {
  const { lang, tr, notifications, markNotificationsRead, showToast } = useApp();
  const [open, setOpen] = useState(false);
  const ur = lang === 'ur';
  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleMarkAllRead = () => {
    markNotificationsRead();
    setOpen(false);
    showToast(
      ur
        ? 'تمام اعلانات پڑھے ہوئے نشان زد کر دیے گئے'
        : 'All notifications marked as read'
    );
  };

  return (
    <div className="notification-center" role="region" aria-label="Notifications">
      <button
        type="button"
        className="icon-pill notif-btn"
        aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount})` : ''}`}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <Icon name="bell" size={17} />
        {unreadCount > 0 && (
          <span className="notif-dot num">{unreadCount}</span>
        )}
      </button>

      {open && (
        <div className="dropdown-menu notif-menu card" role="region" aria-label="Notification list">
          <div className="notif-head">
            <strong>{ur ? 'اطلاعات' : 'Notifications'}</strong>
            {unreadCount > 0 && (
              <button
                type="button"
                className="text-link"
                onClick={handleMarkAllRead}
              >
                {ur ? 'تمام پڑھے ہوئے' : 'Mark all read'}
              </button>
            )}
          </div>

          {notifications.length === 0 ? (
            <div className="empty-notif">
              <p>{ur ? 'کوئی نئی اطلاع نہیں' : 'No new notifications'}</p>
            </div>
          ) : (
            <div className="notif-list">
              {notifications.map((n) => (
                <div
                  key={n.id}
                  className={`notif-row ${!n.read ? 'unread' : ''}`}
                >
                  <span className="notif-bullet" aria-hidden="true" />
                  <div>
                    <p className={!n.read ? 'font-bold' : ''}>{tr(n.title)}</p>
                    <small>{n.time || ''}</small>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="notif-foot">
            <Button variant="ghost" size="sm" onClick={handleMarkAllRead} block>
              {unreadCount > 0
                ? ur
                  ? 'تمام اعلانات پڑھے ہوئے'
                  : 'Mark All as Read'
                : ur
                  ? 'بند کریں'
                  : 'Close'}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
