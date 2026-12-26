'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useApp } from './AppProvider';
import Icon from './Icons';
import { Avatar, Badge, Button, EmptyState } from './ui';
import CourseCard from './CourseCard';
import { ACADEMIC_SECTIONS, COURSES, EXAM_SCHEDULE_SECONDARY, INITIAL_TEACHERS, RECORDED_LECTURES, TIMETABLE, TIMETABLE_DAYS, TIMETABLE_SLOTS } from '../lib/schoolData';
import { SCHOOL_CONTACT, hasSchoolContact } from '../lib/siteConfig';
import {
  ACHIEVEMENTS,
  ADMISSION_DOCUMENTS,
  DEPARTMENTS,
  FACILITIES,
  FAQ_SETS,
  FEE_STRUCTURE,
  FEE_STRUCTURE_FOOTNOTES,
  GALLERY_PHOTOS,
  LEARNING_JOURNEY,
  LMS_STEPS,
  SOCIAL_LINKS,
  TESTIMONIALS,
} from '../lib/marketingData';

/* --------------------------------------------------------------------------- */
/* Shared primitives                                                            */
/* --------------------------------------------------------------------------- */

export function SectionHead({ eyebrow, title, lead, icon = 'star', id }) {
  const { lang } = useApp();
  const ur = lang === 'ur';
  return (
    <div className="section-head">
      <span className="eyebrow">
        <Icon name={icon} size={14} />
        <span>{typeof eyebrow === 'object' ? (ur ? eyebrow.ur : eyebrow.en) : eyebrow}</span>
      </span>
      <h2 id={id}>{typeof title === 'object' ? (ur ? title.ur : title.en) : title}</h2>
      {lead && <p>{typeof lead === 'object' ? (ur ? lead.ur : lead.en) : lead}</p>}
    </div>
  );
}

export function PageHero({ eyebrow, title, lead, children, actions }) {
  const { lang } = useApp();
  const ur = lang === 'ur';
  const tx = (v) => (typeof v === 'object' ? (ur ? v.ur : v.en) : v);
  return (
    <div className="page-head page-hero">
      <span className="eyebrow">
        <Icon name="star" size={13} />
        <span>{tx(eyebrow)}</span>
      </span>
      <h1>{tx(title)}</h1>
      {lead && <p>{tx(lead)}</p>}
      {(actions || children) && (
        <div className="page-hero-actions">
          {actions}
          {children}
        </div>
      )}
    </div>
  );
}

function Stars({ count = 5 }) {
  return (
    <span className="stars" aria-label={`${count} out of 5`}>
      {Array.from({ length: 5 }, (_, i) => (
        <Icon key={i} name="star" size={14} className={i < count ? 'on' : ''} />
      ))}
    </span>
  );
}

/* --------------------------------------------------------------------------- */
/* Testimonials                                                                 */
/* --------------------------------------------------------------------------- */

export function TestimonialsSection({ items = TESTIMONIALS, eyebrow, title, lead }) {
  const { lang } = useApp();
  const ur = lang === 'ur';
  const [index, setIndex] = useState(0);
  const visible = items.slice(0, 3);

  useEffect(() => {
    if (items.length < 4 || typeof window === 'undefined') return undefined;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    if (reduce) return undefined;
    const id = setInterval(() => setIndex((i) => (i + 1) % items.length), 6500);
    return () => clearInterval(id);
  }, [items.length]);

  const rotate = items.length > 3;
  const shown = rotate
    ? Array.from({ length: 3 }, (_, i) => items[(index + i) % items.length])
    : visible;

  return (
    <section className="section testimonials" aria-labelledby="testimonials-title">
      <div className="testimonials-intro">
        <span className="eyebrow">
          <Icon name="heart" size={14} />
          <span>{eyebrow || (ur ? 'خاندانوں کی رائے' : 'From our families')}</span>
        </span>
        <h2 id="testimonials-title">
          {title || (ur ? 'والدین اور اساتذہ کیا کہتے ہیں' : 'What parents and teachers say')}
        </h2>
        <p>{lead || (ur ? 'برائٹ پاتھ میں روزانہ کا تجربہ، ان لوگوں کی زبانی جو یہاں رہتے ہیں۔' : 'Everyday life at BrightPath, in the words of the people who live it.')}</p>
        {rotate && (
          <div className="testimonials-nav" role="group" aria-label={ur ? 'testimonial navigate' : 'Testimonial navigation'}>
            <button type="button" className="round-btn" aria-label={ur ? 'پچھلا' : 'Previous'} onClick={() => setIndex((i) => (i - 1 + items.length) % items.length)}>
              <Icon name="arrowLeft" size={16} />
            </button>
            <button type="button" className="round-btn" aria-label={ur ? 'اگلا' : 'Next'} onClick={() => setIndex((i) => (i + 1) % items.length)}>
              <Icon name="arrowRight" size={16} />
            </button>
          </div>
        )}
      </div>
      <div className="testimonials-grid">
        {shown.map((item, i) => (
          <figure key={`${item.id}-${i}`} className="card testimonial-card">
            <Stars count={item.stars} />
            <blockquote>{ur ? item.quote.ur : item.quote.en}</blockquote>
            <figcaption>
              <img src={item.avatar} alt="" width="46" height="46" loading="lazy" />
              <span>
                <b>{item.name}</b>
                <small>{ur ? item.role.ur : item.role.en}</small>
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

/* --------------------------------------------------------------------------- */
/* FAQ accordion                                                                */
/* --------------------------------------------------------------------------- */

export function FaqAccordion({ set = 'admissions', items, eyebrow, title, lead, id = 'faq', showContact = true }) {
  const { lang } = useApp();
  const ur = lang === 'ur';
  const rows = items || FAQ_SETS[set] || [];
  if (rows.length === 0) return null;

  return (
    <section className="section faq" aria-labelledby={`${id}-title`}>
      <div className="faq-intro">
        <span className="eyebrow">
          <Icon name="support" size={14} />
          <span>{eyebrow || (ur ? 'سوالات' : 'Questions')}</span>
        </span>
        <h2 id={`${id}-title`}>{title || (ur ? 'اکثر پوچھے گئے سوالات' : 'Frequently asked questions')}</h2>
        <p>{lead || (ur ? 'جو بات آپ جاننا چاہتے ہیں، یہاں جواب موجود ہے۔' : 'The answers parents look for first, in one place.')}</p>
        {showContact && (
          <Link href="/contact" className="btn btn-ghost">
            <Icon name="mail" size={16} />
            <span>{ur ? 'ہم سے رابطہ کریں' : 'Ask us anything'}</span>
          </Link>
        )}
      </div>
      <div className="faq-list">
        {rows.map((row, i) => (
          <details key={row.q.en} className="faq-item" open={i === 0}>
            <summary>
              <span>{ur ? row.q.ur : row.q.en}</span>
              <Icon name="chevronDown" size={18} />
            </summary>
            <div className="faq-answer">
              <p>{ur ? row.a.ur : row.a.en}</p>
              {row.link && (
                <Link href={row.link.href}>{ur ? row.link.ur : row.link.en}</Link>
              )}
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}

/* --------------------------------------------------------------------------- */
/* Faculty                                                                      */
/* --------------------------------------------------------------------------- */

export function FacultyGrid({ limit, eyebrow, title, lead }) {
  const { lang } = useApp();
  const ur = lang === 'ur';
  const rows = limit ? INITIAL_TEACHERS.slice(0, limit) : INITIAL_TEACHERS;
  return (
    <section className="section" aria-labelledby="faculty-title">
      <SectionHead
        eyebrow={eyebrow || (ur ? 'ہماری فیکلٹی' : 'Our Faculty')}
        title={title || (ur ? 'تجربہ کار اور شفیق اساتذہ' : 'Experienced, caring teachers')}
        lead={lead || (ur ? 'ہر سیکشن کے لیے موضوع وار اساتذہ جو ہر طالب علم کو نام سے جانتے ہیں۔' : 'Subject specialists for every section who know each learner by name.')}
        icon="users"
        id="faculty-title"
      />
      <div className="grid grid-3 faculty-grid">
        {rows.map((teacher) => (
          <article key={teacher.id} className="card faculty-card">
            <Avatar name={teacher.name} size={54} />
            <div className="faculty-card-body">
              <h3>{teacher.name}</h3>
              <p className="faculty-subject">{teacher.subject}</p>
              <p className="faculty-classes">
                <Icon name="users" size={14} /> {teacher.classes}
              </p>
            </div>
            <Badge tone={teacher.status === 'Active' ? 'purple' : 'amber'}>
              {teacher.status === 'Active' ? (ur ? 'فعال' : 'Active') : ur ? 'چھٹی پر' : 'On leave'}
            </Badge>
          </article>
        ))}
      </div>
    </section>
  );
}

/* --------------------------------------------------------------------------- */
/* Facilities, achievements, journey                                            */
/* --------------------------------------------------------------------------- */

export function FacilitiesSection({ eyebrow, title, lead }) {
  const { lang } = useApp();
  const ur = lang === 'ur';
  return (
    <section className="section" aria-labelledby="facilities-title">
      <SectionHead
        eyebrow={eyebrow || (ur ? 'سہولیات' : 'Facilities')}
        title={title || (ur ? 'کیمپس میں کیا کیا ہے' : 'Everything on campus')}
        lead={lead || (ur ? 'لیبارٹری سے لے کر کھیل کے میدان تک — سیکھنے کے لیے مکمل سہولت۔' : 'From laboratories to the playing field — the full setting for learning.')}
        icon="school"
        id="facilities-title"
      />
      <div className="grid grid-3">
        {FACILITIES.map((f) => (
          <article key={f.id} className="card facility-card">
            <div className={`icon-tile ${f.tile}`}>
              <Icon name={f.icon} size={24} />
            </div>
            <h3>{ur ? f.title.ur : f.title.en}</h3>
            <p>{ur ? f.desc.ur : f.desc.en}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export function AchievementsStrip({ items = ACHIEVEMENTS }) {
  const { lang } = useApp();
  const ur = lang === 'ur';
  return (
    <section className="section achievements" aria-labelledby="achievements-title">
      <div className="section-head">
        <span className="eyebrow">
          <Icon name="award" size={14} />
          <span>{ur ? 'کامیابیاں' : 'Achievements'}</span>
        </span>
        <h2 id="achievements-title">{ur ? 'جو ہم ساتھ لائے ہیں' : 'What our learners have brought home'}</h2>
      </div>
      <div className="achievements-row">
        {items.map((a) => (
          <div key={a.id} className="achievement">
            <span className="achievement-icon" aria-hidden="true">
              <Icon name={a.icon} size={20} />
            </span>
            <b className="num">{typeof a.value === 'object' ? (ur ? a.value.ur : a.value.en) : a.value}</b>
            <span>{ur ? a.label.ur : a.label.en}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

export function LearningJourney() {
  const { lang } = useApp();
  const ur = lang === 'ur';
  return (
    <section className="section journey" aria-labelledby="journey-title">
      <SectionHead
        eyebrow={ur ? 'سیکھنے کا سفر' : 'The learning journey'}
        title={ur ? 'پلے گروپ سے میٹرک تک' : 'From first day to matric'}
        lead={ur ? 'ہر مرحلے پر عمر کے مطابق تعلیم، ایک ہی ڈیجیٹل نظام میں۔' : 'Age-appropriate teaching at every stage, all inside one digital system.'}
        icon="gradCap"
        id="journey-title"
      />
      <ol className="journey-track">
        {LEARNING_JOURNEY.map((step, i) => (
          <li key={step.id} className="journey-step">
            <span className="journey-index num">{String(i + 1).padStart(2, '0')}</span>
            <div className="journey-meta">
              <span className="journey-stage">{ur ? step.stage.ur : step.stage.en}</span>
              <span className="journey-age">{ur ? step.age.ur : step.age.en}</span>
            </div>
            <h3>{ur ? step.title.ur : step.title.en}</h3>
            <p>{ur ? step.desc.ur : step.desc.en}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

/* --------------------------------------------------------------------------- */
/* Admissions support sections                                                  */
/* --------------------------------------------------------------------------- */

export function AdmissionChecklist() {
  const { lang } = useApp();
  const ur = lang === 'ur';
  return (
    <section className="section" aria-labelledby="docs-title">
      <div className="grid grid-2 docs-grid">
        <div>
          <SectionHead
            eyebrow={ur ? 'دستاویزات' : 'Documents'}
            title={ur ? 'ساتھ کیا لانا ہے' : 'What to bring'}
            lead={ur ? 'داخلے کے روز یہ چیزیں ہاتھ میں ہوں تو عمل تیز ہو جاتا ہے۔' : 'Having these ready on the day keeps the admission visit quick.'}
            icon="fileText"
            id="docs-title"
          />
          <Link href="#apply" className="btn">
            <span>{ur ? 'آن لائن درخواست دیں' : 'Start the application'}</span>
            <Icon name="arrowRight" size={16} flipRtl />
          </Link>
        </div>
        <ul className="checklist card">
          {ADMISSION_DOCUMENTS.map((d) => (
            <li key={d.text.en}>
              <span className="checklist-icon" aria-hidden="true">
                <Icon name={d.icon} size={17} />
              </span>
              <span>{ur ? d.text.ur : d.text.en}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function FeeStructureSection({ id = 'fees' }) {
  const { lang } = useApp();
  const ur = lang === 'ur';
  const money = (n) => `PKR ${n.toLocaleString('en-PK')}`;
  return (
    <section className="section fee-structure" id={id} aria-labelledby="fees-title">
      <SectionHead
        eyebrow={ur ? 'فیس کی ساخت' : 'Fee structure'}
        title={ur ? 'شفاف ماہانہ فیس' : 'Clear monthly tuition'}
        lead={ur ? 'سیکشن کے لیے ایک نگاہ میں فیس — کوئی چھپی ہوئی رقم نہیں।' : 'One glance at what each section costs — nothing hidden.'}
        icon="wallet"
        id="fees-title"
      />
      <div className="table-scroll card fee-table-card">
        <table className="table fee-table">
          <thead>
            <tr>
              <th scope="col">{ur ? 'سیکشن' : 'Section'}</th>
              <th scope="col">{ur ? 'جماعتیں' : 'Classes'}</th>
              <th scope="col" className="num">{ur ? 'ماہانہ فیس' : 'Monthly tuition'}</th>
              <th scope="col" className="num">{ur ? 'داخلہ فیس (یک بار)' : 'Admission (one-time)'}</th>
              <th scope="col" className="num">{ur ? 'سالانہ فنڈز' : 'Annual funds'}</th>
            </tr>
          </thead>
          <tbody>
            {FEE_STRUCTURE.map((row) => (
              <tr key={row.id}>
                <td data-label={ur ? 'سیکشن' : 'Section'}>
                  <b>{ur ? row.section.ur : row.section.en}</b>
                  <small className="fee-note">{ur ? row.note.ur : row.note.en}</small>
                </td>
                <td data-label={ur ? 'جماعتیں' : 'Classes'}>{ur ? row.classes.ur : row.classes.en}</td>
                <td data-label={ur ? 'ماہانہ فیس' : 'Monthly tuition'} className="num fee-amount">{money(row.monthly)}</td>
                <td data-label={ur ? 'داخلہ فیس' : 'Admission fee'} className="num">{money(row.admission)}</td>
                <td data-label={ur ? 'سالانہ فنڈز' : 'Annual funds'} className="num">{money(row.annual)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="fee-footnotes">
        {FEE_STRUCTURE_FOOTNOTES.map((note) => (
          <li key={note.en}>
            <Icon name="checkCircle" size={15} /> <span>{ur ? note.ur : note.en}</span>
          </li>
        ))}
      </ul>
      <div className="section-more">
        <Link href="/contact" className="btn btn-ghost">
          <span>{ur ? 'اکاؤنٹس سے رابطہ کریں' : 'Talk to the accounts office'}</span>
          <Icon name="arrowRight" size={16} flipRtl />
        </Link>
      </div>
    </section>
  );
}

/* --------------------------------------------------------------------------- */
/* Contact sections                                                             */
/* --------------------------------------------------------------------------- */

export function DepartmentContacts() {
  const { lang } = useApp();
  const ur = lang === 'ur';
  const has = hasSchoolContact();
  return (
    <section className="section" aria-labelledby="departments-title">
      <SectionHead
        eyebrow={ur ? 'رابطے کے ذریعے' : 'Who to reach'}
        title={ur ? 'ہر موضوع کی الگ ڈیسک' : 'A desk for every question'}
        lead={ur ? 'پہچانیے آپ کس سے بات کرنا چاہتے ہیں — رابطہ صفحہ باقی کام سنبھالے گا۔' : 'Find the right desk first — the contact page handles the rest.'}
        icon="mail"
        id="departments-title"
      />
      <div className="grid grid-4">
        {DEPARTMENTS.map((d) => (
          <article key={d.id} className="card department-card">
            <div className="icon-tile tile-purple">
              <Icon name={d.icon} size={22} />
            </div>
            <h3>{ur ? d.title.ur : d.title.en}</h3>
            <p>{ur ? d.desc.ur : d.desc.en}</p>
            {has && SCHOOL_CONTACT.phone && (
              <a className="department-reach" href={`tel:${SCHOOL_CONTACT.phone.replace(/\s+/g, '')}`} dir="ltr">
                <Icon name="phone" size={14} /> {SCHOOL_CONTACT.phone}
              </a>
            )}
            {has && SCHOOL_CONTACT.email && !SCHOOL_CONTACT.phone && (
              <a className="department-reach" href={`mailto:${SCHOOL_CONTACT.email}`}>
                <Icon name="mail" size={14} /> {SCHOOL_CONTACT.email}
              </a>
            )}
            {!has && (
              <Link className="department-reach" href="/contact">
                <Icon name="arrowRight" size={14} /> {ur ? 'رابطہ کریں' : 'Contact us'}
              </Link>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}

export function OfficeHoursCard() {
  const { lang } = useApp();
  const ur = lang === 'ur';
  const hours = ur ? SCHOOL_CONTACT.hoursUr || SCHOOL_CONTACT.hours : SCHOOL_CONTACT.hours;
  if (!hours) return null;
  return (
    <div className="card office-hours">
      <span className="icon-tile tile-amber">
        <Icon name="clock" size={22} />
      </span>
      <h3>{ur ? 'دفتر کے اوقات' : 'Office hours'}</h3>
      <p>{hours}</p>
      {SCHOOL_CONTACT.address && (
        <p className="office-address">
          <Icon name="mapPin" size={15} /> {ur ? SCHOOL_CONTACT.addressUr || SCHOOL_CONTACT.address : SCHOOL_CONTACT.address}
        </p>
      )}
    </div>
  );
}

export function SocialLinks({ className = '', label = true }) {
  const { lang } = useApp();
  const ur = lang === 'ur';
  if (SOCIAL_LINKS.length === 0) return null;
  return (
    <div className={`social-links ${className}`.trim()}>
      {label && <span className="social-label">{ur ? 'ہمیں فالو کریں' : 'Follow the school'}</span>}
      <div className="social-dots">
        {SOCIAL_LINKS.map((s) => (
          <a key={s.id} href={s.url} target="_blank" rel="noopener noreferrer" aria-label={s.label} title={s.label}>
            <Icon name={s.icon} size={17} />
          </a>
        ))}
      </div>
    </div>
  );
}

export function NewsletterSignup({ compact = false }) {
  const { lang, showToast } = useApp();
  const ur = lang === 'ur';
  const [email, setEmail] = useState('');
  const [state, setState] = useState('idle');

  async function handleSubmit(e) {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showToast(ur ? 'درست ای میل درج کریں' : 'Please enter a valid email address');
      return;
    }
    setState('saving');
    try {
      const res = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      if (!res.ok && res.status !== 409) throw new Error('failed');
      setState('done');
      setEmail('');
      showToast(ur ? 'شکریہ! آپ نئے تازہ خبروں کی فہرست میں شامل ہیں۔' : 'Thank you — you are on the notice list.');
    } catch {
      setState('idle');
      showToast(ur ? 'سبسکرائیب نہیں ہو سکی، دوبارہ کوشش کریں۔' : 'Could not subscribe. Please try again.');
    }
  }

  if (state === 'done') {
    return (
      <div className={`newsletter-signup ${compact ? 'compact' : ''}`.trim()} role="status">
        <span className="newsletter-icon" aria-hidden="true">
          <Icon name="checkCircle" size={20} />
        </span>
        <div>
          <b>{ur ? 'آپ شامل ہیں!' : "You're on the list!"}</b>
          <p>{ur ? 'ہم نئے اعلانات ای میل میں بھیجیں گے۔' : 'We will send new notices straight to your inbox.'}</p>
        </div>
      </div>
    );
  }

  return (
    <form className={`newsletter-signup ${compact ? 'compact' : ''}`.trim()} onSubmit={handleSubmit} noValidate>
      <div className="newsletter-copy">
        <b>{ur ? 'اعلانات سب سے پہلے' : 'Notices, first'}</b>
        <p>{ur ? 'داخلے، تاریخیں اور نتائج کی اطلاعات — ایک بار سبسکرائب کریں۔' : 'Admissions, dates and results — one subscription for the lot.'}</p>
      </div>
      <div className="newsletter-field">
        <label className="sr-only" htmlFor="newsletter-email">
          {ur ? 'ای میل' : 'Email'}
        </label>
        <input
          id="newsletter-email"
          type="email"
          className="input"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          autoComplete="email"
        />
        <Button type="submit" loading={state === 'saving'}>
          <span>{ur ? 'سبسکرائب' : 'Subscribe'}</span>
        </Button>
      </div>
      <small className="newsletter-note">
        {ur ? 'صرف اسکول کے اعلانات۔ کبھی بھی ان سبسکرائب کریں۔' : 'School notices only. Unsubscribe any time.'}
      </small>
    </form>
  );
}

/* --------------------------------------------------------------------------- */
/* Gallery                                                                      */
/* --------------------------------------------------------------------------- */

export function GalleryPreview({ limit = 4, eyebrow, title, lead }) {
  const { lang } = useApp();
  const ur = lang === 'ur';
  const shown = GALLERY_PHOTOS.slice(0, limit);
  return (
    <section className="section" aria-labelledby="gallery-preview-title">
      <SectionHead
        eyebrow={eyebrow || (ur ? 'کیمپس منظر' : 'Campus moments')}
        title={title || (ur ? 'گیلری سے جھلکیاں' : 'Glimpses from the gallery')}
        lead={lead || (ur ? 'کلاس روم سے سپورٹس ڈے تک، برائٹ پاتھ کی روزانہ کی زندگی۔' : 'From classrooms to sports day, everyday life at BrightPath.')}
        icon="eye"
        id="gallery-preview-title"
      />
      <div className="gallery-preview-grid">
        {shown.map((photo, i) => (
          <Link key={photo.id} href="/gallery" className={`gallery-preview-tile tile-${i % 4}`}>
            <img src={photo.src} alt={ur ? photo.title.ur : photo.title.en} loading="lazy" width="640" height="480" />
            <span className="gallery-preview-caption">
              <b>{ur ? photo.title.ur : photo.title.en}</b>
              <small>{ur ? photo.desc.ur : photo.desc.en}</small>
            </span>
          </Link>
        ))}
      </div>
      <div className="section-more">
        <Link href="/gallery" className="btn btn-ghost">
          <span>{ur ? 'پوری گیلری دیکھیں' : 'Open the gallery'}</span>
          <Icon name="arrowRight" size={16} flipRtl />
        </Link>
      </div>
    </section>
  );
}

/* --------------------------------------------------------------------------- */
/* Events                                                                       */
/* --------------------------------------------------------------------------- */

const EVENT_CATEGORY_LABELS = {
  exam: { en: 'Exams', ur: 'امتحانات' },
  holiday: { en: 'Holidays', ur: 'تعطیلات' },
  event: { en: 'Events', ur: 'تقریبات' },
  meeting: { en: 'Meetings', ur: 'ملاقاتیں' },
  general: { en: 'School', ur: 'اسکول' },
};

const EVENT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Shape an `academic_events` row for the UpcomingEvents list. */
export function shapeCalendarEvent(row) {
  if (!row) return null;
  const date = row.event_date ? new Date(`${row.event_date}T00:00:00`) : null;
  const categoryKey = String(row.category || 'general').toLowerCase();
  return {
    id: row.id,
    day: date ? String(date.getDate()).padStart(2, '0') : '—',
    month: date ? EVENT_MONTHS[date.getMonth()] : '',
    title: row.title,
    titleUr: row.title_ur || row.title,
    category: EVENT_CATEGORY_LABELS[categoryKey]
      ? EVENT_CATEGORY_LABELS[categoryKey].en
      : String(row.category || ''),
    categoryUr: EVENT_CATEGORY_LABELS[categoryKey]
      ? EVENT_CATEGORY_LABELS[categoryKey].ur
      : String(row.category || ''),
    time: row.start_time ? String(row.start_time).slice(0, 5) : '',
    sortKey: row.event_date || '',
  };
}

export function UpcomingEvents({ events = [], limit = 4 }) {
  const { lang } = useApp();
  const ur = lang === 'ur';
  const rows = events
    .map(shapeCalendarEvent)
    .filter(Boolean)
    .filter((e) => !e.sortKey || e.sortKey >= new Date().toISOString().slice(0, 10))
    .slice(0, limit);

  return (
    <section className="section" aria-labelledby="events-title">
      <SectionHead
        eyebrow={ur ? 'کیلنڈر' : 'Calendar'}
        title={ur ? 'آنے والی تقاریر' : 'Coming up on campus'}
        lead={ur ? 'امتحانات، ملاقاتیں اور تعطیلات — مکمل تاریخیں ایک جگہ۔' : 'Exams, meetings and holidays — every date in one place.'}
        icon="calendar"
        id="events-title"
      />
      {rows.length === 0 ? (
        <div className="card">
          <EmptyState
            title={ur ? 'ابھی کوئی تقریب مقرر نہیں' : 'No events scheduled yet'}
            description={ur ? 'تقریبات جاری ہوتے ہیں یہاں نظر آئیں گی۔' : 'Published events will appear here as soon as they are set.'}
          />
        </div>
      ) : (
        <ul className="event-list">
          {rows.map((event, i) => (
            <li key={event.id || i} className="event-row">
              <span className="event-date num">
                <b>{event.day || event.dayOfMonth || '—'}</b>
                <small>{event.month || ''}</small>
              </span>
              <div className="event-body">
                <h3>{ur ? event.titleUr || event.title : event.title}</h3>
                <p>
                  {event.category && <span className="badge badge-purple">{ur ? event.categoryUr : event.category}</span>}
                  {event.time && <span className="event-time"><Icon name="clock" size={13} /> {event.time}</span>}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
      <div className="section-more">
        <Link href="/calendar" className="btn btn-ghost">
          <span>{ur ? 'مکمل تعلیمی کیلنڈر' : 'Full academic calendar'}</span>
          <Icon name="arrowRight" size={16} flipRtl />
        </Link>
      </div>
    </section>
  );
}

/* --------------------------------------------------------------------------- */
/* LMS sections                                                                 */
/* --------------------------------------------------------------------------- */

export function LmsHowItWorks() {
  const { lang } = useApp();
  const ur = lang === 'ur';
  return (
    <section className="section" aria-labelledby="how-title">
      <SectionHead
        eyebrow={ur ? 'طریقہ کار' : 'How it works'}
        title={ur ? 'تین قدم میں شروع' : 'Up and running in three steps'}
        lead={ur ? 'سائن اِن سے پیش رفت تک، ایل ایم ایس کا روزانہ کا طریقہ۔' : 'From sign-in to progress reports, the daily LMS rhythm.'}
        icon="play"
        id="how-title"
      />
      <ol className="how-steps">
        {LMS_STEPS.map((step, i) => (
          <li key={step.id} className="card how-step">
            <span className="how-index num">{i + 1}</span>
            <span className="icon-tile tile-purple" aria-hidden="true">
              <Icon name={step.icon} size={22} />
            </span>
            <h3>{ur ? step.title.ur : step.title.en}</h3>
            <p>{ur ? step.desc.ur : step.desc.en}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function RecordedLessonsSection({ limit = 6 }) {
  const { lang } = useApp();
  const ur = lang === 'ur';
  const rows = RECORDED_LECTURES.slice(0, limit);
  return (
    <section className="section" aria-labelledby="lessons-title">
      <SectionHead
        eyebrow={ur ? 'نمونہ اسباق' : 'Sample lessons'}
        title={ur ? 'ریکارڈڈ لیکچرز' : 'Recorded lectures waiting for you'}
        lead={ur ? 'یہ کچھ اسباق ہیں جو پورٹل میں موجود ہیں — طلبہ انہیں کبھی بھی دہرا سکتے ہیں۔' : 'A taste of what sits inside the portal — pupils revisit these any time.'}
        icon="video"
        id="lessons-title"
      />
      <div className="lesson-list">
        {rows.map((lec) => (
          <article key={lec.id} className="lesson-row card">
            <span className="lesson-play" aria-hidden="true">
              <Icon name="play" size={16} />
            </span>
            <div className="lesson-body">
              <h3>{ur ? lec.title.ur : lec.title.en}</h3>
              <p>
                <span className="badge badge-purple">{lec.subject}</span>
                <span className="lesson-meta">{lec.teacher}</span>
              </p>
            </div>
            <span className="lesson-duration num">{lec.duration}</span>
            <Badge tone="amber">{lec.level}</Badge>
          </article>
        ))}
      </div>
      <div className="section-more">
        <Link href="/portals" className="btn btn-ghost">
          <span>{ur ? 'پورٹل میں سائن اِن کریں' : 'Sign in to the portal'}</span>
          <Icon name="arrowRight" size={16} flipRtl />
        </Link>
      </div>
    </section>
  );
}

/* --------------------------------------------------------------------------- */
/* Academics previews                                                           */
/* --------------------------------------------------------------------------- */

export function TimetablePreview({ section = 'Primary' }) {
  const { lang } = useApp();
  const ur = lang === 'ur';
  const rows = TIMETABLE[section] || TIMETABLE.Primary;
  const days = TIMETABLE_DAYS;
  const sectionLabel = ACADEMIC_SECTIONS.find((s) => (s.section || s.id) === section);

  return (
    <section className="section" aria-labelledby="timetable-title">
      <SectionHead
        eyebrow={ur ? 'ہفتہ وار میزان' : 'A week at a glance'}
        title={ur ? 'نمونہ ٹائم ٹیبل' : 'Sample weekly timetable'}
        lead={ur ? `(${sectionLabel ? (ur ? sectionLabel.title.ur : sectionLabel.title.en) : section}) سیکشن کا میزان — چھ پیریڈ، پیر سے جمعہ۔` : `The ${section} week in six periods, Monday to Friday.`}
        icon="clock"
        id="timetable-title"
      />
      <div className="table-scroll card">
        <table className="table timetable-preview">
          <thead>
            <tr>
              <th scope="col">{ur ? 'پیریڈ' : 'Period'}</th>
              {days.map((d) => (
                <th key={d.en} scope="col">{ur ? d.ur : d.en}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={TIMETABLE_SLOTS[i] || i}>
                <td data-label={ur ? 'پیریڈ' : 'Period'}>
                  <b className="num">{TIMETABLE_SLOTS[i]}</b>
                </td>
                {row.map((subject, j) => (
                  <td key={`${i}-${j}`} data-label={days[j] ? (ur ? days[j].ur : days[j].en) : ''}>
                    {subject || <span className="muted-dash">—</span>}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="section-more">
        <Link href="/timetable" className="btn btn-ghost">
          <span>{ur ? 'اپنا ٹائم ٹیبل دیکھیں' : 'Open the timetable'}</span>
          <Icon name="arrowRight" size={16} flipRtl />
        </Link>
      </div>
    </section>
  );
}

export function ExamDatesheetPreview({ limit = 4 }) {
  const { lang } = useApp();
  const ur = lang === 'ur';
  const rows = EXAM_SCHEDULE_SECONDARY.slice(0, limit);
  return (
    <section className="section" aria-labelledby="datesheet-title">
      <SectionHead
        eyebrow={ur ? 'امتحانات' : 'Examinations'}
        title={ur ? 'سیکنڈری ڈیٹ شیٹ' : 'Secondary datesheet'}
        lead={ur ? 'سالانہ امتحانات کی تاریخیں — مکمل ہدایات پورٹل میں شائع ہوتی ہیں۔' : 'Annual exam dates — full instructions are published in the portal.'}
        icon="clipboard"
        id="datesheet-title"
      />
      <div className="table-scroll card">
        <table className="table">
          <thead>
            <tr>
              <th scope="col">{ur ? 'تاریخ' : 'Date'}</th>
              <th scope="col">{ur ? 'دن' : 'Day'}</th>
              <th scope="col">{ur ? 'مضمون' : 'Subject'}</th>
              <th scope="col">{ur ? 'وقت' : 'Time'}</th>
              <th scope="col">{ur ? 'ہال' : 'Hall'}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={`${row.date}-${i}`}>
                <td data-label={ur ? 'تاریخ' : 'Date'}><b>{row.date}</b></td>
                <td data-label={ur ? 'دن' : 'Day'}>{ur ? row.day.ur : row.day.en}</td>
                <td data-label={ur ? 'مضمون' : 'Subject'}>{ur ? row.subject.ur : row.subject.en}</td>
                <td data-label={ur ? 'وقت' : 'Time'} className="num">{row.time}</td>
                <td data-label={ur ? 'ہال' : 'Hall'}>{row.room}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="section-more">
        <Link href="/exams" className="btn btn-ghost">
          <span>{ur ? 'امتحانات کا صفحہ' : 'Exams page'}</span>
          <Icon name="arrowRight" size={16} flipRtl />
        </Link>
        <Link href="/calendar" className="btn btn-ghost">
          <span>{ur ? 'کیلنڈر' : 'Calendar'}</span>
          <Icon name="calendar" size={16} />
        </Link>
      </div>
    </section>
  );
}

/* --------------------------------------------------------------------------- */
/* Course helpers                                                               */
/* --------------------------------------------------------------------------- */

export function Breadcrumb({ items }) {
  const { lang } = useApp();
  const ur = lang === 'ur';
  if (!items?.length) return null;
  return (
    <nav className="breadcrumb" aria-label="Breadcrumb">
      <ol>
        {items.map((item, i) => (
          <li key={`${item.href}-${i}`}>
            {item.href && i < items.length - 1 ? (
              <Link href={item.href}>{typeof item.label === 'object' ? (ur ? item.label.ur : item.label.en) : item.label}</Link>
            ) : (
              <span aria-current="page">{typeof item.label === 'object' ? (ur ? item.label.ur : item.label.en) : item.label}</span>
            )}
            {i < items.length - 1 && <Icon name="arrowRight" size={13} flipRtl />}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function RelatedCourses({ currentSlug, limit = 3 }) {
  const { lang } = useApp();
  const ur = lang === 'ur';
  const current = COURSES.find((c) => c.slug === currentSlug);
  const siblings = COURSES.filter((c) => c.slug !== currentSlug && c.level === current?.level);
  const fallback = COURSES.filter((c) => c.slug !== currentSlug);
  const rows = (siblings.length ? siblings : fallback).slice(0, limit);
  if (rows.length === 0) return null;

  return (
    <section className="section" aria-labelledby="related-title">
      <SectionHead
        eyebrow={ur ? 'مزید سیکھیں' : 'Keep learning'}
        title={ur ? 'اسی سطح کے مضامین' : 'More courses at this level'}
        icon="book"
        id="related-title"
      />
      <div className="grid grid-3">
        {rows.map((course) => (
          <CourseCard key={course.slug} course={course} />
        ))}
      </div>
    </section>
  );
}

export default {
  SectionHead,
  PageHero,
  TestimonialsSection,
  FaqAccordion,
  FacultyGrid,
  FacilitiesSection,
  AchievementsStrip,
  LearningJourney,
  AdmissionChecklist,
  FeeStructureSection,
  DepartmentContacts,
  OfficeHoursCard,
  SocialLinks,
  NewsletterSignup,
  GalleryPreview,
  UpcomingEvents,
  shapeCalendarEvent,
  LmsHowItWorks,
  RecordedLessonsSection,
  TimetablePreview,
  ExamDatesheetPreview,
  Breadcrumb,
  RelatedCourses,
};
