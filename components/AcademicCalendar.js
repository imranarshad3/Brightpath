'use client';
import { useState, useEffect } from 'react';
import { useApp } from './AppProvider';
import { Card, Button, Badge, FilterChips } from './ui';
import Icon from './Icons';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const MONTHS_UR = [
  'جنوری', 'فروری', 'مارچ', 'اپریل', 'مئی', 'جون',
  'جولائی', 'اگست', 'ستمبر', 'اکتوبر', 'نومبر', 'دسمبر',
];

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const DAYS_UR = ['اتوار', 'پیر', 'منگل', 'بدھ', 'جمعرات', 'جمعہ', ' ہفتہ'];

const CATEGORY_COLORS = {
  exam: 'purple',
  holiday: 'red',
  event: 'blue',
  ptm: 'green',
  sports: 'amber',
  general: 'neutral',
};

function parseIsoDateParts(dateStr) {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(dateStr || ''));
  if (!match) return { day: '—', monthIndex: 0 };
  return {
    day: Number(match[3]),
    monthIndex: Math.max(0, Math.min(11, Number(match[2]) - 1)),
  };
}

export default function AcademicCalendar({ initialEvents = [] }) {
  const { lang, tr } = useApp();
  const [view, setView] = useState('month'); // month | list
  const [month, setMonth] = useState(new Date().getMonth());
  const [year, setYear] = useState(new Date().getFullYear());
  const [filter, setFilter] = useState('All');
  const [events, setEvents] = useState([]);

  // Seed demo events matching seed data
  const DEMO_EVENTS = [
    {
      id: 'EV-1',
      title: lang === 'ur' ? 'سالانہ امتحانات 2026 شروع' : 'Annual Examinations 2026 Begin',
      title_ur: 'سالانہ امتحانات 2026 شروع',
      description: 'Final term exams for Play Group to Class 10',
      event_date: '2026-12-18',
      start_time: '09:00',
      end_time: '12:00',
      category: 'exam',
      section: 'All',
    },
    {
      id: 'EV-2',
      title: lang === 'ur' ? 'والدین اور اساتذہ کی ملاقات (PTM)' : 'Parent-Teacher Meeting (PTM)',
      title_ur: 'والدین اور اساتذہ کی ملاقات',
      description: 'Review mid-term progress and attendance reports',
      event_date: '2026-12-12',
      start_time: '09:00',
      end_time: '13:30',
      category: 'ptm',
      section: 'All',
    },
    {
      id: 'EV-3',
      title: lang === 'ur' ? 'موسمِ سرما کی تعطیلات' : 'Winter Vacation',
      title_ur: 'موسمِ سرما کی تعطیلات',
      description: 'School closed from Dec 24 to Jan 4',
      event_date: '2026-12-24',
      start_time: '00:00',
      end_time: '23:59',
      category: 'holiday',
      section: 'All',
    },
    {
      id: 'EV-4',
      title: lang === 'ur' ? 'سائنس اور روبوٹکس نمائش' : 'Science & Robotics Exhibition',
      title_ur: 'سائنس اور روبوٹکس نمائش',
      description: 'Inter-school STEM Fair participation',
      event_date: '2026-11-20',
      start_time: '10:00',
      end_time: '15:00',
      category: 'event',
      section: 'All',
    },
    {
      id: 'EV-5',
      title: lang === 'ur' ? 'فیس جمع کرانے کی آخری تاریخ' : 'Fee Submission Deadline',
      title_ur: 'فیس جمع کرانے کی آخری تاریخ',
      description: 'December fee challan due date',
      event_date: '2026-12-10',
      start_time: '16:00',
      end_time: '16:00',
      category: 'general',
      section: 'All',
    },
  ];

  useEffect(() => {
    setEvents(initialEvents.length > 0 ? initialEvents : DEMO_EVENTS);
    // Demo fallback is rebuilt from the active language; the DB list is stable.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang, initialEvents]);

  const filteredEvents = events.filter((e) => filter === 'All' || e.section === filter || e.category === filter);

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();

  const monthName = lang === 'ur' ? MONTHS_UR[month] : MONTHS[month];
  const dayLabels = lang === 'ur' ? DAYS_UR : DAYS;

  const prevMonth = month === 0 ? 11 : month - 1;
  const prevYear = month === 0 ? year - 1 : year;
  const nextMonth = month === 11 ? 0 : month + 1;
  const nextYear = month === 11 ? year + 1 : year;

  const getEventsForDay = (dateStr) => filteredEvents.filter((e) => e.event_date === dateStr);

  return (
    <div className="calendar-page">
      <div className="calendar-header">
        <div className="calendar-nav">
          <Button variant="ghost" size="sm" onClick={() => { setYear(prevYear); setMonth(prevMonth); }}>
            <Icon name="chevronLeft" size={16} />
          </Button>
          <h2>
            {monthName} {year}
            <span style={{ fontSize: '0.85rem', opacity: 0.6, marginLeft: 8 }}>
              {lang === 'ur' ? 'ٹائم ٹیبل' : 'Academic Calendar'}
            </span>
          </h2>
          <Button variant="ghost" size="sm" onClick={() => { setYear(nextYear); setMonth(nextMonth); }}>
            <Icon name="chevronRight" size={16} />
          </Button>
        </div>

        <div className="calendar-controls">
          <FilterChips
            items={['All', 'exam', 'holiday', 'event', 'ptm', 'sports']}
            active={filter}
            onSelect={setFilter}
            ariaLabel="Filter calendar events"
          />
          <div className="view-toggle">
            <Button
              variant={view === 'month' ? 'primary' : 'ghost'}
              size="sm"
              onClick={() => setView('month')}
            >
              {lang === 'ur' ? 'ماہانہ' : 'Month'}
            </Button>
            <Button
              variant={view === 'list' ? 'primary' : 'ghost'}
              size="sm"
              onClick={() => setView('list')}
            >
              {lang === 'ur' ? 'فہرست' : 'List'}
            </Button>
          </div>
        </div>
      </div>

      {view === 'month' ? (
        <div className="month-view">
          <div className="weekday-header">
            {dayLabels.map((day) => (
              <div key={day} className="weekday-cell">
                {day}
              </div>
            ))}
          </div>
          <div className="calendar-grid">
            {/* Empty cells before first day */}
            {Array.from({ length: firstDay }).map((_, i) => (
              <div key={`empty-${i}`} className="day-cell empty" />
            ))}

            {/* Days */}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
              const dayEvents = getEventsForDay(dateStr);
              const today = new Date();
              const isToday =
                day === today.getDate() &&
                month === today.getMonth() &&
                year === today.getFullYear();

              return (
                <div key={`day-${day}`} className={`day-cell ${isToday ? 'today' : ''}`}>
                  <div className="day-number">{day}</div>
                  {dayEvents.map((ev) => {
                    const evTitle = lang === 'ur' ? ev.title_ur || ev.title || '' : ev.title || '';
                    const tone = CATEGORY_COLORS[ev.category] || 'neutral';
                    return (
                      <div
                        key={ev.id}
                        className={`day-event badge-${tone}`}
                        title={evTitle}
                      >
                        {evTitle.length > 12 ? evTitle.slice(0, 12) + '…' : evTitle}
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="list-view">
          <div className="event-list">
            {filteredEvents.length === 0 ? (
              <div className="empty-events">
                <p>{lang === 'ur' ? 'اس ماہ کوئی ایونٹ نہیں' : 'No events this month'}</p>
              </div>
            ) : (
              filteredEvents.map((ev) => {
                const { day, monthIndex } = parseIsoDateParts(ev.event_date);
                const cat = ev.category || 'general';
                const tone = CATEGORY_COLORS[cat] || 'neutral';
                return (
                  <div key={ev.id} className="event-row">
                    <div className="event-date">
                      <span className="event-day">{day}</span>
                      <span className="event-month">{MONTHS[monthIndex].slice(0, 3)}</span>
                    </div>
                    <div className="event-content">
                      <div className={`event-tag ${tone}`}>
                        {cat.charAt(0).toUpperCase() + cat.slice(1)}
                      </div>
                      <strong>{lang === 'ur' ? ev.title_ur || ev.title : ev.title}</strong>
                      <p>{lang === 'ur' ? ev.description_ur || ev.description : ev.description}</p>
                      {ev.start_time && (
                        <small>{ev.start_time} – {ev.end_time}</small>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
