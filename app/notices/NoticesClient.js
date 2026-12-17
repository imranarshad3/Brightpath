'use client';
import { useEffect, useState } from 'react';
import { useApp } from '../../components/AppProvider';
import Icon from '../../components/Icons';
import { Badge, Button, EmptyState, FilterChips, SearchBar } from '../../components/ui';
import { formatNotices } from '../../lib/noticeFormat';

const FAQS = [
  {
    id: 'faq1',
    q: { en: 'How do I apply for admission (Play Group to Class 10)?', ur: 'پلے گروپ تا جماعت دہم داخلے کے لیے درخواست کیسے دیں؟' },
    a: { en: 'Visit the Admissions or Register page, complete the online student details, and bring your child’s B-Form and previous report card for assessment.', ur: 'ایڈمیشن یا رجسٹریشن صفحے پر آن لائن فارم پُر کریں اور ب فارم و سابقہ نتیجہ کارڈ کے ساتھ اسکول تشریف لائیں۔' },
  },
  {
    id: 'faq2',
    q: { en: 'How can parents and students check results and attendance?', ur: 'والدین اور طلبہ نتائج اور حاضری کیسے چیک کر سکتے ہیں؟' },
    a: { en: 'Log in to the Parent Portal or Student Dashboard from the Portals menu to view recorded attendance, term grades, and result cards.', ur: 'پورٹلز مینو سے والدین پورٹل یا اسٹوڈنٹ ڈیش بورڈ کھول کر حاضری، گریڈز اور رزلٹ کارڈ دیکھ سکتے ہیں۔' },
  },
  {
    id: 'faq3',
    q: { en: 'What are the monthly fee payment options?', ur: 'ماہانہ فیس جمع کرانے کے کون سے طریقے دستیاب ہیں؟' },
    a: { en: 'Fees can be paid via bank transfer, JazzCash/Easypaisa, or at the campus Accountant desk. A payment summary can be downloaded from the Fees page.', ur: 'فیس بینک ٹرانسفر، جاز کیش یا اسکول اکاؤنٹس آفس میں جمع کرائی جا سکتی ہے، اور ادائیگی کا خلاصہ فیس صفحے سے ڈاؤن لوڈ کیا جا سکتا ہے۔' },
  },
];

export default function NoticesClient() {
  const { lang, tr, t } = useApp();
  const ur = lang === 'ur';
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [openFaq, setOpenFaq] = useState('');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch('/api/notices', { cache: 'no-store' });
        if (!res.ok) throw new Error('load failed');
        const data = await res.json();
        if (!cancelled) {
          setNotices(Array.isArray(data.notices) ? data.notices : []);
          setLoadError(false);
        }
      } catch {
        if (!cancelled) {
          setNotices([]);
          setLoadError(true);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const categories = [
    { value: 'All', label: t.common.filterAll },
    { value: 'Exams', label: ur ? 'امتحانات' : 'Exams' },
    { value: 'Events', label: ur ? 'تقریبات' : 'Events' },
    { value: 'Fees', label: ur ? 'فیس' : 'Fees' },
    { value: 'Holidays', label: ur ? 'تعطیلات' : 'Holidays' },
  ];

  const localized = formatNotices(notices, lang);
  const filtered = localized.filter((n) => {
    const matchCat = category === 'All' || n.category.toLowerCase() === category.toLowerCase();
    const text = `${n.title} ${n.body}`.toLowerCase();
    const matchQ = !query.trim() || text.includes(query.trim().toLowerCase());
    return matchCat && matchQ;
  });

  return (
    <div className="container page">
      <div className="page-head">
        <span className="eyebrow">{ur ? 'نوٹس بورڈ' : 'Notice Board'}</span>
        <h1>{ur ? 'تازہ ترین اعلانات و اطلاعات' : 'Latest Notices & Announcements'}</h1>
        <p>{ur ? 'اسکول کے امتحانات، تقریبات اور فیس شیڈول سے باخبر رہیں۔' : 'Stay updated with exam schedules, PTM dates, fees, and school announcements.'}</p>
      </div>

      <div className="card" style={{ maxWidth: 820, margin: '0 auto' }}>
        {loading ? (
          <div className="page-loading" role="status" aria-label={t.common.loading}>
            {ur ? 'اعلانات لوڈ ہو رہے ہیں…' : 'Loading notices…'}
          </div>
        ) : loadError ? (
          <EmptyState
            title={ur ? 'اعلانات لوڈ نہیں ہو سکے' : 'Notices could not be loaded'}
            description={ur ? 'براہ کرم صفحہ ری فریش کریں یا بعد میں دوبارہ کوشش کریں۔' : 'Please refresh the page or try again later.'}
          />
        ) : (
          <>
            <div className="toolbar">
              <SearchBar
                value={query}
                onChange={setQuery}
                placeholder={t.common.search}
                ariaLabel={t.common.search}
              />
              <FilterChips items={categories} active={category} onSelect={setCategory} ariaLabel={ur ? 'اعلانات کی اقسام' : 'Notice categories'} />
            </div>

            {filtered.length === 0 ? (
              <EmptyState
                title={localized.length === 0 ? (ur ? 'ابھی کوئی اعلان شائع نہیں ہوا' : 'No notices have been published yet') : t.common.noResults}
                description={
                  localized.length === 0
                    ? (ur ? 'اسکول کے شائع کردہ اعلانات یہاں نظر آئیں گے۔' : 'Notices published by the school will appear here.')
                    : t.common.noResultsDesc
                }
                action={
                  localized.length > 0 ? (
                    <Button variant="ghost" size="sm" onClick={() => { setQuery(''); setCategory('All'); }}>
                      {t.common.resetFilters}
                    </Button>
                  ) : null
                }
              />
            ) : (
          <div>
            {filtered.map((n) => (
              <div key={n.id} className="notice">
                <div className="icon-tile tile-purple" style={{ width: 44, height: 44, margin: 0, flex: 'none' }}>
                  <Icon name="bell" size={20} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                    <b>{n.title}</b>
                    <Badge tone="purple">{n.categoryLabel}</Badge>
                  </div>
                  <p style={{ marginTop: 4 }}>{n.body}</p>
                  {n.date && <small style={{ color: 'var(--muted)' }}>{n.date}</small>}
                </div>
              </div>
            ))}
          </div>
            )}
          </>
        )}
      </div>

      <section className="section">
        <div className="card" style={{ maxWidth: 820, margin: '0 auto' }}>
          <h2 style={{ marginBottom: 12 }}>{ur ? 'اکثر پوچھے گئے سوالات' : 'Frequently Asked Questions'}</h2>
          {FAQS.map((f) => {
            const expanded = openFaq === f.id;
            return (
              <div key={f.id}>
                <button
                  type="button"
                  className="faq-btn"
                  aria-expanded={expanded}
                  onClick={() => setOpenFaq(expanded ? '' : f.id)}
                >
                  <span>{tr(f.q)}</span>
                  <Icon name="chevronDown" size={18} />
                </button>
                {expanded && <div className="faq-answer">{tr(f.a)}</div>}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
