'use client';
import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '../../../components/AppProvider';
import DashboardLayout from '../../../components/DashboardLayout';
import Icon from '../../../components/Icons';
import { Avatar, Badge, Button, Card, Input, SearchBar, Select } from '../../../components/ui';

export default function AttendanceClient({ data, profile }) {
  const { lang, showToast } = useApp();
  const router = useRouter();
  const students = useMemo(() => data?.students || [], [data]);
  const [date, setDate] = useState(data?.date || new Date().toISOString().slice(0, 10));
  const [sectionFilter, setSectionFilter] = useState('All');
  const [query, setQuery] = useState('');
  const [period, setPeriod] = useState('Period 1 (Math)');
  const [saving, setSaving] = useState(false);
  const [records, setRecords] = useState(() => ({ ...(data?.records || {}) }));

  const NAV_ITEMS = [
    { key: 'home', icon: 'home', externalHref: '/teacher', label: lang === 'ur' ? 'استاد ڈیش بورڈ' : 'Teacher Home' },
    { key: 'attendance', icon: 'checkCircle', label: lang === 'ur' ? 'روزانہ حاضری' : 'Mark Attendance' },
    { key: 'courses', icon: 'book', externalHref: '/courses', label: lang === 'ur' ? 'کورسز' : 'Courses' },
    { key: 'results', icon: 'chart', externalHref: '/results', label: lang === 'ur' ? 'نتائج' : 'Results' },
    { key: 'settings', icon: 'settings', externalHref: '/profile', label: lang === 'ur' ? 'ترتیبات' : 'Settings' },
  ];

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return students.filter((s) => {
      if (sectionFilter !== 'All' && s.section !== sectionFilter) return false;
      if (!q) return true;
      return s.name.toLowerCase().includes(q) || s.className.toLowerCase().includes(q);
    });
  }, [students, sectionFilter, query]);

  const setStatus = (id, status) => {
    setRecords((prev) => ({ ...prev, [id]: status }));
  };

  const markAllPresent = () => {
    const next = { ...records };
    list.forEach((s) => {
      next[s.id] = 'P';
    });
    setRecords(next);
    showToast(
      lang === 'ur'
        ? `تمام ${list.length} طلبہ کو حاضر نشان زد کیا گیا`
        : `Marked all ${list.length} filtered students Present`
    );
  };

  const counts = list.reduce(
    (acc, s) => {
      const st = records[s.id] || 'P';
      if (st === 'P') acc.P += 1;
      else if (st === 'A') acc.A += 1;
      else acc.L += 1;
      return acc;
    },
    { P: 0, A: 0, L: 0 }
  );

  return (
    <DashboardLayout
      items={NAV_ITEMS}
      activeKey="attendance"
      who={profile?.full_name || "Faculty"}
      roleLabel={lang === 'ur' ? 'حاضری رجسٹر' : 'Faculty Register'}
      avatarTone="purple"
    >
      <div className="dash-header">
        <div>
          <h1>{lang === 'ur' ? 'حاضری لگائیں' : 'Mark Attendance'}</h1>
          <p>{lang === 'ur' ? 'حاضری کا انتظام' : 'Attendance Management'}</p>
        </div>
        <Input
          type="date"
          aria-label="Attendance Date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          style={{ width: 'auto', minWidth: 160 }}
        />
      </div>

      <Card>
        <div className="toolbar">
          <Select aria-label={lang === 'ur' ? 'سیکشن' : 'Class'} value={sectionFilter} onChange={(e) => setSectionFilter(e.target.value)} style={{ width: 'auto' }}>
            <option value="All">{lang === 'ur' ? 'تمام جماعتیں' : 'All Classes'}</option>
            {(data?.sections || []).map((section) => (
              <option key={section} value={section}>{section}</option>
            ))}
          </Select>
          <Select aria-label={lang === 'ur' ? 'پیریڈ' : 'Period'} value={period} onChange={(e) => setPeriod(e.target.value)} style={{ width: 'auto' }}>
            <option>Period 1 (Math)</option>
            <option>Period 2 (Science)</option>
            <option>Period 3 (English)</option>
          </Select>
          <SearchBar
            value={query}
            onChange={setQuery}
            placeholder={lang === 'ur' ? 'طالب علم تلاش کریں…' : 'Search student or class…'}
          />
          <Button variant="ghost" size="sm" onClick={markAllPresent}>
            <Icon name="check" size={16} />
            {lang === 'ur' ? 'سب کو حاضر کریں' : 'Mark All Present'}
          </Button>
        </div>

        <div className="att-counts">
          <div className="att-count green">
            <span><Icon name="checkCircle" size={20} /></span>
            <div><small>{lang === 'ur' ? 'حاضر' : 'Present'}</small><b className="num">{counts.P}</b></div>
          </div>
          <div className="att-count red">
            <span><Icon name="close" size={20} /></span>
            <div><small>{lang === 'ur' ? 'غیر حاضر' : 'Absent'}</small><b className="num">{counts.A}</b></div>
          </div>
          <div className="att-count amber">
            <span><Icon name="clock" size={20} /></span>
            <div><small>{lang === 'ur' ? 'تاخیر' : 'Late'}</small><b className="num">{counts.L}</b></div>
          </div>
        </div>

        {list.length === 0 && (
          <p style={{ color: 'var(--muted)' }}>
            {lang === 'ur'
              ? 'آپ کی کلاسوں میں کوئی طالب علم رجسٹرڈ نہیں ملا۔'
              : 'No students are assigned to your classes yet.'}
          </p>
        )}

        <div className="list-stack">
          {list.map((s, i) => {
            const st = records[s.id] || 'P';
            return (
              <div key={s.id} className="row-item">
                <div className="att-who">
                  <span className="att-no num">{i + 1}</span>
                  <Avatar name={s.name} size={36} tone="purple" />
                  <div>
                    <strong>{s.name}</strong>
                    <small>
                      {s.className} • <Badge tone="neutral">{s.section}</Badge>
                    </small>
                  </div>
                </div>
                <div className="pal" role="group" aria-label={`Attendance for ${s.name}`}>
                  <button
                    type="button"
                    className={st === 'P' ? 'on-p' : ''}
                    aria-pressed={st === 'P'}
                    onClick={() => setStatus(s.id, 'P')}
                  >
                    P
                  </button>
                  <button
                    type="button"
                    className={st === 'A' ? 'on-a' : ''}
                    aria-pressed={st === 'A'}
                    onClick={() => setStatus(s.id, 'A')}
                  >
                    A
                  </button>
                  <button
                    type="button"
                    className={st === 'L' ? 'on-l' : ''}
                    aria-pressed={st === 'L'}
                    onClick={() => setStatus(s.id, 'L')}
                  >
                    L
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="att-save">
          <Button
            disabled={saving}
            onClick={async () => {
              setSaving(true);
              try {
                const res = await fetch('/api/attendance', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ date, records }),
                });
                if (!res.ok) throw new Error('save failed');
                showToast(
                  lang === 'ur'
                    ? `تاریخ ${date} کی حاضری محفوظ ہو گئی (${counts.P} حاضر، ${counts.A} غیر حاضر)`
                    : `Saved attendance for ${date}: ${counts.P} Present, ${counts.A} Absent, ${counts.L} Late`
                );
                router.refresh();
              } catch {
                showToast(lang === 'ur' ? 'حاضری محفوظ نہیں ہو سکی' : 'Attendance could not be saved');
              } finally {
                setSaving(false);
              }
            }}
          >
            {saving
              ? (lang === 'ur' ? 'محفوظ ہو رہا ہے…' : 'Saving…')
              : (lang === 'ur' ? 'حاضری محفوظ کریں' : 'Save Attendance')}
          </Button>
        </div>
      </Card>
    </DashboardLayout>
  );
}
