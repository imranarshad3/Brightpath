'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useUser } from '@clerk/nextjs';
import { useApp } from './AppProvider';
import Icon from './Icons';

const NOTIF_TYPE = {
  fee: { icon: 'wallet', tone: 'gold' },
  exam: { icon: 'chart', tone: 'purple' },
  homework: { icon: 'clipboard', tone: 'blue' },
  message: { icon: 'mail', tone: 'green' },
  success: { icon: 'checkCircle', tone: 'green' },
  warning: { icon: 'bell', tone: 'gold' },
  error: { icon: 'bell', tone: 'rose' },
  info: { icon: 'bell', tone: '' },
};

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { isSignedIn, user } = useUser();
  const { lang, toggleLang, t, tr, theme, toggleTheme } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [search, setSearch] = useState('');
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
    setNotifOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onDocClick = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') {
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

  // Signed-in users get their real inbox from the API (scoped by user_id server-side).
  const [liveNotifs, setLiveNotifs] = useState([]);

  useEffect(() => {
    if (!isSignedIn) {
      setLiveNotifs([]);
      return;
    }
    let alive = true;
    const ageOf = (iso) => {
      const then = new Date(iso).getTime();
      return Number.isNaN(then) ? null : Math.max(0, Math.round((Date.now() - then) / 60000));
    };
    fetch('/api/notifications', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!alive) return;
        const rows = Array.isArray(data?.notifications) ? data.notifications : [];
        setLiveNotifs(
          rows.map((n) => ({
            id: n.id,
            type: n.type || 'info',
            read: Boolean(n.read),
            created_at: n.created_at,
            ageMin: ageOf(n.created_at),
            title: { en: n.title, ur: n.title_ur || n.title },
            body: n.body ? { en: n.body, ur: n.body_ur || n.body } : null,
          })),
        );
      })
      .catch(() => setLiveNotifs([]));
    return () => {
      alive = false;
    };
  }, [isSignedIn, pathname]);

  const items = liveNotifs;
  const unreadCount = items.filter((n) => !n.read).length;

  const whenLabel = (n) => {
    if (typeof n.ageMin === 'number') {
      const m = n.ageMin;
      if (m < 1) return lang === 'ur' ? 'ابھی' : 'just now';
      if (m < 60) return lang === 'ur' ? `${m} منٹ پہلے` : `${m}m ago`;
      const h = Math.round(m / 60);
      if (h < 24) return lang === 'ur' ? `${h} گھنٹے پہلے` : `${h}h ago`;
      return lang === 'ur' ? `${Math.round(h / 24)} دن پہلے` : `${Math.round(h / 24)}d ago`;
    }
    const raw = n.time || '';
    if (lang !== 'ur') return raw;
    return raw
      .replace(/^just now$/i, 'ابھی')
      .replace(/^(\d+)m ago$/i, '$1 منٹ پہلے')
      .replace(/^(\d+)h ago$/i, '$1 گھنٹے پہلے')
      .replace(/^(\d+)d ago$/i, '$1 دن پہلے');
  };

  const markAllRead = () => {
    setLiveNotifs((prev) => prev.map((n) => ({ ...n, read: true })));
    fetch('/api/notifications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ all: true }),
    }).catch(() => {});
  };

  const ur = lang === 'ur';
  const appRoutes = ['/admin', '/principal', '/accountant', '/teacher', '/parent', '/student', '/profile', '/login', '/register'];
  const showTopbar = !appRoutes.some((r) => pathname?.startsWith(r));

  return (
    <header className={`site-header${showTopbar ? ' has-topbar' : ''}`}>
      <a href="#main-content" className="skip-link">
        {t.skipToContent}
      </a>
      {showTopbar && (
        <div className="topbar">
          <div className="topbar-inner">
            <span className="topbar-note">
              <Icon name="sparkles" size={13} />
              {ur ? 'داخلہ معلومات اور درخواست کا طریقہ دیکھیں' : 'Admissions information and how to apply'}
            </span>
            <Link href="/admissions" className="topbar-link">
              <span>{ur ? 'داخلہ صفحہ دیکھیں' : 'View admissions'}</span>
              <Icon name="arrowRight" size={13} flipRtl />
            </Link>
          </div>
        </div>
      )}
      <nav className="nav" aria-label={t.nav.primaryNav || (ur ? 'مرکزی نیویگیشن' : 'Primary navigation')}>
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

          <Link
            href="/portals"
            className={`nav-drop-btn ${pathname?.startsWith('/portals') ? 'open' : ''}`}
            aria-current={pathname?.startsWith('/portals') ? 'page' : undefined}
          >
            <span>{t.nav.portals}</span>
            <Icon name="arrowRight" size={14} flipRtl />
          </Link>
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
            <span className="nav-search-icon" aria-hidden="true">
              <Icon name="search" size={16} />
            </span>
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
                  <div className="notif-title">
                    <strong>{t.common.notifications}</strong>
                    <small>
                      {unreadCount > 0
                        ? ur
                          ? `${unreadCount} نہ پڑھی گئی`
                          : `${unreadCount} unread`
                        : ur
                          ? 'سب پڑھ لی گئی'
                          : 'All caught up'}
                    </small>
                  </div>
                  {unreadCount > 0 && (
                    <button type="button" className="notif-mark" onClick={markAllRead}>
                      <Icon name="checkCircle" size={13} />
                      {ur ? 'سب پڑھیں' : 'Mark all read'}
                    </button>
                  )}
                </div>

                <div className="notif-list">
                  {items.length === 0 ? (
                    <div className="notif-empty">
                      <Icon name="checkCircle" size={22} />
                      <p>{ur ? 'ابھی کوئی اطلاع نہیں' : 'Nothing new right now'}</p>
                    </div>
                  ) : (
                    items.slice(0, 5).map((n) => {
                      const meta = NOTIF_TYPE[n.type] || NOTIF_TYPE.info;
                      return (
                        <div key={n.id} className={`notif-row ${n.read ? 'read' : ''}`}>
                          <span className={`notif-icon ${meta.tone}`} aria-hidden="true">
                            <Icon name={meta.icon} size={15} />
                          </span>
                          <div className="notif-copy">
                            <p>{tr(n.title)}</p>
                            {n.body && <small className="notif-body">{tr(n.body)}</small>}
                            <small className="notif-time">{whenLabel(n)}</small>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                <Link href="/notifications" className="notif-foot" onClick={() => setNotifOpen(false)}>
                  <span>{ur ? 'تمام اطلاعات دیکھیں' : 'View all notifications'}</span>
                  <Icon name="arrowRight" size={14} flipRtl />
                </Link>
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
            aria-label={`${t.langSwitchLabel}: ${lang === 'en' ? 'EN / اردو' : 'اردو / EN'}`}
            title={t.langSwitchLabel}
          >
            <Icon name="globe" size={16} />
            <span className="lang-full">{lang === 'en' ? 'EN / اردو' : 'اردو / EN'}</span>
            <span className="lang-short">{t.langBadge}</span>
          </button>

          {isSignedIn ? (
            <Link
              href="/profile"
              className="header-user"
              aria-label={t.nav.account}
              aria-current={pathname === '/profile' ? 'page' : undefined}
              title={t.nav.account}
            >
              {user?.hasImage && user.imageUrl ? (
                // The image URL comes from the signed-in account and may use a provider CDN.
                // eslint-disable-next-line @next/next/no-img-element
                <img src={user.imageUrl} alt="" width={36} height={36} referrerPolicy="no-referrer" />
              ) : (
                <Icon name="user" size={19} aria-hidden="true" />
              )}
            </Link>
          ) : (
            <Link href="/sign-in" className="btn login-btn" aria-label={t.nav.login}>
              <Icon name="user" size={16} />
              <span className="login-label">{t.nav.login}</span>
            </Link>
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
        <div id="mobile-drawer" className="mobile-drawer" role="region" aria-label={ur ? 'موبائل نیویگیشن' : 'Mobile navigation'}>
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
                <Link href="/portals" className="mobile-portal-pill portals-all">
                  <Icon name="arrowRight" size={15} />
                  <span>{ur ? 'تمام پورٹلز' : 'All portals'}</span>
                </Link>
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
                href={isSignedIn ? '/profile' : '/sign-in'}
                onClick={() => setMobileOpen(false)}
                className="btn btn-block"
              >
                <Icon name="user" size={16} />
                <span>{isSignedIn ? t.nav.account : t.nav.login}</span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
