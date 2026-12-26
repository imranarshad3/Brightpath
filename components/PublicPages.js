'use client';
import Link from 'next/link';
import Image from 'next/image';
import { useState, useEffect } from 'react';
import { useApp } from './AppProvider';
import Icon from './Icons';
import SectionCards from './SectionCards';
import HomePortalPreview, { HomeAdmissionsQuestions } from './HomePortalPreview';
import CourseCard from './CourseCard';
import { ACADEMIC_SECTIONS, COURSES } from '../lib/schoolData';
import { formatNotices } from '../lib/noticeFormat';

export function WhySection() {
  const { lang } = useApp();
  const ur = lang === 'ur';
  const why = [
    { icon: 'video', tile: 'tile-purple', title: ur ? 'ریکارڈڈ اسباق' : 'Recorded Lessons', desc: ur ? 'اساتذہ کے شائع کردہ اسباق، نوٹس اور کوئز ایک جگہ۔' : 'Lessons, notes and quizzes published by faculty in one place.' },
    { icon: 'users', tile: 'tile-blue', title: ur ? 'کردار کے مطابق پورٹلز' : 'Role-based Portals', desc: ur ? 'طلبہ، والدین، اساتذہ، پرنسپل، اکاؤنٹنٹ اور ایڈمن کے الگ پورٹلز۔' : 'Dedicated portals for students, parents, teachers, principal, accountant and admin.' },
    { icon: 'shield', tile: 'tile-pink', title: ur ? 'محفوظ رسائی' : 'Secure Access', desc: ur ? 'ہر پورٹل صرف متعلقہ کردار اور ریکارڈز تک محدود رسائی دیتا ہے۔' : 'Each portal is gated to the signed-in role and its permitted records.' },
    { icon: 'chart', tile: 'tile-amber', title: ur ? 'والدین پورٹل' : 'Parent Portal', desc: ur ? 'بچوں کی حاضری، نتائج، فیس اور ہوم ورک کی براہ راست معلومات۔' : 'Live attendance, results, fees and homework for linked children.' },
  ];
  return (
    <section className="section">
      <div className="section-head">
        <span className="eyebrow">
          <Icon name="star" size={14} />
          <span>{ur ? 'برائٹ پاتھ کیوں' : 'Why BrightPath'}</span>
        </span>
        <h2>{ur ? 'ہر بچے کے لیے بہترین آغاز' : 'Everything a Child Needs to Thrive'}</h2>
        <p>{ur ? 'جدید تعلیم، مضبوط اقدار اور والدین کے ساتھ مسلسل رابطہ۔' : 'Modern learning, strong values and a constant link with parents.'}</p>
      </div>
      <div className="grid grid-4">
        {why.map((v) => (
          <div key={v.title} className="card course-card">
            <div className={`icon-tile ${v.tile}`}><Icon name={v.icon} size={24} /></div>
            <h3>{v.title}</h3>
            <p>{v.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function StatsRow() {
  const { lang } = useApp();
  const ur = lang === 'ur';
  return (
    <div className="grid grid-3 stats-row">
      <div className="card stat"><b className="num">{ur ? 'پلے گروپ – 10' : 'PG – 10'}</b><span>{ur ? 'دستیاب جماعتیں' : 'Classes Offered'}</span></div>
      <div className="card stat"><b className="num">3</b><span>{ur ? 'تعلیمی سیکشنز' : 'Academic Sections'}</span></div>
      <div className="card stat"><b className="num">{ur ? 'EN / اردو' : 'EN / UR'}</b><span>{ur ? 'دو لسانی تعلیم' : 'Bilingual Learning'}</span></div>
    </div>
  );
}

export function CtaBand({ apply = '/admissions' }) {
  const { lang } = useApp();
  const ur = lang === 'ur';
  return (
    <section className="section cta-band">
      <div>
        <h2>{ur ? 'داخلے کے لیے درخواست دیں' : 'Apply for Admission'}</h2>
        <p>{ur ? 'پلے گروپ سے جماعت دہم تک آن لائن درخواست جمع کروائیں۔' : 'Submit an online application for Play Group to Class 10.'}</p>
      </div>
      <div className="cta-actions">
        <Link href={apply} className="btn btn-lg btn-ghost">
          <span>{ur ? 'ابھی درخواست دیں' : 'Apply Now'}</span>
          <Icon name="arrowRight" size={16} flipRtl />
        </Link>
        <Link href="/contact" className="btn btn-lg btn-ghost cta-alt">
          <span>{ur ? 'رابطہ کریں' : 'Contact Us'}</span>
        </Link>
      </div>
    </section>
  );
}

function PopularCourses() {
  const { lang } = useApp();
  const ur = lang === 'ur';
  return (
    <section className="section">
      <div className="section-head">
        <span className="eyebrow">{ur ? 'ڈیجیٹل لائبریری' : 'Digital Library'}</span>
        <h2>{ur ? 'مقبول مضامین' : 'Popular Courses'}</h2>
      </div>
      <div className="grid grid-3">
        {COURSES.slice(0, 6).map((c) => (
          <CourseCard key={c.slug} course={c} />
        ))}
      </div>
      <div className="section-more">
        <Link href="/courses" className="btn btn-ghost">
          <span>{ur ? 'تمام مضامین دیکھیں' : 'Explore All Courses'}</span>
          <Icon name="arrowRight" size={16} flipRtl />
        </Link>
      </div>
    </section>
  );
}

function CampusLife({ ur }) {
  const points = [
    { icon: 'sparkles', title: ur ? 'ہاتھوں سے سیکھنا' : 'Learning by doing', desc: ur ? 'ماڈل، تجربات اور روبوٹکس کے ذریعے تصورات کو سمجھنا۔' : 'Models, experiments and robotics turn ideas into something pupils can hold.' },
    { icon: 'users', title: ur ? 'مل کر کام' : 'Working together', desc: ur ? 'گروپ پروجیکٹس سے اعتماد اور تعاون بڑھتا ہے۔' : 'Group projects build confidence and the habit of helping each other.' },
    { icon: 'shield', title: ur ? 'محفوظ کیمپس' : 'A safe campus', desc: ur ? 'سرسبز صحن اور نگرانی میں کھلی جگہیں۔' : 'A green courtyard and supervised open spaces between lessons.' },
  ];
  return (
    <section className="section campus-life" aria-labelledby="campus-life-title">
      <div className="campus-life-intro">
        <h2 id="campus-life-title">{ur ? 'کیمپس کی زندگی' : 'Life on campus'}</h2>
        <p>{ur ? 'کلاس روم سے صحن تک، ہر دن سوال پوچھنے اور کچھ نیا بنانے کا موقع ہے۔' : 'From the classroom to the courtyard, every day has room to ask questions and make something new.'}</p>
      </div>
      <div className="campus-life-photos">
        <img className="campus-life-main" src="/images/school-campus.webp" alt={ur ? 'اسکول کے صحن کی تمثیلی تصویر' : 'Illustration of the school courtyard'} width="1200" height="800" loading="lazy" />
      </div>
      <div className="campus-life-copy">
        <ul className="campus-life-points">
          {points.map((p) => (
            <li key={p.title}>
              <span className="campus-life-icon" aria-hidden="true"><Icon name={p.icon} size={18} /></span>
              <span><b>{p.title}</b>{p.desc}</span>
            </li>
          ))}
        </ul>
        <Link href="/gallery" className="btn btn-ghost">
          <span>{ur ? 'گیلری دیکھیں' : 'View the gallery'}</span>
          <Icon name="arrowRight" size={16} flipRtl />
        </Link>
      </div>
    </section>
  );
}

export function HomeView() {
  const { t, tr, lang } = useApp();
  const ur = lang === 'ur';
  const [notices, setNotices] = useState([]);
  const [noticesLoading, setNoticesLoading] = useState(true);

  useEffect(() => {
    fetch('/api/notices', { cache: 'no-store' })
      .then((r) => r.ok ? r.json() : { notices: [] })
      .then((data) => {
        setNotices(Array.isArray(data.notices) ? data.notices : []);
        setNoticesLoading(false);
      })
      .catch(() => { setNotices([]); setNoticesLoading(false); });
  }, []);
  const liveNotices = formatNotices(notices, lang);
  const steps = [
    { title: ur ? 'آن لائن درخواست' : 'Apply Online', desc: ur ? 'چند منٹ میں داخلہ فارم پُر کریں۔' : 'Fill in the admission form in a few minutes.' },
    { title: ur ? 'ملاقات اور جائزہ' : 'Visit & Assessment', desc: ur ? 'کیمپس دیکھیں اور مختصر جائزہ دیں۔' : 'Tour the campus and take a short assessment.' },
    { title: ur ? 'داخلہ مکمل' : 'Enrol & Start', desc: ur ? 'فیس جمع کروائیں اور پورٹل تک رسائی پائیں۔' : 'Confirm the seat and get your portal login.' },
  ];
  const stripIcons = ['video', 'checkCircle', 'award', 'chart', 'users', 'support'];

  return (
    <>
      {/* ---------- Hero ---------- */}
      <section className="hero">
        <div className="hero-inner">
          <div className="hero-copy">
            <span className="eyebrow">
              <Icon name="star" size={13} />
              <span>{t.home.eyebrow}</span>
            </span>
            <h1 className="hero-title">
              {t.home.heroTitle.join(' ')}
            </h1>
            <p className="hero-lead">
              {t.home.heroLead.map((line) => (
                <span key={line}>{line}</span>
              ))}
            </p>
            <div className="hero-cta">
              <Link href="/admissions" className="btn btn-lg">
                <span>{ur ? 'داخلے کے لیے درخواست دیں' : 'Apply for admission'}</span>
                <Icon name="arrowRight" size={16} flipRtl />
              </Link>
              <Link href="#home-preview-title" className="btn btn-lg btn-ghost">
                <span>{ur ? 'پورٹل کا نمونہ دیکھیں' : 'Try the portal preview'}</span>
                <Icon name="arrowRight" size={16} flipRtl />
              </Link>
            </div>
          </div>
          <div className="hero-art">
            <figure className="hero-photo-frame">
              <Image
                src="/images/brightpath-learning-together.webp"
                alt={ur ? 'ایک استانی اور مختلف عمر کے طلبہ محلے کا ماڈل دیکھ رہے ہیں، تمثیلی تصویر' : 'Illustration of a teacher and pupils of different ages sharing a model neighborhood'}
                className="hero-photo"
                width={1536}
                height={1024}
                sizes="(max-width: 760px) calc(100vw - 40px), (max-width: 960px) 720px, (max-width: 1240px) 51vw, 620px"
                priority
              />
            </figure>
          </div>
          <div className="hero-proof hero-proof-copy">
            <b>{ur ? 'پلے گروپ – جماعت دہم' : 'Play Group – Class 10'}</b>
            <span>
              {ur
                ? 'پرائمری، مڈل اور سیکنڈری سیکشنز · انگریزی اور اردو میڈیم'
                : 'Primary, Middle & Secondary sections · English & Urdu medium'}
            </span>
          </div>
        </div>
      </section>

      <div className="container home-wide">
        {/* ---------- Feature strip ---------- */}
        <div className="strip">
          {t.home.strip.map((label, i) => (
            <span key={label} className="strip-item">
              <span className={`strip-icon tone-${i}`} aria-hidden="true">
                <Icon name={stripIcons[i]} size={17} />
              </span>
              <span>{label}</span>
            </span>
          ))}
        </div>

        {/* ---------- Academic programmes ---------- */}
        <section className="section programs">
          <div className="programs-intro">
            <span className="eyebrow">
              <Icon name="star" size={14} />
              <span>{t.home.programsEyebrow}</span>
            </span>
            <h2>
              {t.home.programsTitle.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </h2>
            <p>{t.home.programsDesc}</p>
            <Link href="/courses" className="btn">
              <span>{t.home.exploreAllCourses}</span>
              <Icon name="arrowRight" size={16} flipRtl />
            </Link>
          </div>
          <div className="programs-cards">
            {ACADEMIC_SECTIONS.map((s) => (
              <article key={s.id} className={`program-card ${s.cls}`}>
                <div className="program-card-body">
                  <span className={`chip chip-${s.btn}`}>{tr(s.chip)}</span>
                  <h3>{tr(s.title)}</h3>
                  <p className="program-tagline">{tr(s.tagline)}</p>
                  <Link href={s.href} className={`btn btn-sm btn-${s.btn}`}>
                    <span>{t.home.learnMore}</span>
                    <Icon name="arrowRight" size={14} flipRtl />
                  </Link>
                </div>
                <div className="program-photo">
                  <img src={`/images/school-${s.id}.webp`} alt="" width="768" height="512" loading="lazy" />
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* ---------- Legacy + stats ---------- */}
        <section className="section legacy">
          <div className="legacy-photo">
            <img src="/images/school-campus.webp" alt={ur ? 'اسکول کے صحن کی تمثیلی تصویر' : 'Illustrative school courtyard'} className="campus-scene" width="920" height="492" loading="lazy" />
            <span className="legacy-badge">
              <span className="legacy-badge-icon" aria-hidden="true">
                <Icon name="award" size={18} />
              </span>
              <b>
                {t.home.excellenceBadge}
                <small>{t.home.excellenceSince}</small>
              </b>
            </span>
          </div>
          <div className="card legacy-copy">
            <span className="eyebrow">
              <Icon name="star" size={14} />
              <span>{t.home.aboutEyebrow}</span>
            </span>
            <h3>{t.home.aboutTitle}</h3>
            <p>{t.home.aboutDesc}</p>
            <Link href="/about" className="btn btn-sm">
              <span>{t.home.learnMore}</span>
              <Icon name="arrowRight" size={14} flipRtl />
            </Link>
          </div>
          <div className="legacy-stats">
            {t.home.stats.map((st, i) => (
              <div key={st.label} className="card legacy-stat">
                <span className={`stat-glyph tone-${i}`} aria-hidden="true">
                  <Icon name={['users', 'gradCap', 'award', 'checkCircle'][i]} size={21} />
                </span>
                <b className="num">{st.value}</b>
                <span>{st.label}</span>
              </div>
            ))}
          </div>
        </section>

        {/* ---------- Why choose us ---------- */}
        <WhySection />
        <CampusLife ur={ur} />
        <HomePortalPreview ur={ur} />

        {/* ---------- Popular courses ---------- */}
        <section className="section">
          <div className="section-head">
            <span className="eyebrow">
              <Icon name="book" size={14} />
              <span>{ur ? 'ڈیجیٹل لائبریری' : 'Digital Library'}</span>
            </span>
            <h2>{ur ? 'مقبول مضامین' : 'Popular Courses'}</h2>
            <p>{ur ? 'ویڈیو اسباق، ابواب اور کوئز کے ساتھ سیکھیں۔' : 'Learn with video lessons, chapters and quizzes.'}</p>
          </div>
          <div className="grid grid-3">
            {COURSES.slice(0, 6).map((c) => (
              <CourseCard key={c.slug} course={c} />
            ))}
          </div>
          <div className="section-more">
            <Link href="/courses" className="btn btn-ghost">
              <span>{t.home.exploreAllCourses}</span>
              <Icon name="arrowRight" size={16} flipRtl />
            </Link>
          </div>
        </section>

        {/* ---------- Admission steps ---------- */}
        <section className="section">
          <div className="section-head">
            <span className="eyebrow">
              <Icon name="clipboard" size={14} />
              <span>{ur ? 'داخلے' : 'Admissions'}</span>
            </span>
            <h2>{ur ? 'تین آسان مراحل میں داخلہ' : 'Join in Three Simple Steps'}</h2>
          </div>
          <ol className="join-steps">
            {steps.map((s, i) => (
              <li key={s.title} className="card join-step">
                <span className="step-num num">{i + 1}</span>
                <h3>{s.title}</h3>
                <p>{s.desc}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* ---------- Latest notices ---------- */}
        <section className="section">
          <div className="section-head">
            <span className="eyebrow">
              <Icon name="bell" size={14} />
              <span>{ur ? 'تازہ ترین' : 'Latest Updates'}</span>
            </span>
            <h2>{ur ? 'خبریں اور اعلانات' : 'News & Notices'}</h2>
          </div>
          {noticesLoading ? (
            <p style={{ color: 'var(--muted)' }}>{ur ? 'اعلانات لوڈ ہو رہے ہیں…' : 'Loading notices…'}</p>
          ) : liveNotices.length === 0 ? (
            <p style={{ color: 'var(--muted)' }}>
              {ur ? 'ابھی کوئی اعلان شائع نہیں ہوا۔' : 'No notices have been published yet.'}
            </p>
          ) : (
            <div className="grid grid-3">
              {liveNotices.slice(0, 3).map((n) => (
                <Link key={n.id} href="/notices" className="card news-card">
                  <span className="badge badge-purple">{n.categoryLabel}</span>
                  <h3>{n.title}</h3>
                  <p>{n.body}</p>
                  {n.date && (
                    <small>
                      <Icon name="calendar" size={13} /> {n.date}
                    </small>
                  )}
                </Link>
              ))}
            </div>
          )}
        </section>

        <HomeAdmissionsQuestions ur={ur} />

        {/* ---------- Call to action ---------- */}
        <CtaBand />
      </div>
    </>
  );
}
export function AboutView() {
  const { lang } = useApp();
  const ur = lang === 'ur';
  const values = [
    { icon: 'shield', tile: 'tile-purple', title: ur ? 'نظم و ضبط' : 'Discipline', desc: ur ? 'روزانہ کی اچھی عادات اور ذمہ داری۔' : 'Good habits and responsibility every day.' },
    { icon: 'book', tile: 'tile-blue', title: ur ? 'علم و تحقیق' : 'Knowledge', desc: ur ? 'عمر بھر کام آنے والی مضبوط تعلیم۔' : 'Conceptual learning that lasts a lifetime.' },
    { icon: 'heart', tile: 'tile-pink', title: ur ? 'ہمدردی و احترام' : 'Kindness', desc: ur ? 'محبت، احترام اور تعاون کا ماحول۔' : 'Caring for each other in a safe community.' },
    { icon: 'sparkles', tile: 'tile-amber', title: ur ? 'جدت طرازی' : 'Innovation', desc: ur ? 'جدید ڈیجیٹل آلات اور اسمارٹ ایل ایم ایس۔' : 'Modern tools and smart interactive learning.' },
  ];
  return (
    <div className="container page">
      <div className="page-head">
        <span className="eyebrow">{ur ? 'ہمارے اسکول کے بارے میں' : 'About Our School'}</span>
        <h1>{ur ? 'سیکھیں • بڑھیں • نمایاں ہوں' : 'Learn • Grow • Excel'}</h1>
        <p>
          {ur
            ? 'برائٹ پاتھ اسکول پلے گروپ سے جماعت دہم تک جدید سہولیات، تجربہ کار اساتذہ اور محفوظ تعلیمی ماحول فراہم کرتا ہے۔'
            : 'BrightPath School provides high-quality education from Play Group to Class 10 with modern facilities, experienced faculty, and a caring environment.'}
        </p>
      </div>
      <StatsRow />
      <section className="section">
        <div className="section-head">
          <span className="eyebrow">{ur ? 'ہماری پہچان' : 'What We Stand For'}</span>
          <h2>{ur ? 'ہماری بنیادی اقدار' : 'Our Core Values'}</h2>
        </div>
        <div className="grid grid-4">
          {values.map((v) => (
            <div key={v.title} className="card course-card">
              <div className={`icon-tile ${v.tile}`}><Icon name={v.icon} size={24} /></div>
              <h3>{v.title}</h3>
              <p>{v.desc}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="section">
        <div className="grid grid-2">
          <div className="card">
            <div className="icon-tile tile-purple"><Icon name="flame" size={24} /></div>
            <h2>{ur ? 'ہمارا مشن' : 'Our Mission'}</h2>
            <p>
              {ur
                ? 'مضبوط اخلاقی اقدار، جدید تعلیمی آلات اور معاون ماحول کے ساتھ معیاری تعلیم فراہم کرنا تاکہ ہر طالب علم اپنا روشن مستقبل تعمیر کر سکے۔'
                : 'To provide quality education with strong moral values, modern learning tools, and a supportive environment so every student builds a brighter future.'}
            </p>
          </div>
          <div className="card">
            <div className="icon-tile tile-blue"><Icon name="eye" size={24} /></div>
            <h2>{ur ? 'ہمارا وژن' : 'Our Vision'}</h2>
            <p>
              {ur
                ? 'ایسے پُراعتماد، باکردار اور باصلاحیت نوجوان تیار کرنا جو اپنے معاشرے اور ملک کی رہنمائی کر سکیں۔'
                : 'To raise confident, principled and capable young people who are ready to lead their communities and their country.'}
            </p>
          </div>
        </div>
      </section>
      <WhySection />
      <CtaBand />
    </div>
  );
}

export function AcademicsView() {
  const { lang } = useApp();
  const ur = lang === 'ur';
  const programs = [
    { name: ur ? 'پلے گروپ – کے جی' : 'Play Group – KG', age: ur ? '(3 تا 5 سال)' : '(3–5 Years)', icon: 'sparkles', tile: 'tile-pink' },
    { name: ur ? 'جماعت 1 – 4 (پرائمری)' : 'Class 1 – 4 (Primary)', age: ur ? '(6 تا 9 سال)' : '(6–9 Years)', icon: 'book', tile: 'tile-purple' },
    { name: ur ? 'جماعت 5 – 8 (مڈل)' : 'Class 5 – 8 (Middle)', age: ur ? '(10 تا 13 سال)' : '(10–13 Years)', icon: 'clipboard', tile: 'tile-blue' },
    { name: ur ? 'جماعت 9 – 10 (میٹرک)' : 'Class 9 – 10 (Matric)', age: ur ? '(14 تا 16 سال)' : '(14–16 Years)', icon: 'gradCap', tile: 'tile-green' },
  ];
  return (
    <div className="container page">
      <div className="page-head">
        <span className="eyebrow">{ur ? 'ہمارا تعلیمی نظام' : 'Our Academics'}</span>
        <h1>{ur ? 'علم اور کردار سازی کا بہترین امتزاج' : 'A Perfect Blend of Knowledge and Character Building'}</h1>
        <p>{ur ? 'ابتدائی سالوں سے میٹرک تک ہر عمر کے لیے واضح تعلیمی راستہ۔' : 'From Early Years to Matric — a structured path for every age group.'}</p>
      </div>
      <div className="grid grid-4">
        {programs.map((p) => (
          <div key={p.name} className="card course-card">
            <div className={`icon-tile ${p.tile}`}><Icon name={p.icon} size={24} /></div>
            <h3>{p.name}</h3>
            <p>{p.age}</p>
          </div>
        ))}
      </div>
      <section className="section">
        <div className="section-head">
          <span className="eyebrow">{ur ? 'تین مراحل' : 'Three Stages'}</span>
          <h2>{ur ? 'ہمارے تعلیمی پروگرام' : 'Our Academic Sections'}</h2>
        </div>
        <SectionCards />
        <div className="section-more">
          <Link href="/classes" className="btn">
            <span>{ur ? 'تمام جماعتیں دیکھیں' : 'See All Classes'}</span>
            <Icon name="arrowRight" size={16} flipRtl />
          </Link>
        </div>
      </section>
      <PopularCourses />
      <WhySection />
      <CtaBand />
    </div>
  );
}

function ApplyForm() {
  const { lang, showToast } = useApp();
  const ur = lang === 'ur';
  const empty = {
    applicant_name: '',
    guardian_name: '',
    email: '',
    phone: '',
    section: 'Primary',
    message: '',
  };
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle');

  const setField = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    const nextErrors = {};
    if (form.applicant_name.trim().length < 2) {
      nextErrors.applicant_name = ur ? 'طالب علم کا نام درج کریں' : "Please enter the child's name.";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      nextErrors.email = ur ? 'درست ای میل درج کریں' : 'Please enter a valid email.';
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setStatus('saving');
    try {
      const res = await fetch('/api/admissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'failed');
      setStatus('done');
      setForm(empty);
      showToast(
        ur
          ? 'درخواست موصول ہو گئی! داخلہ ٹیم جلد رابطہ کرے گی۔'
          : 'Application received! Our admissions team will contact you shortly.'
      );
    } catch {
      setStatus('idle');
      setErrors({ submit: ur ? 'درخواست نہیں بھیجی جا سکی، دوبارہ کوشش کریں۔' : 'Could not send the application. Please try again.' });
    }
  }

  if (status === 'done') {
    return (
      <div className="admissions-success" role="status">
        <span className="admissions-success-icon"><Icon name="checkCircle" size={26} /></span>
        <div>
          <strong>{ur ? 'شکریہ! درخواست موصول ہو گئی۔' : 'Thank you — your application is in.'}</strong>
          <p>
            {ur
              ? 'ہماری داخلہ ٹیم دو کام کے دنوں میں آپ سے رابطہ کرے گی۔'
              : 'Our admissions team will call you within two working days to schedule the visit.'}
          </p>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setStatus('idle')}>
            {ur ? 'ایک اور درخواست' : 'Submit another application'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <form className="admissions-form" onSubmit={handleSubmit} noValidate>
      <div className="grid grid-2">
        <div className="form-field">
          <label className="field-label" htmlFor="apply-name">
            {ur ? 'طالب علم کا نام' : "Child's full name"}
          </label>
          <input
            id="apply-name"
            className={`input ${errors.applicant_name ? 'input-error' : ''}`}
            value={form.applicant_name}
            onChange={setField('applicant_name')}
            autoComplete="name"
            placeholder={ur ? 'مثلاً احمد رضا' : 'e.g. Ahmad Raza'}
          />
          {errors.applicant_name && <p className="field-error">{errors.applicant_name}</p>}
        </div>
        <div className="form-field">
          <label className="field-label" htmlFor="apply-guardian">
            {ur ? 'والد / سرپرست کا نام' : 'Parent / guardian name'}
          </label>
          <input
            id="apply-guardian"
            className="input"
            value={form.guardian_name}
            onChange={setField('guardian_name')}
            autoComplete="name"
            placeholder={ur ? 'مثلاً محمد رضا' : 'e.g. Muhammad Raza'}
          />
        </div>
        <div className="form-field">
          <label className="field-label" htmlFor="apply-email">
            {ur ? 'ای میل' : 'Email'}
          </label>
          <input
            id="apply-email"
            type="email"
            className={`input ${errors.email ? 'input-error' : ''}`}
            value={form.email}
            onChange={setField('email')}
            autoComplete="email"
            placeholder="you@example.com"
          />
          {errors.email && <p className="field-error">{errors.email}</p>}
        </div>
        <div className="form-field">
          <label className="field-label" htmlFor="apply-phone">
            {ur ? 'فون نمبر' : 'Phone'}
          </label>
          <input
            id="apply-phone"
            className="input"
            value={form.phone}
            onChange={setField('phone')}
            autoComplete="tel"
            placeholder="03XX XXXXXXX"
            dir="ltr"
          />
        </div>
      </div>
      <div className="form-field">
        <label className="field-label" htmlFor="apply-section">
          {ur ? 'درخواست کس سیکشن کے لیے ہے؟' : 'Applying for'}
        </label>
        <select id="apply-section" className="input" value={form.section} onChange={setField('section')}>
          <option value="Primary">{ur ? 'پرائمری (پلے گروپ – جماعت 4)' : 'Primary (Play Group – Class 4)'}</option>
          <option value="Middle">{ur ? 'مڈل (جماعت 5 – 8)' : 'Middle (Class 5 – 8)'}</option>
          <option value="Secondary">{ur ? 'سیکنڈری (جماعت 9 – 10)' : 'Secondary (Class 9 – 10)'}</option>
        </select>
      </div>
      <div className="form-field">
        <label className="field-label" htmlFor="apply-message">
          {ur ? 'کچھ اور بتانا چاہیں؟' : 'Anything else we should know?'}
        </label>
        <textarea
          id="apply-message"
          className="input"
          rows={3}
          value={form.message}
          onChange={setField('message')}
          placeholder={ur ? 'پچھلا اسکول، خصوصی ضروریات، یا سوال…' : 'Previous school, learning needs, or a question…'}
        />
      </div>
      {errors.submit && <p className="field-error">{errors.submit}</p>}
      <div className="admissions-form-actions">
        <button type="submit" className="btn" disabled={status === 'saving'}>
          {status === 'saving'
            ? ur ? 'بھیجا جا رہا ہے…' : 'Sending…'
            : ur ? 'درخواست جمع کریں' : 'Submit application'}
          <Icon name="arrowRight" size={16} flipRtl />
        </button>
        <p className="admissions-form-note">
          {ur ? 'آپ کی معلومات صرف داخلے کے عمل کے لیے استعمال ہوں گی۔' : 'Your details are used only for the admissions process.'}
        </p>
      </div>
    </form>
  );
}

export function AdmissionsView() {
  const { lang } = useApp();
  const ur = lang === 'ur';
  const steps = ur
    ? [
        { t: 'آن لائن فارم پُر کریں', d: 'رجسٹریشن فارم میں طالب علم اور والدین کی تفصیلات درج کریں۔' },
        { t: 'دستاویزات جمع کروائیں', d: 'ب فارم / پیدائشی سرٹیفکیٹ، تصاویر اور پچھلا نتیجہ۔' },
        { t: 'انٹرویو اور جائزہ', d: 'اساتذہ کے ساتھ دوستانہ ملاقات اور بنیادی تعلیمی جائزہ۔' },
        { t: 'داخلے کی تصدیق', d: 'برائٹ پاتھ اسکول میں خوش آمدید!' },
      ]
    : [
        { t: 'Fill Online Form', d: 'Complete student and parent details in the registration form.' },
        { t: 'Submit Documents', d: 'Birth certificate / B-Form, photographs, and previous report card.' },
        { t: 'Friendly Assessment', d: 'A welcoming meeting with our academic faculty.' },
        { t: 'Get Confirmation', d: 'Receive your student ID and welcome kit at BrightPath!' },
      ];
  const perks = ur
    ? ['معیاری تعلیم اور سمارٹ ایل ایم ایس', 'تجربہ کار اور شفیق اساتذہ', 'سائنس اور کمپیوٹر لیبارٹریز', 'محفوظ اور حوصلہ افزا ماحول', 'دو لسانی اردو اور انگریزی معاونت']
    : ['Quality Education & Smart LMS', 'Experienced & Caring Faculty', 'Modern Science & Computer Labs', 'Safe & Supportive Environment', 'Bilingual Urdu & English Support'];

  return (
    <div className="container page">
      <div className="page-head">
        <span className="eyebrow">{ur ? 'داخلے جاری ہیں' : 'Admissions Open'}</span>
        <h1>{ur ? 'ہماری تعلیمی فیملی کا حصہ بنیں' : 'Join Our Learning Family'}</h1>
        <p>{ur ? 'پلے گروپ تا جماعت دہم نئے سیشن کے داخلے جاری ہیں۔' : 'Admissions open for Play Group to Class 10.'}</p>
        <div style={{ marginTop: 18 }}>
          <a href="#apply" className="btn">
            <span>{ur ? 'آن لائن درخواست دیں' : 'Apply Now'}</span>
            <Icon name="arrowRight" size={16} flipRtl />
          </a>
        </div>
      </div>
      <div className="grid grid-2">
        <div className="card">
          <h2>{ur ? 'داخلے کا طریقہ کار' : 'Admission Process'}</h2>
          <div className="steps" style={{ marginTop: 18 }}>
            {steps.map((s) => (
              <div key={s.t} className="step">
                <div>
                  <b>{s.t}</b>
                  <p>{s.d}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="card">
          <h2>{ur ? 'برائٹ پاتھ ہی کیوں؟' : 'Why Choose BrightPath?'}</h2>
          <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
            {perks.map((p) => (
              <p key={p} style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'var(--ink)', fontWeight: 500 }}>
                <span className="check"><Icon name="checkCircle" size={18} /></span>
                <span>{p}</span>
              </p>
            ))}
          </div>
          <div style={{ marginTop: 22 }}>
            <Link href="/contact" className="btn btn-ghost">
              <span>{ur ? 'سوال پوچھیں' : 'Ask a Question'}</span>
              <Icon name="arrowRight" size={16} flipRtl />
            </Link>
          </div>
        </div>
      </div>

      <div className="card admissions-form-card" id="apply">
        <div className="admissions-form-head">
          <span className="eyebrow">{ur ? 'آن لائن درخواست' : 'Online application'}</span>
          <h2>{ur ? 'داخلے کے لیے درخواست دیں' : 'Apply for admission'}</h2>
          <p>
            {ur
              ? 'فارم پُر کریں، ہماری داخلہ ٹیم دو کام کے دنوں میں رابطہ کرے گی۔'
              : 'Fill in the form and our admissions team will call you within two working days.'}
          </p>
        </div>
        <ApplyForm />
      </div>
      <section className="section">
        <StatsRow />
      </section>
      <WhySection />
      <CtaBand apply="/admissions#apply" />
    </div>
  );
}

export function ClassesView() {
  const { lang } = useApp();
  const ur = lang === 'ur';
  const classes = [
    { name: ur ? 'پلے گروپ' : 'Play Group', age: ur ? '(3–4 سال)' : '(3–4 Years)', icon: 'sparkles', tile: 'tile-pink', href: '/student/primary' },
    { name: ur ? 'نرسری' : 'Nursery', age: ur ? '(4–5 سال)' : '(4–5 Years)', icon: 'heart', tile: 'tile-amber', href: '/student/primary' },
    { name: ur ? 'کے جی (KG)' : 'KG', age: ur ? '(5–6 سال)' : '(5–6 Years)', icon: 'edit', tile: 'tile-purple', href: '/student/primary' },
    { name: ur ? 'جماعت 1 – 4' : 'Class 1 – 4', age: ur ? '(6–9 سال)' : '(6–9 Years)', icon: 'book', tile: 'tile-pink', href: '/student/primary' },
    { name: ur ? 'جماعت 5 – 8' : 'Class 5 – 8', age: ur ? '(10–13 سال)' : '(10–13 Years)', icon: 'clipboard', tile: 'tile-blue', href: '/student/middle' },
    { name: ur ? 'جماعت 9 – 10' : 'Class 9 – 10', age: ur ? '(14–16 سال)' : '(14–16 Years)', icon: 'gradCap', tile: 'tile-green', href: '/student/secondary' },
  ];
  return (
    <div className="container page">
      <div className="page-head">
        <span className="eyebrow">{ur ? 'ہماری جماعتیں' : 'Our Classes'}</span>
        <h1>{ur ? 'پلے گروپ تا جماعت دہم' : 'From Play Group to Class 10'}</h1>
        <p>{ur ? 'بہتر تعلیم، روشن مستقبل۔' : 'Structured age-appropriate classrooms and LMS portals.'}</p>
      </div>
      <div className="grid grid-3">
        {classes.map((c) => (
          <Link key={c.name} href={c.href} className="card course-card">
            <div className={`icon-tile ${c.tile}`}><Icon name={c.icon} size={24} /></div>
            <h3>{c.name}</h3>
            <p>{c.age}</p>
          </Link>
        ))}
      </div>
      <section className="section">
        <div className="section-head">
          <span className="eyebrow">{ur ? 'طلبہ پورٹل' : 'Student Portals'}</span>
          <h2>{ur ? 'ہر مرحلے کا اپنا پورٹل' : 'A Portal for Every Stage'}</h2>
        </div>
        <SectionCards />
      </section>
      <PopularCourses />
      <CtaBand />
    </div>
  );
}

export function LmsView() {
  const { lang } = useApp();
  const ur = lang === 'ur';
  const features = [
    { icon: 'video', tile: 'tile-blue', title: ur ? 'لائیو اور ریکارڈڈ کلاسز' : 'Live & Recorded Classes', desc: ur ? 'اساتذہ کے لیکچرز کبھی بھی دیکھیں۔' : 'Watch interactive lectures anytime.' },
    { icon: 'clipboard', tile: 'tile-purple', title: ur ? 'آن لائن کوئزز' : 'Online Quizzes', desc: ur ? 'فوری نتائج کے ساتھ اپنی تیاری جانچیں۔' : 'Test your knowledge with instant scoring.' },
    { icon: 'chart', tile: 'tile-green', title: ur ? 'کارکردگی کا تجزیہ' : 'Track Progress', desc: ur ? 'حاضری، ہوم ورک اور نمبروں کی نگرانی۔' : 'Monitor attendance, homework, and marks.' },
    { icon: 'award', tile: 'tile-amber', title: ur ? 'انعامات اور بیجز' : 'Earn Rewards', desc: ur ? 'سیکھنے کے ساتھ اسٹارز اور بیجز حاصل کریں۔' : 'Unlock badges and streaks as you learn.' },
  ];
  return (
    <div className="container page">
      <div className="page-head">
        <span className="eyebrow">{ur ? 'ہمارا لرننگ مینجمنٹ سسٹم' : 'Our Learning Management System'}</span>
        <h1>{ur ? 'انٹرایکٹو تعلیم • ہر وقت، ہر جگہ' : 'Interactive Learning • Anytime, Anywhere'}</h1>
        <p>{ur ? 'لائیو لیکچرز، آن لائن کوئزز، اسٹڈی میٹریل اور پیش رفت ٹریکنگ ایک ہی جگہ۔' : 'Recorded lectures, online quizzes, study materials, and progress analytics in one unified portal.'}</p>
        <div style={{ marginTop: 18, display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link href="/student/primary" className="btn">{ur ? 'پرائمری (PG–4)' : 'Primary (PG–4)'}</Link>
          <Link href="/student/middle" className="btn btn-ghost">{ur ? 'مڈل (5–8)' : 'Middle (5–8)'}</Link>
          <Link href="/student/secondary" className="btn btn-ghost">{ur ? 'سیکنڈری (9–10)' : 'Secondary (9–10)'}</Link>
        </div>
      </div>
      <div className="grid grid-4">
        {features.map((f) => (
          <div key={f.title} className="card course-card">
            <div className={`icon-tile ${f.tile}`}><Icon name={f.icon} size={24} /></div>
            <h3>{f.title}</h3>
            <p>{f.desc}</p>
          </div>
        ))}
      </div>
      <section className="section">
        <div className="section-head">
          <span className="eyebrow">{ur ? 'طلبہ پورٹل' : 'Student Portals'}</span>
          <h2>{ur ? 'اپنا پورٹل منتخب کریں' : 'Choose Your Portal'}</h2>
        </div>
        <SectionCards />
      </section>
      <PopularCourses />
      <section className="section">
        <StatsRow />
      </section>
      <CtaBand />
    </div>
  );
}
