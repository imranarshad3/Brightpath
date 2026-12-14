'use client';
import { useEffect, useState } from 'react';
import { useApp } from './AppProvider';
import Icon from './Icons';
import { Button, Badge } from './ui';

export default function NotificationCenter() {
  const { notifications, markNotificationsRead, toast, showToast } = useApp();
  const [open, setOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(
    notifications.filter((n) => !n.read).length
  );

  useEffect(() => {
    setUnreadCount(notifications.filter((n) => !n.read).length);
  }, [notifications]);

  const handleMarkAllRead = () => {
    markNotificationsRead();
    setOpen(false);
    showToast(
      typeof window !== 'undefined' && localStorage.getItem('lang') === 'ur'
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
            <strong>
              {typeof window !== 'undefined' && localStorage.getItem('lang') === 'ur'
                ? 'اطلاعات'
                : 'Notifications'}
            </strong>
            {unreadCount > 0 && (
              <button
                type="button"
                className="text-link"
                onClick={handleMarkAllRead}
              >
                {typeof window !== 'undefined' && localStorage.getItem('lang') === 'ur'
                  ? 'تمام پڑھے ہوئے'
                  : 'Mark all read'}
              </button>
            )}
          </div>

          {notifications.length === 0 ? (
            <div className="empty-notif">
              <p>
                {typeof window !== 'undefined' && localStorage.getItem('lang') === 'ur'
                  ? 'کoi نئی اطلاع نہیں'
                  : 'No new notifications'}
              </p>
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
                    <p className={!n.read ? 'font-bold' : ''}>{n.title}</p>
                    <small>{n.time || ''}</small>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="notif-foot">
            <Button variant="ghost" size="sm" onClick={handleMarkAllRead} block>
              {unreadCount > 0
                ? typeof window !== 'undefined' && localStorage.getItem('lang') === 'ur'
                  ? 'تمام اعلانات پڑھے ہوئے'
                  : 'Mark All as Read'
                : typeof window !== 'undefined' && localStorage.getItem('lang') === 'ur'
                  ? 'بند کریں'
                  : 'Close'}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
