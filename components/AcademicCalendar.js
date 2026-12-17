'use client';
import { useState } from 'react';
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
const DAYS_UR = ['اتوار', 'پیر', 'منگل', 'بدھ', 'جمعرات', 'جمعہ', 'ہفتہ'];

const CATEGORY_COLORS = {
  exam: 'purple',
  holiday: 'red',
  event: 'blue',
  ptm: 'green',
  sports: 'amber',
  general: 'neutral',
};

const CATEGORY_LABELS = {
  all: { en: 'All', ur: 'تمام' },
  exam: { en: 'Exam', ur: 'امتحان' },
  holiday: { en: 'Holiday', ur: 'تعطیل' },
  event: { en: 'Event', ur: 'تقریب' },
  ptm: { en: 'PTM', ur: 'والدین اساتذہ میٹنگ' },
  sports: { en: 'Sports', ur: 'کھیل' },
  general: { en: 'General', ur: 'عمومی' },
};

function parseIsoDateParts(dateStr) {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(dateStr || ''));
  if (!match) return { day: '—', monthIndex: 0, year: null };
  return {
    day: Number(match[3]),
    monthIndex: Math.max(0, Math.min(11, Number(match[2]) - 1)),
    year: Number(match[1]),
  };
}

function eventDateParts(dateStr) {
  return parseIsoDateParts(dateStr);
}

export default function AcademicCalendar({ initialEvents = [] }) {
  const { lang, tr } = useApp();
  const [view, setView] = useState('month'); // month | list
  const [month, setMonth] = useState(new Date().getMonth());
  const [year, setYear] = useState(new Date().getFullYear());
  const [filter, setFilter] = useState('All');
  const events = initialEvents || [];

  const filteredEvents = events.filter((e) => {
    if (filter !== 'All' && e.category !== filter) return false;
    const { year: evYear, monthIndex } = eventDateParts(e.event_date);
    return evYear === year && monthIndex === month;
  });

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();

  const monthName = lang === 'ur' ? MONTHS_UR[month] : MONTHS[month];
  const dayLabels = lang === 'ur' ? DAYS_UR : DAYS;
  const categoryLabel = (key) => CATEGORY_LABELS[key]?.[lang === 'ur' ? 'ur' : 'en'] || key;

  const prevMonth = month === 0 ? 11 : month - 1;
  const prevYear = month === 0 ? year - 1 : year;
  const nextMonth = month === 11 ? 0 : month + 1;
  const nextYear = month === 11 ? year + 1 : year;

  const getEventsForDay = (dateStr) => filteredEvents.filter((e) => e.event_date === dateStr);

  return (
    <div className="calendar-page">
      <div className="calendar-header">
        <div className="calendar-nav">
          <Button
            variant="ghost"
            size="sm"
            aria-label={lang === 'ur' ? 'پچھلا مہینہ' : 'Previous month'}
            onClick={() => { setYear(prevYear); setMonth(prevMonth); }}
          >
            <Icon name="chevronLeft" size={16} flipRtl />
          </Button>
          <h2>
            {monthName} {year}
            <span className="calendar-subtitle">
              {lang === 'ur' ? 'تعلیمی کیلنڈر' : 'Academic Calendar'}
            </span>
          </h2>
          <Button
            variant="ghost"
            size="sm"
            aria-label={lang === 'ur' ? 'اگلا مہینہ' : 'Next month'}
            onClick={() => { setYear(nextYear); setMonth(nextMonth); }}
          >
            <Icon name="chevronRight" size={16} flipRtl />
          </Button>
        </div>

        <div className="calendar-controls">
          <FilterChips
            items={['All', 'exam', 'holiday', 'event', 'ptm', 'general'].map((key) => ({
              value: key,
              label: categoryLabel(key === 'All' ? 'all' : key),
            }))}
            active={filter}
            onSelect={setFilter}
            ariaLabel={lang === 'ur' ? 'کیلنڈر کی تقریبات فلٹر کریں' : 'Filter calendar events'}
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
                        {evTitle}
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
                <p>{lang === 'ur' ? 'اس ماہ کوئی ایونٹ درج نہیں' : 'No events are scheduled for this month.'}</p>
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
                      <span className="event-month">
                        {lang === 'ur' ? MONTHS_UR[monthIndex] : MONTHS[monthIndex].slice(0, 3)}
                      </span>
                    </div>
                    <div className="event-content">
                      <div className={`event-tag ${tone}`}>
                        {categoryLabel(cat)}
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
