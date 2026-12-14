'use client';
import Link from 'next/link';
import { useUser } from '@clerk/nextjs';
import { useApp } from '../../components/AppProvider';
import Icon from '../../components/Icons';
import { PortalHero } from '../../components/Portal';
import { useProfile } from '../../lib/useProfile';
import { ROLE_HOME_ROUTES } from '../../lib/schoolData';

const GROUPS = [
  {
    key: 'leadership',
    cols: 3,
    label: { en: 'School leadership', ur: 'اسکول قیادت' },
    note: {
      en: 'Oversight, academics and finance for the whole campus.',
      ur: 'پورے کیمپس کی نگرانی، تعلیم اور مالیات۔',
    },
    portals: [
      {
        href: '/admin',
        icon: 'shield',
        tone: 'purple',
        title: { en: 'Admin Office', ur: 'ایڈمن آفس' },
        desc: {
          en: 'Enrolments, student and staff records, fees and campus-wide reporting.',
          ur: 'داخلے، طلبہ و اساتذہ کے ریکارڈ، فیس اور کیمپس رپورٹنگ۔',
        },
        tags: { en: ['Students', 'Fees', 'Reports'], ur: ['طلبہ', 'فیس', 'رپورٹس'] },
      },
      {
        href: '/principal',
        icon: 'award',
        tone: 'gold',
        title: { en: 'Principal', ur: 'پرنسپل' },
        desc: {
          en: 'Academic supervision, section attendance, faculty review and notices.',
          ur: 'تعلیمی نگرانی، سیکشن حاضری، اساتذہ کا جائزہ اور اعلانات۔',
        },
        tags: { en: ['Attendance', 'Results', 'Notices'], ur: ['حاضری', 'نتائج', 'اعلانات'] },
      },
      {
        href: '/accountant',
        icon: 'wallet',
        tone: 'green',
        title: { en: 'Accounts', ur: 'اکاؤنٹس' },
        desc: {
          en: 'Fee collection, defaulters, digital receipts and monthly revenue.',
          ur: 'فیس وصولی، نادہندگان، ڈیجیٹل رسیدیں اور ماہانہ آمدنی۔',
        },
        tags: { en: ['Challans', 'Receipts', 'Ledger'], ur: ['چالان', 'رسیدیں', 'لیجر'] },
      },
    ],
  },
  {
    key: 'teaching',
    cols: 2,
    label: { en: 'Teaching & learning', ur: 'تدریس اور تعلم' },
    note: {
      en: 'Classrooms, homework, gradebooks and the learning library.',
      ur: 'کلاس رومز، ہوم ورک، گریڈ بک اور لرننگ لائبریری۔',
    },
    portals: [
      {
        href: '/teacher',
        icon: 'clipboard',
        tone: 'blue',
        title: { en: 'Teacher', ur: 'استاد' },
        desc: {
          en: 'Daily attendance, assignments, marks entry and recorded lectures.',
          ur: 'روزانہ حاضری، اسائنمنٹس، نمبروں کا اندراج اور ریکارڈڈ لیکچرز۔',
        },
        tags: { en: ['Attendance', 'Homework', 'Gradebook'], ur: ['حاضری', 'ہوم ورک', 'گریڈ بک'] },
      },
      {
        href: '/student/primary',
        icon: 'sparkles',
        tone: 'gold',
        title: { en: 'Student · Primary', ur: 'طالب علم · پرائمری' },
        desc: {
          en: 'Play Group to Class 4 — stars, stories and playful practice.',
          ur: 'پلے گروپ تا جماعت 4 — ستارے، کہانیاں اور دلچسپ مشق۔',
        },
        tags: { en: ['Stars', 'Homework', 'Quizzes'], ur: ['ستارے', 'ہوم ورک', 'کوئز'] },
      },
      {
        href: '/student/middle',
        icon: 'book',
        tone: 'purple',
        title: { en: 'Student · Middle', ur: 'طالب علم · مڈل' },
        desc: {
          en: 'Class 5 to 8 — subjects, lectures, results and streak rewards.',
          ur: 'جماعت 5 تا 8 — مضامین، لیکچرز، نتائج اور تسلسل کے انعامات۔',
        },
        tags: { en: ['Subjects', 'Lectures', 'Results'], ur: ['مضامین', 'لیکچرز', 'نتائج'] },
      },
      {
        href: '/student/secondary',
        icon: 'gradCap',
        tone: 'rose',
        title: { en: 'Student · Secondary', ur: 'طالب علم · سیکنڈری' },
        desc: {
          en: 'Class 9 and 10 — board prep, past papers and performance analytics.',
          ur: 'جماعت 9 اور 10 — بورڈ کی تیاری، سابقہ پرچے اور کارکردگی کا تجزیہ۔',
        },
        tags: { en: ['Board prep', 'Analytics', 'Timetable'], ur: ['بورڈ تیاری', 'تجزیہ', 'ٹائم ٹیبل'] },
      },
    ],
  },
  {
    key: 'families',
    cols: 2,
    label: { en: 'Families', ur: 'خاندان' },
    note: {
      en: 'A single calm view of your child’s school day.',
      ur: 'آپ کے بچے کے اسکول کے دن کا ایک پرسکون منظر۔',
    },
    portals: [
      {
        href: '/parent',
        icon: 'users',
        tone: 'green',
        title: { en: 'Parent', ur: 'والدین' },
        desc: {
          en: 'Attendance, results, fee challans and direct messages to teachers.',
          ur: 'حاضری، نتائج، فیس چالان اور اساتذہ کو براہِ راست پیغامات۔',
        },
        tags: { en: ['Children', 'Fees', 'Notices'], ur: ['بچے', 'فیس', 'اعلانات'] },
      },
    ],
  },
];

export default function PortalsClient() {
  const { lang } = useApp();
  const ur = lang === 'ur';
  const { isSignedIn } = useUser();
  const { profile } = useProfile();
  const L = (value) => (value && (value[lang] || value.en)) || '';

  const homeHref = (profile?.role && ROLE_HOME_ROUTES[profile.role]) || '/student/primary';

  return (
    <div className="container page portals-page">
      <PortalHero
        eyebrow={ur ? 'ایک کیمپس، کئی دروازے' : 'One campus, many doors'}
        title={ur ? 'اپنا پورٹل منتخب کریں' : 'Choose your portal'}
        subtitle={
          ur
            ? 'طلبہ، والدین، اساتذہ اور اسکول قیادت کے لیے الگ الگ پورٹل — ایک ہی محفوظ اکاؤنٹ سے۔'
            : 'Purpose-built workspaces for students, parents, faculty and school leadership — all behind one secure account.'
        }
        chips={[
          { icon: 'school', label: ur ? '8 پورٹل' : '8 portals' },
          { icon: 'lock', label: ur ? 'صرف اسکول اکاؤنٹ' : 'School accounts only', gold: true },
        ]}
        actions={
          isSignedIn ? (
            <Link href={homeHref} className="btn">
              <Icon name="home" size={16} />
              {ur ? 'میرا ڈیش بورڈ' : 'Go to my dashboard'}
            </Link>
          ) : (
            <Link href="/sign-in" className="btn">
              <Icon name="lock" size={16} />
              {ur ? 'سائن ان کریں' : 'Sign in to continue'}
            </Link>
          )
        }
        monogram="P"
      />

      {GROUPS.map((group) => (
        <section className="portals-group" key={group.key}>
          <div className="portals-group-head">
            <h2>{L(group.label)}</h2>
            <p>{L(group.note)}</p>
          </div>
          <div className={`portals-grid cols-${group.cols || 3}`}>
            {group.portals.map((portal) => (
              <Link href={portal.href} className="portal-card" key={portal.href}>
                <span className={`pc-icon tone-${portal.tone}`} aria-hidden="true">
                  <Icon name={portal.icon} size={22} />
                </span>
                <span className="pc-body">
                  <strong>{L(portal.title)}</strong>
                  <small>{L(portal.desc)}</small>
                  <span className="pc-tags">
                    {L(portal.tags).map((tag) => (
                      <span key={tag}>{tag}</span>
                    ))}
                  </span>
                </span>
                <span className="pc-arrow" aria-hidden="true">
                  <Icon name="arrowRight" size={16} flipRtl />
                </span>
              </Link>
            ))}
          </div>
        </section>
      ))}

      <section className="portals-help">
        <div className="ph-copy">
          <span className="ph-eyebrow">{ur ? 'مدد چاہیے؟' : 'Need access?'}</span>
          <h2>{ur ? 'اکاؤنٹ نہیں ہے؟' : 'No account yet?'}</h2>
          <p>
            {ur
              ? 'پورٹل صرف داخل شدہ طلبہ، ان کے والدین اور اسکول اسٹاف کے لیے ہیں۔ اپنے کلاس ٹیچر یا اسکول آفس سے رابطہ کریں۔'
              : 'Portals are issued to enrolled students, their guardians and school staff. Contact the school office to activate yours.'}
          </p>
          <div className="ph-actions">
            <Link href="/contact" className="btn">
              {ur ? 'اسکول سے رابطہ' : 'Contact the school'}
              <Icon name="arrowRight" size={15} flipRtl />
            </Link>
            <Link href="/admissions" className="btn btn-ghost">
              {ur ? 'داخلہ معلومات' : 'Admissions'}
            </Link>
          </div>
        </div>
        <div className="ph-art" aria-hidden="true">
          <Icon name="shield" size={120} />
        </div>
      </section>
    </div>
  );
}
