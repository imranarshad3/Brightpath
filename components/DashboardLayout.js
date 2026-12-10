'use client';
import Link from 'next/link';
import { useApp } from './AppProvider';
import Icon from './Icons';
import { Avatar } from './ui';

/**
 * Unified responsive Dashboard Shell for Admin, Principal, Accountant, Teacher, Student, and Parent.
 * Uses sticky navy sidebar on desktop and compact horizontal tab/nav strip on mobile so content is never pushed down.
 */
export default function DashboardLayout({
  items = [],
  activeKey,
  onSelect,
  who = 'User',
  roleLabel = 'Portal',
  avatarTone = 'purple',
  children,
}) {
  const { lang } = useApp();

  return (
    <div className="container page">
      <div className="dash">
        <aside className="sidebar" aria-label={lang === 'ur' ? 'ڈیش بورڈ مینو' : 'Dashboard menu'}>
          <div className="sidebar-nav">
            {items.map((item) => {
              const isActive = item.key ? item.key === activeKey : false;
              if (onSelect && !item.externalHref) {
                return (
                  <button
                    key={item.key || item.label}
                    type="button"
                    className={`sidebar-link ${isActive ? 'active' : ''}`}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => onSelect(item.key)}
                  >
                    {item.icon && <Icon name={item.icon} size={17} />}
                    <span>{item.label}</span>
                  </button>
                );
              }
              return (
                <Link
                  key={item.key || item.label}
                  href={item.externalHref || item.href || '/'}
                  className={`sidebar-link ${isActive ? 'active' : ''}`}
                  aria-current={isActive ? 'page' : undefined}
                >
                  {item.icon && <Icon name={item.icon} size={17} />}
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
          <div className="who">
            <Avatar name={who} size={42} tone={avatarTone} />
            <div className="who-meta">
              <b>{who}</b>
              <small>{roleLabel}</small>
            </div>
          </div>
        </aside>
        <div className="dash-main">{children}</div>
      </div>
    </div>
  );
}
