'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useApp } from './AppProvider';
import Icon from './Icons';
import { Avatar } from './ui';
import {
  avatarToneFor,
  roleLabelFor,
  sharedNavFor,
} from '../lib/portalNav';

/**
 * Unified responsive Dashboard Shell for every portal and shared signed-in page.
 *
 * - Pass `items` + `onSelect` for tab-based portals whose navigation is local state.
 * - Pass `profile` for link-based shared pages (fees, results, quiz, timetable,
 *   rewards, notices, notifications, profile) and role-aware defaults are used.
 * - On mobile the sidebar collapses into a horizontally scrollable nav strip,
 *   keeping page content at the top of the viewport.
 */
export default function DashboardLayout({
  items,
  activeKey,
  onSelect,
  who,
  roleLabel,
  avatarTone,
  profile = null,
  className = '',
  children,
}) {
  const { lang } = useApp();
  const pathname = usePathname();
  const ur = lang === 'ur';

  const navItems = items || sharedNavFor(profile, lang);
  const resolvedWho =
    who || profile?.full_name || (ur ? 'صارف' : 'Portal User');
  const resolvedRole =
    roleLabel ||
    (profile?.role === 'student' && profile?.class_name
      ? profile.class_name
      : roleLabelFor(profile, lang));
  const resolvedTone = avatarTone || avatarToneFor(profile);

  const navLabel = ur ? 'ڈیش بورڈ مینو' : 'Dashboard navigation';
  const asideLabel = ur ? 'ڈیش بورڈ سائیڈبار' : 'Dashboard sidebar';

  const isHrefActive = (item) => {
    const href = (item.externalHref || item.href || '').split('?')[0];
    if (!href) return false;
    if (pathname === href) return true;
    // Keep the Courses entry highlighted while viewing a course detail page.
    return href === '/courses' && pathname.startsWith('/courses/');
  };

  return (
    <div className={`container page ${className}`.trim()}>
      <div className="dash">
        <aside className="sidebar" aria-label={asideLabel}>
          <nav className="sidebar-nav" aria-label={navLabel}>
            {navItems.map((item) => {
              const isTab = Boolean(onSelect) && !item.externalHref && !item.href;
              const isActive = isTab
                ? item.key === activeKey
                : item.key === activeKey || isHrefActive(item);
              const key = item.key || item.label;

              if (isTab) {
                return (
                  <button
                    key={key}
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
                  key={key}
                  href={item.externalHref || item.href || '/'}
                  className={`sidebar-link ${isActive ? 'active' : ''}`}
                  aria-current={isActive ? 'page' : undefined}
                >
                  {item.icon && <Icon name={item.icon} size={17} />}
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
          <div className="who">
            <Avatar name={resolvedWho} size={42} tone={resolvedTone} />
            <div className="who-meta">
              <b>{resolvedWho}</b>
              <small>{resolvedRole}</small>
            </div>
          </div>
        </aside>
        <div className="dash-main">{children}</div>
      </div>
    </div>
  );
}
