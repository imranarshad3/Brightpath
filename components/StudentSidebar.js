'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useApp } from './AppProvider';
import Icon from './Icons';
import { Avatar } from './ui';

export default function StudentSidebar({
  name = 'Ali',
  cls = 'Class 4-A',
  dashboardHref = '/student/primary',
}) {
  const pathname = usePathname();
  const { lang } = useApp();

  const ITEMS = [
    { href: dashboardHref, icon: 'home', label: lang === 'ur' ? 'میرا ڈیش بورڈ' : 'My Dashboard' },
    { href: '/courses', icon: 'book', label: lang === 'ur' ? 'میرے کورسز' : 'My Courses' },
    { href: '/quiz', icon: 'clipboard', label: lang === 'ur' ? 'کوئزز' : 'Quizzes' },
    { href: '/results', icon: 'chart', label: lang === 'ur' ? 'نتائج' : 'Results' },
    { href: '/timetable', icon: 'clock', label: lang === 'ur' ? 'ٹائم ٹیبل' : 'Timetable' },
    { href: '/student/attendance', icon: 'calendar', label: lang === 'ur' ? 'میری حاضری' : 'My Attendance' },
    { href: '/rewards', icon: 'award', label: lang === 'ur' ? 'انعامات' : 'Rewards' },
    { href: '/profile', icon: 'settings', label: lang === 'ur' ? 'ترتیبات' : 'Settings' },
  ];

  return (
    <aside className="sidebar" aria-label={lang === 'ur' ? 'طالب علم مینو' : 'Student navigation'}>
      <div className="sidebar-nav">
        {ITEMS.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`sidebar-link ${isActive ? 'active' : ''}`}
              aria-current={isActive ? 'page' : undefined}
            >
              <Icon name={item.icon} size={17} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
      <div className="who">
        <Avatar name={name} size={42} tone="pink" />
        <div className="who-meta">
          <b>{name}</b>
          <small>{cls}</small>
        </div>
      </div>
    </aside>
  );
}
