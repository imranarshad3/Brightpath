/**
 * Shared portal navigation configuration.
 *
 * Every portal and shared dashboard page uses the same shell (`DashboardLayout`)
 * and the same role-aware link set so navigation never drifts between pages.
 */

const bi = (lang, en, ur) => (lang === 'ur' ? ur : en);

export function homePathForProfile(profile) {
  if (!profile) return '/portals';
  if (profile.role === 'student') return `/student/${profile.section || 'primary'}`;
  const routes = {
    admin: '/admin',
    principal: '/principal',
    accountant: '/accountant',
    teacher: '/teacher',
    parent: '/parent',
  };
  return routes[profile.role] || '/portals';
}

export function roleLabelFor(profile, lang) {
  switch (profile?.role) {
    case 'student':
      return bi(lang, 'Student', 'طالب علم');
    case 'parent':
      return bi(lang, 'Parent / Guardian', 'والدین / سرپرست');
    case 'teacher':
      return bi(lang, 'Faculty', 'اساتذہ');
    case 'admin':
      return bi(lang, 'Admin / Owner', 'ایڈمن / مالک');
    case 'principal':
      return bi(lang, 'Principal', 'پرنسپل');
    case 'accountant':
      return bi(lang, 'Accountant', 'اکاؤنٹنٹ');
    default:
      return bi(lang, 'Portal Member', 'پورٹل ممبر');
  }
}

export function avatarToneFor(profile) {
  switch (profile?.role) {
    case 'student':
      return 'pink';
    case 'parent':
    case 'principal':
      return 'blue';
    case 'accountant':
      return 'green';
    case 'teacher':
    case 'admin':
    default:
      return 'purple';
  }
}

export function sharedNavFor(profile, lang) {
  if (!profile) return [];
  const ur = lang === 'ur';

  if (profile.role === 'student') {
    return [
      { key: 'dashboard', href: homePathForProfile(profile), icon: 'home', label: bi(lang, 'My Dashboard', 'میرا ڈیش بورڈ') },
      { key: 'courses', href: '/courses', icon: 'book', label: bi(lang, 'My Courses', 'میرے کورسز') },
      { key: 'quiz', href: '/quiz', icon: 'clipboard', label: bi(lang, 'Quizzes', 'کوئزز') },
      { key: 'results', href: '/results', icon: 'chart', label: bi(lang, 'Results', 'نتائج') },
      { key: 'exams', href: '/exams', icon: 'calendar', label: bi(lang, 'Exam Datesheet', 'امتحانی ڈیٹ شیٹ') },
      { key: 'timetable', href: '/timetable', icon: 'clock', label: bi(lang, 'Timetable', 'ٹائم ٹیبل') },
      { key: 'attendance', href: '/student/attendance', icon: 'calendar', label: bi(lang, 'My Attendance', 'میری حاضری') },
      { key: 'rewards', href: '/rewards', icon: 'award', label: bi(lang, 'Rewards', 'انعامات') },
      { key: 'fees', href: '/fees', icon: 'wallet', label: bi(lang, 'Fees & Challans', 'فیس و چالان') },
      { key: 'notifications', href: '/notifications', icon: 'bell', label: bi(lang, 'Notifications', 'اطلاعات') },
      { key: 'settings', href: '/profile', icon: 'settings', label: bi(lang, 'Settings', 'ترتیبات') },
    ];
  }

  if (profile.role === 'parent') {
    return [
      { key: 'dashboard', href: '/parent', icon: 'home', label: bi(lang, 'Parent Home', 'والدین ڈیش بورڈ') },
      { key: 'results', href: '/results', icon: 'chart', label: bi(lang, 'Progress & Marks', 'نتائج اور نمبرز') },
      { key: 'fees', href: '/fees', icon: 'wallet', label: bi(lang, 'Fees & Challans', 'فیس و چالان') },
      { key: 'exams', href: '/exams', icon: 'calendar', label: bi(lang, 'Exam Datesheet', 'امتحانی ڈیٹ شیٹ') },
      { key: 'timetable', href: '/timetable', icon: 'clock', label: bi(lang, 'Timetable', 'ٹائم ٹیبل') },
      { key: 'notifications', href: '/notifications', icon: 'bell', label: bi(lang, 'Notifications', 'اطلاعات') },
      { key: 'settings', href: '/profile', icon: 'settings', label: bi(lang, 'Settings', 'ترتیبات') },
    ];
  }

  if (profile.role === 'teacher') {
    return [
      { key: 'dashboard', href: '/teacher', icon: 'home', label: bi(lang, 'Teacher Home', 'استاد ڈیش بورڈ') },
      { key: 'attendance', href: '/teacher/attendance', icon: 'checkCircle', label: bi(lang, 'Mark Attendance', 'روزانہ حاضری') },
      { key: 'timetable', href: '/timetable', icon: 'clock', label: bi(lang, 'Timetable', 'ٹائم ٹیبل') },
      { key: 'courses', href: '/courses', icon: 'book', label: bi(lang, 'Courses', 'کورسز') },
      { key: 'results', href: '/results', icon: 'chart', label: bi(lang, 'Results', 'نتائج') },
      { key: 'exams', href: '/exams', icon: 'calendar', label: bi(lang, 'Exam Datesheet', 'امتحانی ڈیٹ شیٹ') },
      { key: 'quiz', href: '/quiz', icon: 'clipboard', label: bi(lang, 'Quizzes', 'کوئزز') },
      { key: 'notifications', href: '/notifications', icon: 'bell', label: bi(lang, 'Notifications', 'اطلاعات') },
      { key: 'settings', href: '/profile', icon: 'settings', label: bi(lang, 'Settings', 'ترتیبات') },
    ];
  }

  if (profile.role === 'accountant') {
    return [
      { key: 'dashboard', href: '/accountant', icon: 'home', label: bi(lang, 'Finance Overview', 'مالیاتی جائزہ') },
      { key: 'fees', href: '/fees', icon: 'wallet', label: bi(lang, 'Fees & Challans', 'فیس چالان') },
      { key: 'results', href: '/results', icon: 'chart', label: bi(lang, 'Results', 'نتائج') },
      { key: 'timetable', href: '/timetable', icon: 'clock', label: bi(lang, 'Timetable', 'ٹائم ٹیبل') },
      { key: 'notifications', href: '/notifications', icon: 'bell', label: bi(lang, 'Notifications', 'اطلاعات') },
      { key: 'settings', href: '/profile', icon: 'settings', label: bi(lang, 'Settings', 'ترتیبات') },
    ];
  }

  if (profile.role === 'principal') {
    return [
      { key: 'dashboard', href: '/principal', icon: 'home', label: bi(lang, 'Principal Overview', 'پرنسپل جائزہ') },
      { key: 'attendance', href: '/teacher/attendance', icon: 'checkCircle', label: bi(lang, 'Attendance Monitor', 'حاضری نگرانی') },
      { key: 'results', href: '/results', icon: 'chart', label: bi(lang, 'Academic Results', 'تعلیمی نتائج') },
      { key: 'exams', href: '/exams', icon: 'calendar', label: bi(lang, 'Exam Datesheet', 'امتحانی ڈیٹ شیٹ') },
      { key: 'quiz', href: '/quiz', icon: 'clipboard', label: bi(lang, 'Quizzes', 'کوئزز') },
      { key: 'timetable', href: '/timetable', icon: 'clock', label: bi(lang, 'Timetable', 'ٹائم ٹیبل') },
      { key: 'notifications', href: '/notifications', icon: 'bell', label: bi(lang, 'Notifications', 'اطلاعات') },
      { key: 'settings', href: '/profile', icon: 'settings', label: bi(lang, 'Settings', 'ترتیبات') },
    ];
  }

  // Admin / Owner
  return [
    { key: 'dashboard', href: '/admin', icon: 'home', label: bi(lang, 'Dashboard', 'ڈیش بورڈ') },
    { key: 'fees', href: '/fees', icon: 'wallet', label: bi(lang, 'Fees', 'فیس') },
    { key: 'attendance', href: '/teacher/attendance', icon: 'checkCircle', label: bi(lang, 'Attendance', 'حاضری') },
    { key: 'exams', href: '/exams', icon: 'calendar', label: bi(lang, 'Date Sheet', 'ڈیٹ شیٹ') },
    { key: 'quiz', href: '/quiz', icon: 'clipboard', label: bi(lang, 'Quizzes', 'کوئزز') },
    { key: 'results', href: '/results', icon: 'chart', label: bi(lang, 'Reports', 'رپورٹس') },
    { key: 'timetable', href: '/timetable', icon: 'clock', label: bi(lang, 'Timetable', 'ٹائم ٹیبل') },
    { key: 'notifications', href: '/notifications', icon: 'bell', label: bi(lang, 'Notifications', 'اطلاعات') },
    { key: 'settings', href: '/profile', icon: 'settings', label: bi(lang, 'Settings', 'ترتیبات') },
  ];
}
