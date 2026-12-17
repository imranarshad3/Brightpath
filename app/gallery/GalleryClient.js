'use client';
import { useState } from 'react';
import { useApp } from '../../components/AppProvider';
import Icon from '../../components/Icons';
import { CtaBand } from '../../components/PublicPages';
import { Badge, Button, FilterChips, Modal } from '../../components/ui';

const CAT_LABELS = {
  Campus: { en: 'Campus', ur: 'کیمپس' },
  Academics: { en: 'Academics', ur: 'تعلیم' },
  Events: { en: 'Events', ur: 'تقریبات' },
};

const ITEMS = [
  { id: 1, cls: 'g1', cat: 'Campus', title: { en: 'Campus & Classrooms', ur: 'کیمپس اور کلاس رومز' }, desc: { en: 'Learning spaces used by Primary, Middle and Secondary sections.', ur: 'پرائمری، مڈل اور سیکنڈری سیکشنز کے لیے تعلیمی جگہیں۔' }, icon: 'home' },
  { id: 2, cls: 'g2', cat: 'Academics', title: { en: 'Classroom Learning', ur: 'کلاس روم میں تعلیم' }, desc: { en: 'Daily lessons and activities across Play Group to Class 10.', ur: 'پلے گروپ سے جماعت دہم تک روزانہ کے اسباق اور سرگرمیاں۔' }, icon: 'book' },
  { id: 3, cls: 'g3', cat: 'Events', title: { en: 'Sports & Physical Activity', ur: 'کھیل اور جسمانی سرگرمیاں' }, desc: { en: 'Team games and physical activity for students across sections.', ur: 'تمام سیکشنز کے طلبہ کے لیے ٹیم گیمز اور جسمانی سرگرمیاں۔' }, icon: 'award' },
  { id: 4, cls: 'g4', cat: 'Academics', title: { en: 'Art & Creative Expression', ur: 'فن اور تخلیقی اظہار' }, desc: { en: 'Drawing, craft and storytelling activities for young learners.', ur: 'چھوٹے طلبہ کے لیے ڈرائنگ، کرافٹ اور کہانی سنانے کی سرگرمیاں۔' }, icon: 'sparkles' },
  { id: 5, cls: 'g5', cat: 'Academics', title: { en: 'Science & Discovery', ur: 'سائنس اور دریافت' }, desc: { en: 'Hands-on science activities and classroom demonstrations.', ur: 'عملی سائنسی سرگرمیاں اور کلاس روم مظاہرے۔' }, icon: 'gradCap' },
  { id: 6, cls: 'g6', cat: 'Events', title: { en: 'Assemblies & Recognition', ur: 'اسمبلی اور پذیرائی' }, desc: { en: 'School assemblies and student recognition moments.', ur: 'اسکول اسمبلیاں اور طلبہ کی پذیرائی کے لمحات۔' }, icon: 'star' },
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
        <p>{ur ? 'برائٹ پاتھ اسکول کی سرگرمیوں اور کیمپس زندگی کی جھلکیاں۔' : 'Highlights of learning, activities and school life across Primary, Middle and Secondary.'}</p>
      </div>

      <FilterChips items={cats} active={cat} onSelect={setCat} ariaLabel={ur ? 'گیلری کی قسم' : 'Gallery category'} />

      <div className="gallery-grid">
        {shown.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`gallery-tile ${item.cls}`}
            onClick={() => setSelected(item)}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center', marginBottom: 'auto' }}>
              <span className="badge" style={{ background: 'var(--surface-3)', color: 'var(--ink)' }}>
                {CAT_LABELS[item.cat]?.[lang] || item.cat}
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
              <Badge tone="purple">{CAT_LABELS[selected.cat]?.[lang] || selected.cat}</Badge>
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
