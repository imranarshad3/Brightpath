'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { UserButton, useUser } from '@clerk/nextjs';
import { useApp } from './AppProvider';
import Icon from './Icons';
import { ROLE_HOME_ROUTES } from '../lib/schoolData';

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { isLoaded: authLoaded, isSignedIn } = useUser();
  const { lang, toggleLang, t, tr, user, notifications, markNotificationsRead, theme, toggleTheme } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [portalOpen, setPortalOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [search, setSearch] = useState('');
  const portalRef = useRef(null);
  const notifRef = useRef(null);

  const LINKS = [
    { href: '/', label: t.nav.home },
    { href: '/about', label: t.nav.about },
    { href: '/academics', label: t.nav.academics },
    { href: '/lms', label: t.nav.lms },
    { href: '/admissions', label: t.nav.admissions },
    { href: '/courses', label: t.nav.courses, drawerOnly: true },
    { href: '/gallery', label: t.nav.gallery, drawerOnly: true },
    { href: '/notices', label: t.nav.notices },
    { href: '/contact', label: t.nav.contact },
  ];

  const PORTAL_LINKS = [
    { href: '/admin', label: t.roles.admin, icon: 'shield' },
    { href: '/principal', label: t.roles.principal, icon: 'award' },
    { href: '/accountant', label: t.roles.accountant, icon: 'wallet' },
    { href: '/teacher', label: t.roles.teacher, icon: 'clipboard' },
    { href: '/student/primary', label: t.roles['student-primary'], icon: 'sparkles' },
    { href: '/student/middle', label: t.roles['student-middle'], icon: 'book' },
    { href: '/student/secondary', label: t.roles['student-secondary'], icon: 'gradCap' },
    { href: '/parent', label: t.roles.parent, icon: 'users' },
  ];

  useEffect(() => {
    setMobileOpen(false);
    setPortalOpen(false);
    setNotifOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onDocClick = (e) => {
      if (portalRef.current && !portalRef.current.contains(e.target)) setPortalOpen(false);
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setPortalOpen(false);
        setNotifOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const portalHref = isSignedIn ? '/student/primary' : '/sign-in';
  const activePortalHref = isSignedIn ? portalHref : ROLE_HOME_ROUTES[user?.role] || '/sign-in';
  const ur = lang === 'ur';
  const appRoutes = ['/admin', '/principal', '/accountant', '/teacher', '/parent', '/student', '/profile', '/login', '/register'];
  const showTopbar = !appRoutes.some((r) => pathname?.startsWith(r));

  return (
    <header className="site-header">
      <a href="#main-content" className="skip-link">
        {t.skipToContent}
      </a>
      {showTopbar && (
        <div className="topbar">
          <div className="topbar-inner">
            <span className="topbar-note">
              <Icon name="sparkles" size={13} />
              {ur ? 'سیشن 2027 کے داخلے کھل گئے' : 'Admissions for Session 2027 are now open'}
            </span>
            <Link href="/admissions" className="topbar-link">
              <span>{ur ? 'کیمپس ٹور بک کریں' : 'Book a campus tour'}</span>
              <Icon name="arrowRight" size={13} flipRtl />
            </Link>
          </div>
        </div>
      )}
      <nav className="nav" aria-label="Primary navigation">
        <Link href="/" className="logo">
          <img src="/images/logo.png" alt="" className="logo-shield" width="52" height="58" />
          <span>
            <span className="logo-title" translate="no">
              {t.brandName}
            </span>
            <small>{t.brandSub}</small>
          </span>
        </Link>

        <div className="nav-links">
          {LINKS.filter((l) => !l.drawerOnly).map((l) => {
            const active = pathname === l.href || (l.href !== '/' && pathname?.startsWith(l.href));
            return (
              <Link
                key={l.href}
                href={l.href}
                className={active ? 'active' : ''}
                aria-current={active ? 'page' : undefined}
              >
                {l.label}
              </Link>
            );
          })}

          <div className="nav-dropdown" ref={portalRef}>
            <button
              type="button"
              className={`nav-drop-btn ${portalOpen ? 'open' : ''}`}
              aria-expanded={portalOpen}
              aria-haspopup="true"
              onClick={() => setPortalOpen((o) => !o)}
            >
              <span>{t.nav.portals}</span>
              <Icon name="chevronDown" size={14} />
            </button>
            {portalOpen && (
              <div className="dropdown-menu card" role="group" aria-label={t.nav.portals}>
                {PORTAL_LINKS.map((p) => (
                  <Link
                    key={p.href}
                    href={p.href}
                    className={`dropdown-item ${pathname === p.href ? 'active' : ''}`}
                    onClick={() => setPortalOpen(false)}
                  >
                    <Icon name={p.icon} size={16} />
                    <span>{p.label}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="nav-actions">
          <form
            className="nav-search"
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              const q = search.trim();
              router.push(q ? `/courses?q=${encodeURIComponent(q)}` : '/courses');
            }}
          >
            <label htmlFor="nav-search-input" className="nav-search-icon" aria-hidden="true">
              <Icon name="search" size={16} />
            </label>
            <label htmlFor="nav-search-input" className="sr-only">
              {t.common.search}
            </label>
            <input
              id="nav-search-input"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.common.search}
            />
          </form>

          <div className="nav-dropdown" ref={notifRef}>
            <button
              type="button"
              className="icon-pill"
              aria-label={`${t.common.notifications}${unreadCount ? ` (${unreadCount})` : ''}`}
              aria-expanded={notifOpen}
              onClick={() => setNotifOpen((o) => !o)}
            >
              <Icon name="bell" size={17} />
              {unreadCount > 0 && <span className="notif-dot num">{unreadCount}</span>}
            </button>
            {notifOpen && (
              <div className="dropdown-menu notif-menu card" role="region" aria-label={t.common.notifications}>
                <div className="notif-head">
                  <strong>{t.common.notifications}</strong>
                  {unreadCount > 0 && (
                    <button type="button" className="text-link" onClick={markNotificationsRead}>
                      {t.common.markAllRead}
                    </button>
                  )}
                </div>
                {notifications.map((n) => (
                  <div key={n.id} className={`notif-row ${n.read ? 'read' : ''}`}>
                    <span className="notif-bullet" aria-hidden="true" />
                    <div>
                      <p>{tr(n.title)}</p>
                      <small>{n.time}</small>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            className="icon-pill"
            onClick={toggleTheme}
            aria-pressed={theme === 'dark'}
            aria-label={lang === 'ur' ? 'ڈارک موڈ' : 'Dark mode'}
            title={lang === 'ur' ? 'ڈارک موڈ' : 'Dark mode'}
          >
            <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={17} />
          </button>

          <button
            type="button"
            className="lang"
            onClick={toggleLang}
            aria-label={t.langSwitchLabel}
            title={t.langSwitchLabel}
          >
            <Icon name="globe" size={16} />
            <span className="lang-full">{lang === 'en' ? 'EN / اردو' : 'اردو / EN'}</span>
            <span className="lang-short">{t.langBadge}</span>
          </button>

          <Link
            href={isSignedIn ? activePortalHref : '/sign-in'}
            className="btn login-btn"
            aria-label={isSignedIn ? t.nav.account : t.nav.login}
          >
            <Icon name="user" size={16} />
            <span className="login-label">{isSignedIn ? t.nav.account : t.nav.login}</span>
          </Link>

          {authLoaded && isSignedIn && (
            <span className="header-user">
              <UserButton afterSignOutUrl="/" />
            </span>
          )}

          <button
            type="button"
            className="mobile-menu-btn"
            aria-label={mobileOpen ? t.nav.closeMenu : t.nav.openMenu}
            aria-expanded={mobileOpen}
            aria-controls="mobile-drawer"
            onClick={() => setMobileOpen((o) => !o)}
          >
            <Icon name={mobileOpen ? 'close' : 'menu'} size={20} />
          </button>
        </div>
      </nav>

      {mobileOpen && (
        <div id="mobile-drawer" className="mobile-drawer" role="region" aria-label="Mobile navigation">
          <div className="container mobile-drawer-inner">
            <div className="mobile-links">
              {LINKS.map((l) => {
                const active = pathname === l.href;
                return (
                  <Link
                    key={l.href}
                    href={l.href}
                    className={active ? 'active' : ''}
                    aria-current={active ? 'page' : undefined}
                  >
                    {l.label}
                  </Link>
                );
              })}
            </div>
            <div className="mobile-portals">
              <p className="mobile-group-label">{t.nav.portals}</p>
              <div className="mobile-portal-grid">
                {PORTAL_LINKS.map((p) => (
                  <Link
                    key={p.href}
                    href={p.href}
                    className={`mobile-portal-pill ${pathname === p.href ? 'active' : ''}`}
                  >
                    <Icon name={p.icon} size={15} />
                    <span>{p.label}</span>
                  </Link>
                ))}
              </div>
            </div>
            <div className="mobile-drawer-actions">
              <Link
                href={isSignedIn ? activePortalHref : '/sign-in'}
                className="btn btn-block"
              >
                <Icon name="user" size={16} />
                <span>{isSignedIn ? t.nav.account : t.nav.login}</span>
              </Link>
              {authLoaded && isSignedIn && (
                <div className="mobile-user">
                  <UserButton afterSignOutUrl="/" />
                  <span>{t.nav.account}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
