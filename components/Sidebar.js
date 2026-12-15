'use client';
import Link from 'next/link';
import { useApp } from './AppProvider';
import Icon from './Icons';
import { Avatar } from './ui';

export default function Sidebar({ active = '/admin', who = 'Admin', role = 'Super Admin', onTabChange, activeTab }) {
  const { lang } = useApp();
  const ITEMS = [
    { key: 'overview', href: '/admin', icon: 'home', label: lang === 'ur' ? 'ڈیش بورڈ' : 'Dashboard' },
    { key: 'students', href: '/admin', icon: 'users', label: lang === 'ur' ? 'طلبہ' : 'Students' },
    { key: 'teachers', href: '/admin', icon: 'gradCap', label: lang === 'ur' ? 'اساتذہ' : 'Teachers' },
    { key: 'parents', href: '/admin', icon: 'user', label: lang === 'ur' ? 'والدین' : 'Parents' },
    { key: 'admissions', href: '/admin', icon: 'fileText', label: lang === 'ur' ? 'داخلے' : 'Admissions' },
    { key: 'fees', href: '/fees', icon: 'wallet', label: lang === 'ur' ? 'فیس' : 'Fees' },
    { key: 'attendance', href: '/teacher/attendance', icon: 'checkCircle', label: lang === 'ur' ? 'حاضری' : 'Attendance' },
    { key: 'exams', href: '/quiz', icon: 'clipboard', label: lang === 'ur' ? 'امتحانات' : 'Exams' },
    { key: 'reports', href: '/results', icon: 'chart', label: lang === 'ur' ? 'رپورٹس' : 'Reports' },
    { key: 'settings', href: '/profile', icon: 'settings', label: lang === 'ur' ? 'ترتیبات' : 'Settings' },
  ];

  return (
    <aside className="sidebar" aria-label="Sidebar navigation">
      <div className="sidebar-nav">
        {ITEMS.map((i) => {
          const isActive = activeTab ? i.key === activeTab : i.key === 'overview' && i.href === active;
          if (onTabChange) {
            return (
              <button
                key={i.key}
                type="button"
                className={`sidebar-link ${isActive ? 'active' : ''}`}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onTabChange(i.key)}
              >
                <Icon name={i.icon} size={17} />
                <span>{i.label}</span>
              </button>
            );
          }
          return (
            <Link
              key={i.key}
              href={i.href}
              className={`sidebar-link ${isActive ? 'active' : ''}`}
              aria-current={isActive ? 'page' : undefined}
            >
              <Icon name={i.icon} size={17} />
              <span>{i.label}</span>
            </Link>
          );
        })}
      </div>
      <div className="who">
        <Avatar name={who} size={42} />
        <div className="who-meta">
          <b>{who}</b>
          <small>{role}</small>
        </div>
      </div>
    </aside>
  );
}
