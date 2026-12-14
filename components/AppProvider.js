'use client';
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { pickText, TRANSLATIONS } from '../lib/i18n';
import {
  INITIAL_FEES,
  INITIAL_HOMEWORK,
  INITIAL_NOTICES,
  INITIAL_PARENTS,
  INITIAL_RESULTS,
  INITIAL_STUDENTS,
  INITIAL_TEACHERS,
  RECORDED_LECTURES,
} from '../lib/schoolData';

const AppContext = createContext(null);

const STORAGE_KEY = 'brightpath_app_state_v1';

// Stable, collision-free IDs for demo records (safe after deletions).
function nextId(prefix, list) {
  const highest = list.reduce((max, item) => {
    const match = String(item?.id || '').match(/(\d+)$/);
    return match ? Math.max(max, Number(match[1])) : max;
  }, 0);
  return `${prefix}-${highest + 1}`;
}

// Matches the date style used across the seeded demo data, e.g. "10 Dec 2026".
function today() {
  return new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

const DEFAULT_USER = {
  role: 'admin',
  name: 'Admin User',
  subtitle: 'Super Admin',
  email: 'admin@brightpath.edu.pk',
  authenticated: true,
};

const ROLE_PRESETS = {
  admin: { role: 'admin', name: 'Tariq Mehmood', subtitle: 'Admin / Owner', email: 'admin@brightpath.edu.pk' },
  principal: { role: 'principal', name: 'Dr. Humaira Aziz', subtitle: 'Principal', email: 'principal@brightpath.edu.pk' },
  accountant: { role: 'accountant', name: 'Salman Qadir', subtitle: 'Senior Accountant', email: 'accounts@brightpath.edu.pk' },
  teacher: { role: 'teacher', name: 'Ms. Hina Tariq', subtitle: 'Mathematics Faculty', email: 'hina.tariq@brightpath.edu.pk' },
  'student-primary': { role: 'student-primary', name: 'Ali Raza', subtitle: 'Class 4-A (Primary)', email: 'ali.raza@brightpath.edu.pk' },
  'student-middle': { role: 'student-middle', name: 'Sara Khan', subtitle: 'Class 7-A (Middle)', email: 'sara.khan@brightpath.edu.pk' },
  'student-secondary': { role: 'student-secondary', name: 'Ahmed Raza', subtitle: 'Class 10-A (Secondary)', email: 'ahmed.raza@brightpath.edu.pk' },
  parent: { role: 'parent', name: 'Rashid Raza', subtitle: 'Parent (2 Children)', email: 'rashid.raza@example.com' },
};

export function AppProvider({ children }) {
  const [lang, setLangState] = useState('en');
  const [theme, setTheme] = useState('light');
  const [user, setUser] = useState(DEFAULT_USER);
  const [students, setStudents] = useState(INITIAL_STUDENTS);
  const [teachers, setTeachers] = useState(INITIAL_TEACHERS);
  const [parents, setParents] = useState(INITIAL_PARENTS);
  const [fees, setFees] = useState(INITIAL_FEES);
  const [notices, setNotices] = useState(INITIAL_NOTICES);
  const [homework, setHomework] = useState(INITIAL_HOMEWORK);
  const [results, setResults] = useState(INITIAL_RESULTS);
  const [lectures, setLectures] = useState(RECORDED_LECTURES);
  const [notifications, setNotifications] = useState([
    {
      id: 'n1',
      type: 'exam',
      title: { en: 'Annual Exam 2026 schedule published', ur: 'سالانہ امتحانات 2026 کی ڈیٹ شیٹ جاری ہو گئی' },
      body: { en: 'Papers begin 18 December. Check your section timetable.', ur: 'پرچے 18 دسمبر سے شروع ہوں گے۔ اپنے سیکشن کا ٹائم ٹیبل دیکھیں۔' },
      time: '10m ago',
      read: false,
    },
    {
      id: 'n2',
      type: 'success',
      title: { en: 'Class 4-A attendance marked (96%)', ur: 'جماعت 4-A کی حاضری مکمل ہو گئی (96%)' },
      body: { en: '24 of 25 students present this morning.', ur: 'آج صبح 25 میں سے 24 طلبہ موجود تھے۔' },
      time: '1h ago',
      read: false,
    },
    {
      id: 'n3',
      type: 'fee',
      title: { en: 'Fee receipt INV-2026-01 verified', ur: 'فیس رسید INV-2026-01 کی تصدیق ہو گئی' },
      body: { en: 'Rs. 18,500 received against December challan.', ur: 'دسمبر چالان کے لیے 18,500 روپے موصول ہوئے۔' },
      time: '3h ago',
      read: true,
    },
  ]);
  const [toast, setToast] = useState('');
  const [hydrated, setHydrated] = useState(false);

  // Hydrate saved language & role cleanly on mount without SSR mismatch
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.lang === 'ur' || parsed.lang === 'en') setLangState(parsed.lang);
        if (parsed.user && parsed.user.role) setUser(parsed.user);
        if (parsed.theme === 'dark') setTheme('dark');
        const restore = { students: setStudents, teachers: setTeachers, parents: setParents, fees: setFees, notices: setNotices, homework: setHomework, results: setResults, lectures: setLectures, notifications: setNotifications };
        Object.entries(restore).forEach(([key, set]) => {
          if (Array.isArray(parsed[key])) set(parsed[key]);
        });
      }
    } catch {
      // Ignore invalid local storage
    }
    setHydrated(true);
  }, []);

  // Keep <html lang> and <html dir> synchronized with active language
  useEffect(() => {
    const dir = lang === 'ur' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
    document.documentElement.dataset.theme = theme;
    if (hydrated) {
      try {
        // shortcut: records live in this browser only (localStorage); move to a real database when several people must share them
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ lang, user, theme, students, teachers, parents, fees, notices, homework, results, lectures, notifications }));
      } catch {
        // Ignore storage quota issues
      }
    }
  }, [lang, user, theme, students, teachers, parents, fees, notices, homework, results, lectures, notifications, hydrated]);

  const showToast = useCallback((message) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(''), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  const setLang = useCallback((nextLang) => {
    setLangState(nextLang === 'ur' ? 'ur' : 'en');
  }, []);

  const toggleLang = useCallback(() => {
    setLangState((prev) => (prev === 'en' ? 'ur' : 'en'));
  }, []);

  const switchRole = useCallback((roleKey, customName) => {
    const preset = ROLE_PRESETS[roleKey] || ROLE_PRESETS.admin;
    setUser({
      ...preset,
      name: customName || preset.name,
      authenticated: true,
    });
  }, []);

  const updateUser = useCallback((patch) => {
    setUser((prev) => ({ ...prev, ...patch }));
  }, []);

  const logout = useCallback(() => {
    setUser({ role: 'guest', name: 'Guest', subtitle: 'Signed Out', email: '', authenticated: false });
  }, []);

  const addStudent = useCallback((student) => {
    setStudents((prev) => [
      { ...student, id: nextId('STU', prev) },
      ...prev,
    ]);
  }, []);

  const updateStudent = useCallback((id, patch) => {
    setStudents((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  }, []);

  const deleteStudent = useCallback((id) => {
    setStudents((prev) => prev.filter((s) => s.id !== id));
  }, []);

  const addTeacher = useCallback((teacher) => {
    setTeachers((prev) => [
      { ...teacher, id: nextId('TCH', prev), status: teacher.status || 'Active' },
      ...prev,
    ]);
  }, []);

  const recordFeePayment = useCallback((invoiceId, method = 'Bank Transfer') => {
    setFees((prev) =>
      prev.map((f) =>
        f.id === invoiceId
          ? { ...f, paidAmount: f.amount, status: 'Paid', date: today(), method }
          : f
      )
    );
  }, []);

  const addNotice = useCallback((notice) => {
    setNotices((prev) => [
      {
        id: nextId('NOT', prev),
        category: notice.category || 'Events',
        categoryLabel: { en: notice.category || 'Events', ur: notice.categoryUr || 'اطلاع' },
        title: { en: notice.titleEn, ur: notice.titleUr || notice.titleEn },
        body: { en: notice.bodyEn, ur: notice.bodyUr || notice.bodyEn },
        date: today(),
        tag: { en: 'New', ur: 'نیا' },
        audience: notice.audience || 'All',
      },
      ...prev,
    ]);
  }, []);

  const addHomework = useCallback((hw) => {
    setHomework((prev) => [
      {
        id: nextId('HW', prev),
        section: hw.section || 'Middle',
        className: hw.className || 'Class 7-A',
        subject: hw.subject || 'Mathematics',
        title: { en: hw.title, ur: hw.title },
        due: hw.due || '09 Dec 2026',
        status: 'Pending',
      },
      ...prev,
    ]);
  }, []);

  const toggleHomeworkStatus = useCallback((id) => {
    setHomework((prev) =>
      prev.map((h) =>
        h.id === id ? { ...h, status: h.status === 'Submitted' ? 'Pending' : 'Submitted' } : h
      )
    );
  }, []);

  const addLecture = useCallback((lec) => {
    setLectures((prev) => [
      {
        id: nextId('LEC', prev),
        level: lec.level || 'Middle',
        subject: lec.subject || 'Mathematics',
        title: { en: lec.title, ur: lec.title },
        duration: lec.duration || '20:00',
        teacher: lec.teacher || 'Ms. Hina Tariq',
      },
      ...prev,
    ]);
  }, []);

  const updateResultMarks = useCallback((id, marks) => {
    const score = Math.max(0, Math.min(100, Number(marks) || 0));
    const grade = score >= 90 ? 'A+' : score >= 80 ? 'A' : score >= 70 ? 'B' : score >= 60 ? 'C' : 'D';
    setResults((prev) => prev.map((r) => (r.id === id ? { ...r, marks: score, grade } : r)));
  }, []);

  const markNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;
  const dir = lang === 'ur' ? 'rtl' : 'ltr';
  const tr = useCallback((val) => pickText(val, lang), [lang]);

  return (
    <AppContext.Provider
      value={{
        lang,
        dir,
        t,
        tr,
        setLang,
        toggleLang,
        theme,
        toggleTheme: () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark')),
        user,
        switchRole,
        updateUser,
        logout,
        rolePresets: ROLE_PRESETS,
        students,
        addStudent,
        updateStudent,
        deleteStudent,
        teachers,
        addTeacher,
        parents,
        fees,
        recordFeePayment,
        notices,
        addNotice,
        homework,
        addHomework,
        toggleHomeworkStatus,
        lectures,
        addLecture,
        results,
        updateResultMarks,
        notifications,
        markNotificationsRead,
        toast,
        showToast,
        dismissToast: () => setToast(''),
      }}
    >
      {children}
      {toast && (
        <div className="toast" role="status" aria-live="polite">
          <span>{toast}</span>
          <button
            type="button"
            className="toast-close"
            onClick={() => setToast('')}
            aria-label={t.common.close}
          >
            ×
          </button>
        </div>
      )}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
