'use client';
import { useEffect, useState } from 'react';
import { useApp } from '../../components/AppProvider';
import Icon from '../../components/Icons';
import { Badge, Button, EmptyState, FilterChips, SearchBar } from '../../components/ui';

const FAQS = [
  {
    id: 'faq1',
    q: { en: 'How do I apply for admission (Play Group to Class 10)?', ur: 'پلے گروپ تا جماعت دہم داخلے کے لیے درخواست کیسے دیں؟' },
    a: { en: 'Visit the Admissions or Register page, complete the online student details, and bring your child’s B-Form and previous report card for assessment.', ur: 'ایڈمیشن یا رجسٹریشن صفحے پر آن لائن فارم پُر کریں اور ب فارم و سابقہ نتیجہ کارڈ کے ساتھ اسکول تشریف لائیں۔' },
  },
  {
    id: 'faq2',
    q: { en: 'How can parents and students check results and attendance?', ur: 'والدین اور طلبہ نتائج اور حاضری کیسے چیک کر سکتے ہیں؟' },
    a: { en: 'Log in to the Parent Portal or Student Dashboard from the Portals menu to view real-time attendance rings, term grades, and downloadable report cards.', ur: 'پورٹلز مینو سے والدین پورٹل یا اسٹوڈنٹ ڈیش بورڈ کھول کر حاضری، گریڈز اور رزلٹ کارڈ دیکھ سکتے ہیں۔' },
  },
  {
    id: 'faq3',
    q: { en: 'What are the monthly fee payment options?', ur: 'ماہانہ فیس جمع کرانے کے کون سے طریقے دستیاب ہیں؟' },
    a: { en: 'Fees can be paid via bank transfer, JazzCash/Easypaisa, or at the campus Accountant desk. Digital receipts can be downloaded from the Fees page.', ur: 'فیس بینک ٹرانسفر، جاز کیش یا اسکول اکاؤنٹس آفس میں جمع کرائی جا سکتی ہے، اور رسید آن لائن ڈاؤن لوڈ کی جا سکتی ہے۔' },
  },
];

export default function NoticesClient() {
  const { lang, tr, t } = useApp();
  const ur = lang === 'ur';
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [openFaq, setOpenFaq] = useState('');

  useEffect(() => {
    let cancelled = false;
    fetch('/api/notices', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : { notices: [] }))
      .then((data) => {
        if (!cancelled) setNotices(Array.isArray(data.notices) ? data.notices : []);
      })
      .catch(() => setNotices([]))
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const categories = [
    { value: 'All', label: t.common.filterAll },
    { value: 'Exams', label: ur ? 'امتحانات' : 'Exams' },
    { value: 'Events', label: ur ? 'تقریبات' : 'Events' },
    { value: 'Fees', label: ur ? 'فیس' : 'Fees' },
    { value: 'Holidays', label: ur ? 'تعطیلات' : 'Holidays' },
  ];

  const filtered = notices.filter((n) => {
    const matchCat = category === 'All' || n.category === category;
    const text = `${tr(n.title)} ${tr(n.body)}`.toLowerCase();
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

      {loading && <div className="page-loading" role="status" aria-label={t.common.loading}>{t.common.loading}</div>}

      <div className="card" style={{ maxWidth: 820, margin: '0 auto' }}>
        <div className="toolbar">
          <SearchBar
            value={query}
            onChange={setQuery}
            placeholder={t.common.search}
            ariaLabel={t.common.search}
          />
          <FilterChips items={categories} active={category} onSelect={setCategory} ariaLabel="Notice categories" />
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            title={t.common.noResults}
            description={t.common.noResultsDesc}
            action={
              <Button variant="ghost" size="sm" onClick={() => { setQuery(''); setCategory('All'); }}>
                {t.common.resetFilters}
              </Button>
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
                    <b>{tr(n.title)}</b>
                    {n.tag && tr(n.tag) && <Badge tone="amber">{tr(n.tag)}</Badge>}
                    <Badge tone="purple">{tr(n.categoryLabel)}</Badge>
                  </div>
                  <p style={{ marginTop: 4 }}>{tr(n.body)}</p>
                  <small style={{ color: 'var(--muted)' }}>{n.date}</small>
                </div>
              </div>
            ))}
          </div>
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
