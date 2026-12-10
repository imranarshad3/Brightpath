'use client';
import { useState } from 'react';
import { useApp } from '../../components/AppProvider';
import Icon from '../../components/Icons';
import { CtaBand } from '../../components/PublicPages';
import { Badge, Button, FilterChips, Modal } from '../../components/ui';

const ITEMS = [
  { id: 1, cls: 'g1', cat: 'Campus', title: { en: 'BrightPath Main Campus', ur: 'برائٹ پاتھ مرکزی کیمپس' }, desc: { en: 'Modern air-conditioned classrooms, smart boards, and safe play zones in Lahore.', ur: 'لاہور میں جدید ایئر کنڈیشنڈ کلاس رومز، اسمارٹ بورڈز اور محفوظ پلے زون۔' }, icon: 'home' },
  { id: 2, cls: 'g2', cat: 'Academics', title: { en: 'Interactive Classroom Learning', ur: 'انٹرایکٹو کلاس روم تعلیم' }, desc: { en: 'Activity-based Primary & Middle school sessions guided by dedicated teachers.', ur: 'ماہر اساتذہ کی نگرانی میں سرگرمیوں پر مبنی تعلیم۔' }, icon: 'book' },
  { id: 3, cls: 'g3', cat: 'Events', title: { en: 'Annual Sports Day 2026', ur: 'سالانہ اسپورٹس ڈے 2026' }, desc: { en: 'Track races, cricket, badminton, and house spirit across Play Group to Class 10.', ur: 'پلے گروپ تا جماعت دہم دوڑ، کرکٹ اور بیڈمنٹن مقابلے۔' }, icon: 'award' },
  { id: 4, cls: 'g4', cat: 'Academics', title: { en: 'Art, Craft & Creative Studio', ur: 'آرٹ اینڈ کرافٹ اسٹوڈیو' }, desc: { en: 'Hands-on painting, origami, and storytelling corners for early learners.', ur: 'چھوٹے طلبہ کے لیے پینٹنگ، کرافٹ اور کہانی سنانے کے کونے۔' }, icon: 'sparkles' },
  { id: 5, cls: 'g5', cat: 'Academics', title: { en: 'STEM & Science Exhibition', ur: 'سائنس اور روبوٹکس نمائش' }, desc: { en: 'Student-built solar circuits, physics demonstrations, and coding showcases.', ur: 'طلبہ کے تیار کردہ سولر سرکٹس، فزکس ماڈلز اور کوڈنگ پراجیکٹس۔' }, icon: 'gradCap' },
  { id: 6, cls: 'g6', cat: 'Events', title: { en: 'Annual Prize Distribution', ur: 'سالانہ تقسیمِ انعامات تقریب' }, desc: { en: 'Celebrating academic high-achievers, top attendance streaks, and parent community.', ur: 'نمایاں طلبہ، بہترین حاضری اور والدین کے اعزاز میں تقریب۔' }, icon: 'star' },
];

export default function GalleryClient() {
  const { lang, tr, t } = useApp();
  const ur = lang === 'ur';
  const [cat, setCat] = useState('All');
  const [selected, setSelected] = useState(null);

  const cats = [
    { value: 'All', label: t.common.filterAll },
    { value: 'Campus', label: ur ? 'کیمپس' : 'Campus' },
    { value: 'Academics', label: ur ? 'تعلیم' : 'Academics' },
    { value: 'Events', label: ur ? 'تقریبات' : 'Events' },
  ];

  const shown = cat === 'All' ? ITEMS : ITEMS.filter((i) => i.cat === cat);

  return (
    <div className="container page">
      <div className="page-head">
        <span className="eyebrow">{ur ? 'ہماری گیلری' : 'Our Gallery'}</span>
        <h1>{ur ? 'سیکھنے اور خوشی کے لمحات' : 'Moments of Learning & Joy'}</h1>
        <p>{ur ? 'برائٹ پاتھ اسکول کی سرگرمیوں اور کیمپس زندگی کی جھلکیاں۔' : 'Explore campus life, classrooms, STEM fairs, and annual celebrations.'}</p>
      </div>

      <FilterChips items={cats} active={cat} onSelect={setCat} ariaLabel="Gallery category" />

      <div className="gallery-grid">
        {shown.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`gallery-tile ${item.cls}`}
            onClick={() => setSelected(item)}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center', marginBottom: 'auto' }}>
              <span className="badge" style={{ background: 'rgba(255,255,255,0.22)', color: '#fff' }}>
                {item.cat}
              </span>
              <Icon name="eye" size={18} />
            </div>
            <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '1.05rem', marginTop: 18 }}>
              <Icon name={item.icon} size={20} />
              <span>{tr(item.title)}</span>
            </span>
          </button>
        ))}
      </div>

      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title={selected ? tr(selected.title) : ''}
        closeLabel={t.common.close}
        footer={
          <Button variant="ghost" size="sm" onClick={() => setSelected(null)}>
            {t.common.close}
          </Button>
        }
      >
        {selected && (
          <div>
            <div className={`gallery-tile ${selected.cls}`} style={{ minHeight: 160, marginBottom: 16, pointerEvents: 'none' }}>
              <Badge tone="purple">{selected.cat}</Badge>
              <span style={{ fontSize: '1.15rem', marginTop: 12 }}>{tr(selected.title)}</span>
            </div>
            <p>{tr(selected.desc)}</p>
          </div>
        )}
      </Modal>
      <CtaBand />
    </div>
  );
}
