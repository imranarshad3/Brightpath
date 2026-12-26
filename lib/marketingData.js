/**
 * Public marketing content shared by the marketing sections in
 * components/MarketingSections.js.
 *
 * Everything here is bilingual ({ en, ur }) so sections can render in both
 * languages through the existing `tr()` helper. Contact details are never
 * invented — they come from lib/siteConfig.js (env driven) and anything unset
 * simply is not rendered.
 */
import { bi } from './i18n';

/* ---------------------------------------------------------------------------
   Testimonials — parent and teacher voices
   --------------------------------------------------------------------------- */

export const TESTIMONIALS = [
  {
    id: 'T-1',
    quote: bi(
      'The parent portal changed how we follow school. Attendance, homework and fee challans are all in one place, and the teachers reply the same day.',
      'والدین پورٹل نے ہمارے اسکول کو دیکھنے کا طریقہ بدل دیا۔ حاضری، ہوم ورک اور فیس چیلن ایک ہی جگہ ہیں اور اساتذہ ایسے ہی جواب دیتے ہیں۔'
    ),
    name: 'Ayesha Khan',
    role: bi('Parent · Class 7-A', 'والدین · جماعت 7-A'),
    avatar: '/images/parent-0.jpg',
    stars: 5,
  },
  {
    id: 'T-2',
    quote: bi(
      'My daughter moved here in Class 3 and her confidence has grown every term. The recorded lessons mean she can revise a hard topic on her own.',
      'میری بیٹی جماعت 3 میں یہاں آئی اور ہر سمسٹر میں اس کا اعتماد بڑھا ہے۔ ریکارڈڈ اسباق سے وہ مشکل مضامین خود دہرا سکتی ہے۔'
    ),
    name: 'Rashid Raza',
    role: bi('Parent · Class 4-A & Class 10-A', 'والدین · جماعت 4-A اور 10-A'),
    avatar: '/images/parent-1.jpg',
    stars: 5,
  },
  {
    id: 'T-3',
    quote: bi(
      'Small classes mean I know every learner by name. The LMS handles the records, so teaching time stays with the students.',
      'چھوٹی جماعتیں اس لیے اچھی ہیں کہ میں ہر طالب علم کو نام سے جانتا ہوں۔ ایل ایم ایس ریکورد سنبھالتا ہے، تعلیمی وقت طلبہ کے پاس رہتا ہے۔'
    ),
    name: 'Mr. Bilal Mahmood',
    role: bi('Teacher · Science', 'استاد · سائنس'),
    avatar: '/images/st-teachers.png',
    stars: 5,
  },
  {
    id: 'T-4',
    quote: bi(
      'Fee payments take two minutes and the receipt downloads instantly. No more queues at the accounts office in the first week of the month.',
      'فیس ادا کرنا دو منٹ کا کام ہے اور رسید فوری ڈاؤن لوڈ ہو جاتی ہے۔ مہینے کے پہلے ہفتے آفس کی لائن میں نہیں لگنی پڑتی۔'
    ),
    name: 'Tariq Hassan',
    role: bi('Parent · Class 6-A', 'والدین · جماعت 6-A'),
    avatar: '/images/parent-2.jpg',
    stars: 4,
  },
  {
    id: 'T-5',
    quote: bi(
      'Science and robotics activities here are genuinely hands-on. My son explains photosynthesis at the dinner table now.',
      'یہاں کی سائنس اور روبوٹکس سرگرمیاں واقعی عملی ہیں۔ میرا بیٹا اب ڈائینگ ٹیبل پر ضیائی تالیف سمجھاتا ہے۔'
    ),
    name: 'Salman Nawaz',
    role: bi('Parent · Class 9-A', 'والدین · جماعت 9-A'),
    avatar: '/images/parent-0.jpg',
    stars: 5,
  },
  {
    id: 'T-6',
    quote: bi(
      'Bilingual support made the difference for us. Lessons stay in English while notes and homework remain available in Urdu as well.',
      'دو لسانی مدد ہمارے لیے فیصلہ کن رہی۔ اسباق انگریزی میں رہتے ہیں جبکہ نوٹس اور ہوم ورک اردو میں بھی دستیاب ہیں۔'
    ),
    name: 'Ayesha Khan',
    role: bi('Parent · Play Group', 'والدین · پلے گروپ'),
    avatar: '/images/parent-1.jpg',
    stars: 5,
  },
];

/* ---------------------------------------------------------------------------
   Campus facilities
   --------------------------------------------------------------------------- */

export const FACILITIES = [
  {
    id: 'science-lab',
    icon: 'sparkles',
    tile: 'tile-purple',
    title: bi('Science Laboratories', 'سائنس لیبارٹریز'),
    desc: bi(
      'Physics, chemistry and biology practicals from Middle onwards, with junior discovery corners for early years.',
      'مڈل سے آگے طبیعاتیات، کیمیا اور حیاتیات کے عملی کام، اور جلدی سالوں کے لیے نمائشی کونے۔'
    ),
  },
  {
    id: 'computer-lab',
    icon: 'chart',
    tile: 'tile-blue',
    title: bi('Computer Lab', 'کمپیوٹر لیبارٹری'),
    desc: bi(
      'Every learner gets a machine for coding, typing and LMS work — the same skills the portals are built on.',
      'ہر طالب علم کے پاس کوڈنگ، ٹائپنگ اور ایل ایم ایس کے لیے اپنا کمپیوٹر ہوتا ہے۔'
    ),
  },
  {
    id: 'library',
    icon: 'book',
    tile: 'tile-pink',
    title: bi('Library & Reading Corner', 'لائبریری اور پڑھائی کا کونہ'),
    desc: bi(
      'Graded readers in English and Urdu, reference shelves for projects, and a quiet space for independent study.',
      'انگریزی اور اردو میں درجہ بند کتابیں، پراجیکٹس کے لیے حوالہ جات اور پرسکون جگہ۔'
    ),
  },
  {
    id: 'sports',
    icon: 'award',
    tile: 'tile-amber',
    title: bi('Sports & Play Area', 'کھیل اور تفریح کی جگہ'),
    desc: bi(
      'A supervised playground, team games and annual sports day for every section from Play Group upward.',
      'نگرانی والی کھیل کی جگہ، ٹیم گیمز اور ہر سیکشن کے لیے سالانہ سپورٹس ڈے۔'
    ),
  },
  {
    id: 'transport',
    icon: 'home',
    tile: 'tile-green',
    title: bi('Campus Transport', 'کیمپس ٹرانسپورٹ'),
    desc: bi(
      'Pick and drop service covering the main routes, with attendance called to parents at drop-off.',
      'مرکزی روٹوں پر آنے جانے کی سہولت، اور پہنچانے پر والدین کو اطلاع۔'
    ),
  },
  {
    id: 'safety',
    icon: 'shield',
    tile: 'tile-purple',
    title: bi('Safe & Cared For', 'محفوظ اور خیال رکھا جاتا ہے'),
    desc: bi(
      'First-aid trained staff, a sick bay, supervised gates and a clear safeguarding policy for every child.',
      'پہلی امداد میں تربیت یافتہ عملہ، معائنہ کمرہ، نگرانی والے دروازے اور ہر بچے کے لیے حفاظتی پالیسی۔'
    ),
  },
];

/* ---------------------------------------------------------------------------
   Fee structure — indicative monthly tuition, kept in step with the demo
   invoices in lib/schoolData.js (8500 / 9500 / 11500).
   --------------------------------------------------------------------------- */

export const FEE_STRUCTURE = [
  {
    id: 'primary',
    section: bi('Primary', 'پرائمری'),
    classes: bi('Play Group – Class 4', 'پلے گروپ – جماعت 4'),
    monthly: 8500,
    admission: 4000,
    annual: 3000,
    note: bi(
      'Includes books, activity material and LMS access.',
      'کتابیں، سرگرمی کا سامان اور ایل ایم ایس رسائی شامل ہے۔'
    ),
  },
  {
    id: 'middle',
    section: bi('Middle', 'مڈل'),
    classes: bi('Class 5 – 8', 'جماعت 5 – 8'),
    monthly: 9500,
    admission: 5000,
    annual: 3500,
    note: bi(
      'Includes lab access, project material and LMS access.',
      'لیبارٹری رسائی، پراجیکٹ کا سامان اور ایل ایم ایس شامل ہے۔'
    ),
  },
  {
    id: 'secondary',
    section: bi('Secondary', 'سیکنڈری'),
    classes: bi('Class 9 – 10', 'جماعت 9 – 10'),
    monthly: 11500,
    admission: 6000,
    annual: 4000,
    note: bi(
      'Includes board exam preparation, lab practicals and LMS access.',
      'بورڈ امتحان کی تیاری، عملی کام اور ایل ایم ایس شامل ہے۔'
    ),
  },
];

export const FEE_STRUCTURE_FOOTNOTES = [
  bi(
    'Figures are indicative monthly tuition for the current session. The accounts office confirms the final challan at admission.',
    'ارقام موجودہ سیشن کی رہنمائی کے لیے ہیں۔ حتمی چیلن داخلے پر اکاؤنٹس آفس کی طرف سے تیار کیا جاتا ہے۔'
  ),
  bi(
    'Concessions and sibling discounts are available on request — ask the admissions team.',
    'رخصت اور بھائی بہن کی رخصت درخواست پر دستیاب ہے — داخلہ ٹیم سے پوچھیں۔'
  ),
];

/* ---------------------------------------------------------------------------
   Documents a parent brings to admission
   --------------------------------------------------------------------------- */

export const ADMISSION_DOCUMENTS = [
  { icon: 'fileText', text: bi('Birth certificate or B-Form (copy)', 'پیدائشی سرٹیفکیٹ یا بی فارم (کاپی)') },
  { icon: 'user', text: bi("Parents' CNIC (copy)", 'والدین کا شناختی کارڈ (کاپی)') },
  { icon: 'star', text: bi('Four recent passport-size photographs', 'چار تازہ پاسپورٹ سائز تصاویر') },
  { icon: 'clipboard', text: bi('Previous school report card (if applicable)', 'پچھلے اسکول کا رپورٹ کارڈ (اگر لاگو ہو)') },
  { icon: 'shield', text: bi('Transfer certificate from the last school (Class 1 onward)', 'پچھلے اسکول سے تبدیلی کا سرٹیفکیٹ (جماعت 1 سے)') },
  { icon: 'checkCircle', text: bi('Immunisation record for early years', 'جaldی سالوں کے لیے حتمی تزریقات کا ریکارڈ') },
];

/* ---------------------------------------------------------------------------
   Department contacts — reach details come from env, never invented
   --------------------------------------------------------------------------- */

export const DEPARTMENTS = [
  {
    id: 'admissions',
    icon: 'clipboard',
    title: bi('Admissions Desk', 'داخلہ ڈیسک'),
    desc: bi(
      'Applications, campus visits, assessment dates and seat availability.',
      'درخواستیں، کیمپس کی ملاقات، جائزے کی تاریخیں اور نشستیں۔'
    ),
    reach: 'contact',
  },
  {
    id: 'accounts',
    icon: 'wallet',
    title: bi('Accounts Office', 'اکاؤنٹس آفس'),
    desc: bi(
      'Fee challans, receipts, concessions and payment plans.',
      'فیس چیلن، رسیدیں، رخصت اور ادائیگی کے منصوبے۔'
    ),
    reach: 'contact',
  },
  {
    id: 'principal',
    icon: 'award',
    title: bi("Principal's Office", 'پرنسپل آفس'),
    desc: bi(
      'Academic policy, student welfare and escalated concerns.',
      'تعلیمی پالیسی، طلبہ کی بہبود اور اہم شکایات۔'
    ),
    reach: 'contact',
  },
  {
    id: 'transport',
    icon: 'home',
    title: bi('Transport Desk', 'ٹرانسپورٹ ڈیسک'),
    desc: bi(
      'Routes, pick-up timing and stop changes for the school van service.',
      'روٹ، پہنچانے کا وقت اور اسکول وین کے اسٹاپ میں تبدیلی۔'
    ),
    reach: 'contact',
  },
];

/* ---------------------------------------------------------------------------
   Social links — only rendered when configured through the environment.
   --------------------------------------------------------------------------- */

export const SOCIAL_LINKS = [
  { id: 'facebook', icon: 'facebook', label: 'Facebook', url: (process.env.NEXT_PUBLIC_SOCIAL_FACEBOOK || '').trim() },
  { id: 'twitter', icon: 'twitter', label: 'X / Twitter', url: (process.env.NEXT_PUBLIC_SOCIAL_TWITTER || '').trim() },
  { id: 'instagram', icon: 'instagram', label: 'Instagram', url: (process.env.NEXT_PUBLIC_SOCIAL_INSTAGRAM || '').trim() },
  { id: 'youtube', icon: 'youtube', label: 'YouTube', url: (process.env.NEXT_PUBLIC_SOCIAL_YOUTUBE || '').trim() },
].filter((s) => s.url);

/* ---------------------------------------------------------------------------
   Gallery — real photography from /public/images with the existing categories
   --------------------------------------------------------------------------- */

export const GALLERY_PHOTOS = [
  {
    id: 'GP-1',
    cat: 'Campus',
    src: '/images/campus-lg.jpg',
    title: bi('The Main Campus', 'مرکزی کیمپس'),
    desc: bi('Classrooms, courtyard and offices around a shared green.', 'کلاس روم، صحن اور دفاتر ایک مشترکہ سبز کے گرد۔'),
  },
  {
    id: 'GP-2',
    cat: 'Campus',
    src: '/images/campus.jpg',
    title: bi('Courtyard Assembly', 'صحن میں اسمبلی'),
    desc: bi('Morning assembly where every section begins the day together.', 'صبح کی اسمبلی جہاں ہر سیکشن ایک ساتھ دن شروع کرتا ہے۔'),
  },
  {
    id: 'GP-3',
    cat: 'Academics',
    src: '/images/kid-primary.jpg',
    title: bi('Primary Classroom', 'پرائمری کلاس روم'),
    desc: bi('Early years learning through play, stories and activity tables.', 'کھیل، کہانیوں اور سرگرمیوں کے ذریعے سیکھنا۔'),
  },
  {
    id: 'GP-4',
    cat: 'Academics',
    src: '/images/kid-middle.jpg',
    title: bi('Middle Section at Work', 'مڈل سیکشن کی تعلیم'),
    desc: bi('Group work, notebooks out and questions on the board.', 'گروپ کام، نوٹ بکیں اور بورڈ پر سوال۔'),
  },
  {
    id: 'GP-5',
    cat: 'Academics',
    src: '/images/kid-secondary.jpg',
    title: bi('Secondary Study Hall', 'سیکنڈری اسٹڈی ہال'),
    desc: bi('Matric students preparing for board examinations.', 'میٹرک کے طلبہ بورڈ امتحان کی تیاری کرتے ہوئے۔'),
  },
  {
    id: 'GP-6',
    cat: 'Events',
    src: '/images/brightpath-robotics-hero.webp',
    title: bi('Science & Robotics Fair', 'سائنس اور روبوٹکس فیئر'),
    desc: bi('Class 8-B and Class 10-A took gold at the inter-school STEM fair.', 'جماعت 8 اور 10 نے انٹر اسکول سٹیم فیئر میں گولڈ جیتی۔'),
  },
  {
    id: 'GP-7',
    cat: 'Events',
    src: '/images/hero-kids.jpg',
    title: bi('Sports Day', 'سپورٹس ڈے'),
    desc: bi('Team races and cheering crowds from every class.', 'ٹیم ریس اور ہر جماعت کے شوردار حامی۔'),
  },
  {
    id: 'GP-8',
    cat: 'Campus',
    src: '/images/brightpath-learning-together.webp',
    title: bi('Learning Together', 'ایک ساتھ سیکھنا'),
    desc: bi('Older pupils sharing a model project with the early years.', 'بڑے طلبہ چھوٹے بچوں کے ساتھ پراجیکٹ شیئر کرتے ہوئے۔'),
  },
];

/* ---------------------------------------------------------------------------
   Achievement highlights — drawn from published notices and results
   --------------------------------------------------------------------------- */

export const ACHIEVEMENTS = [
  {
    id: 'A-1',
    icon: 'award',
    value: '2×',
    label: bi('Gold medals — Lahore Inter-School STEM Fair', 'گولڈ میڈل — لاہور انٹر اسکول سٹیم فیئر'),
  },
  {
    id: 'A-2',
    icon: 'gradCap',
    value: bi('A+ average', 'A+ اوسط'),
    label: bi('Top performers across Primary, Middle & Secondary', 'پرائمری، مڈل اور سیکنڈری میں نمایاں نتائج'),
  },
  {
    id: 'A-3',
    icon: 'checkCircle',
    value: bi('100%', '100%'),
    label: bi('Annual exam results published to portals on time', 'سالانہ نتائج وقت پر پورٹلز پر شائع'),
  },
  {
    id: 'A-4',
    icon: 'users',
    value: bi('96%', '96%'),
    label: bi('Average attendance across the campus', 'کیمپس بھر میں اوسط حاضری'),
  },
];

/* ---------------------------------------------------------------------------
   FAQ sets — one source for every FaqAccordion on the site
   --------------------------------------------------------------------------- */

export const FAQ_SETS = {
  admissions: [
    {
      q: bi('Which grades can I apply for?', 'کون سی جماعتیں درخواست کے لیے دستیاب ہیں؟'),
      a: bi(
        'BrightPath offers Play Group through Class 10, split into Primary, Middle and Secondary sections.',
        'برائٹ پاتھ پلے گروپ سے جماعت دہم تک ہے، جو پرائمری، مڈل اور سیکنڈری سیکشنز میں تقسیم ہے۔'
      ),
      link: { href: '/classes', en: 'View all classes', ur: 'تمام جماعتیں دیکھیں' },
    },
    {
      q: bi('Which language are lessons taught in?', 'تعلیم کس زبان میں ہوتی ہے؟'),
      a: bi(
        'Both English and Urdu medium are offered, and the portal works in both languages too.',
        'انگریزی اور اردو دونوں میڈیم دستیاب ہیں، اور پورٹل بھی دونوں زبانوں میں کام کرتا ہے۔'
      ),
    },
    {
      q: bi('What documents do I need to submit?', 'کون سی دستاویزات جمع کروانی ہیں؟'),
      a: bi(
        'A birth certificate or B-Form, parents’ CNIC, photographs and the previous report card. The full checklist is listed above.',
        'پیدائشی سرٹیفکیٹ یا بی فارم، والدین کا شناختی کارڈ، تصاویر اور پچھلا رپورٹ کارڈ۔ مکمل فہرست اوپر موجود ہے۔'
      ),
    },
    {
      q: bi('What does the monthly fee cover?', 'ماہانہ فیس میں کیا شامل ہے؟'),
      a: bi(
        'Tuition, activity material and full LMS access. The section-wise structure is listed above; the accounts office confirms the final challan.',
        'توانائی، سرگرمی کا سامان اور مکمل ایل ایم ایس رسائی۔ سیکشن وار ساخت اوپر موجود ہے؛ حتمی چیلن اکاؤنٹس آفس تیار کرتی ہے۔'
      ),
      link: { href: '/admissions#fees', en: 'See the fee structure', ur: 'فیس کی ساخت دیکھیں' },
    },
    {
      q: bi('Can I visit the campus before applying?', 'درخواست سے پہلے کیمپس دیکھ سکتا ہوں؟'),
      a: bi(
        'Yes — ask the admissions desk for a campus tour and a short assessment slot.',
        'جی ہاں — داخلہ ڈیسک سے کیمپس کی ملاقات اور مختصر جائزے کا وقت لیں۔'
      ),
      link: { href: '/contact', en: 'Arrange a visit', ur: 'ملاقات طے کریں' },
    },
  ],
  contact: [
    {
      q: bi('How quickly will you reply?', 'آپ کتنی جلدی جواب دیں گے؟'),
      a: bi(
        'Messages are answered within one working day; admissions enquiries within two working days.',
        'پیغامات ایک کام کے دن میں اور داخلے کے سوالات دو کام کے دنوں میں جواب دیے جاتے ہیں۔'
      ),
    },
    {
      q: bi('Can I book a campus tour?', 'کیا میں کیمپس کی ملاقات بک کروا سکتا ہوں؟'),
      a: bi(
        'Yes. Mention the day and time you prefer in your message and the admissions desk will confirm.',
        'جی ہاں۔ اپنے پیغام میں پسندیدہ دن اور وقت لکھیں، داخلہ ڈیسک تصدیق کرے گی۔'
      ),
    },
    {
      q: bi('Where do I pay fees?', 'فیس کہاں جمع کروانی ہے؟'),
      a: bi(
        'Through the parent portal online, or at the accounts desk by bank transfer during office hours.',
        'والدین پورٹل سے آن لائن، یا دفتر کے اوقات میں بینک ٹرانسفر سے اکاؤنٹس ڈیسک پر۔'
      ),
      link: { href: '/portals', en: 'Open the parent portal', ur: 'والدین پورٹل کھولیں' },
    },
    {
      q: bi('Do you arrange transport?', 'کیا ٹرانسپورٹ کی سہولت ہے؟'),
      a: bi(
        'Yes, pick and drop covers the main routes. Ask the transport desk for stops near your home.',
        'جی ہاں، آنے جانے کی سہولت مرکزی روٹوں پر ہے۔ گھر کے قریب کے اسٹاپ کے لیے ٹرانسپورٹ ڈیسک سے پوچھیں۔'
      ),
    },
  ],
  lms: [
    {
      q: bi('Do I need to install anything?', 'کیا مجھے کچھ انسٹال کرنا ہوگا؟'),
      a: bi(
        'No. The LMS runs in any modern browser on a phone, tablet or laptop — sign in and your classes appear.',
        'نہیں۔ ایل ایم ایس فون، ٹیبلٹ یا لیپ ٹاپ کے کسی بھی جدید براؤزر میں چلتا ہے — سائن اِن کریں اور آپ کی جماعتیں نظر آئیں گی۔'
      ),
    },
    {
      q: bi('Can parents see the same records?', 'کیا والدین بھی وہی ریکورد دیکھ سکتے ہیں؟'),
      a: bi(
        'Parents get their own portal showing attendance, results, homework and fee statements for each linked child.',
        'والدین کو اپنا الگ پورٹل ملتا ہے جس میں ہر منسلک بچے کی حاضری، نتائج، ہوم ورک اور فیس دیکھی جا سکتی ہے۔'
      ),
      link: { href: '/portals', en: 'See all portals', ur: 'تمام پورٹلز دیکھیں' },
    },
    {
      q: bi('What happens to lessons during holidays?', 'تعطیلات میں اسباق کیا ہوتے ہیں؟'),
      a: bi(
        'Recorded lectures and holiday packets stay available in the LMS throughout the break.',
        'ریکارڈڈ لیکچرز اور تعطیلات کا مواد پوری تعطیلات کے دوران ایل ایم ایس پر دستیاب رہتا ہے۔'
      ),
    },
    {
      q: bi('How are quizzes scored?', 'کوئز کیسے نمایاں ہوتے ہیں؟'),
      a: bi(
        'Quizzes are marked instantly, saved to your profile and counted towards stars and badges.',
        'کوئز فوری نمایاں ہوتے ہیں، پروفائل میں محفوظ ہوتے ہیں اور اسٹارز اور بیجز میں شمار ہوتے ہیں۔'
      ),
      link: { href: '/rewards', en: 'See rewards', ur: 'انعامات دیکھیں' },
    },
  ],
  portals: [
    {
      q: bi('How do I get an account?', 'میرا اکاؤنٹ کیسے بنے گا؟'),
      a: bi(
        'Students and staff receive a sign-in invitation from the school. Parents are linked to their children by the office.',
        'طلبہ اور عملے کو اسکول سے سائن اِن کی دعوت ملتی ہے۔ والدین کو آفس کی طرف سے بچوں سے منسلک کیا جاتا ہے۔'
      ),
      link: { href: '/contact', en: 'Ask for access', ur: 'رسائی کے لیے پوچھیں' },
    },
    {
      q: bi('Is my child’s data safe?', 'کیا میرے بچے کا ڈیٹا محفوظ ہے؟'),
      a: bi(
        'Each portal only shows records the signed-in role is permitted to see, and access is logged.',
        'ہر پورٹل صف اور ریکورد دکھاتا ہے جس کی اجازت اس رول کو ہے، اور رسائی کا ریکارڈ رکھا جاتا ہے۔'
      ),
      link: { href: '/privacy', en: 'Privacy policy', ur: 'رازداری پالیسی' },
    },
    {
      q: bi('Which portal should I use?', 'میرے لیے کون سا پورٹل ہے؟'),
      a: bi(
        'Students use their section portal, parents the parent portal, and teachers their faculty desk. The overview page explains each one.',
        'طلبہ اپنے سیکشن کا، والدین والدین والا اور اساتذہ اپنا فیکلٹی پورٹل استعمال کرتے ہیں۔'
      ),
      link: { href: '/portals', en: 'Portal overview', ur: 'پورٹل کا تعارف' },
    },
  ],
  classes: [
    {
      q: bi('What is the age for Play Group?', 'پلے گروپ کی عمر کیا ہے؟'),
      a: bi('Play Group starts at 3 years, Nursery at 4 and KG at 5.', 'پلے گروپ 3 سال، نرسری 4 سال اور کے جی 5 سال سے شروع ہوتا ہے۔'),
    },
    {
      q: bi('How big are the classes?', 'جماعتیں کتنی بڑی ہوتی ہیں؟'),
      a: bi(
        'Classes stay small so every learner gets attention — sections are capped and split into groups for activities.',
        'ہر طالب علم کو توجہ ملے اس لیے جماعتیں چھوٹی رکھی جاتی ہیں — سرگرمیوں کے لیے گروپ میں تقسیم کیا جاتا ہے۔'
      ),
    },
    {
      q: bi('Do classes follow a fixed timetable?', 'کیا جماعتیں طے شدہ ٹائم ٹیبل پر چلتی ہیں؟'),
      a: bi(
        'Yes, a weekly timetable of six periods covers Monday to Friday, published to every portal.',
        'جی ہاں، پیر سے جمعہ تک چھ پیریڈوں کا ہفتہ وار ٹائم ٹیبل ہر پورٹل پر شائع ہوتا ہے۔'
      ),
      link: { href: '/calendar', en: 'Academic calendar', ur: 'تعلیمی کیلنڈر' },
    },
    {
      q: bi('How do I apply for a specific class?', 'کسی خاص جماعت کے لیے درخواست کیسے دیں؟'),
      a: bi(
        'Choose the section in the online application, or visit the campus for an assessment.',
        'آن لائن درخواست میں سیکشن منتخب کریں، یا جائزے کے لیے کیمپس تشریف لائیں۔'
      ),
      link: { href: '/admissions#apply', en: 'Apply now', ur: 'ابھی درخواست دیں' },
    },
  ],
};

/* ---------------------------------------------------------------------------
   Learning journey — the academic pathway, used as the About timeline
   --------------------------------------------------------------------------- */

export const LEARNING_JOURNEY = [
  {
    id: 'J-1',
    stage: bi('Early Years', 'ابتدائی سال'),
    age: bi('Ages 3–5', '3 تا 5 سال'),
    title: bi('Play Group, Nursery & KG', 'پلے گروپ، نرسری اور کے جی'),
    desc: bi(
      'Learning through play, stories and routine — the first steps into a school day.',
      'کھیل، کہانیوں اور طریقے کے ذریعے سیکھنا — اسکول کے دن کے پہلے قدم۔'
    ),
  },
  {
    id: 'J-2',
    stage: bi('Primary', 'پرائمری'),
    age: bi('Classes 1–4', 'جماعت 1–4'),
    title: bi('Foundations that stick', 'بنیادی مضامین'),
    desc: bi(
      'Reading, numbers, science and Urdu built carefully with daily practice.',
      'پڑھنا، حساب، سائنس اور اردو روزانہ مشق کے ساتھ۔'
    ),
  },
  {
    id: 'J-3',
    stage: bi('Middle', 'مڈل'),
    age: bi('Classes 5–8', 'جماعت 5–8'),
    title: bi('Reasoning & projects', 'استدلال اور پراجیکٹس'),
    desc: bi(
      'Subject teachers, lab work, computer science and team projects take over.',
      'موضوع وار اساتذہ، لیبارٹری، کمپیوٹر سائنس اور ٹیم پراجیکٹس۔'
    ),
  },
  {
    id: 'J-4',
    stage: bi('Secondary', 'سیکنڈری'),
    age: bi('Classes 9–10', 'جماعت 9–10'),
    title: bi('Board exam years', 'بورڈ امتحان کے سال'),
    desc: bi(
      'Matric preparation, past-paper practice and guided study plans for the board.',
      'میٹرک کی تیاری، ماضی کے پیپرز اور بورڈ کے لیے رہنمائی والے منصوبے۔'
    ),
  },
];

/* ---------------------------------------------------------------------------
   How the LMS works — three steps for the LMS page
   --------------------------------------------------------------------------- */

export const LMS_STEPS = [
  {
    id: 'L-1',
    icon: 'lock',
    title: bi('Sign in to your portal', 'اپنے پورٹل میں سائن اِن کریں'),
    desc: bi(
      'Each role opens its own workspace — students, parents and faculty see different records.',
      'ہر رول کا اپنا کام کا مقام ہے — طلبہ، والدین اور اساتذہ الگ ریکورد دیکھتے ہیں۔'
    ),
  },
  {
    id: 'L-2',
    icon: 'video',
    title: bi('Lessons, homework & quizzes', 'اسباق، ہوم ورک اور کوئزز'),
    desc: bi(
      'Published lectures, assigned work and instant scoring appear the moment they are set.',
      'شائع شدہ لیکچرز، مقررہ کام اور فوری نمایاں ابھی منتشر ہوتے ہی نظر آتے ہیں۔'
    ),
  },
  {
    id: 'L-3',
    icon: 'chart',
    title: bi('Track progress together', 'پیش رفت مل کر دیکھیں'),
    desc: bi(
      'Attendance, marks and feedback stay visible to the student, the parent and the teacher at once.',
      'حاضری، نمبر اور رائے طالب علم، والدین اور استاد کو ایک ساتھ نظر آتے ہیں۔'
    ),
  },
];

const marketingData = {
  TESTIMONIALS,
  FACILITIES,
  FEE_STRUCTURE,
  FEE_STRUCTURE_FOOTNOTES,
  ADMISSION_DOCUMENTS,
  DEPARTMENTS,
  SOCIAL_LINKS,
  GALLERY_PHOTOS,
  ACHIEVEMENTS,
  FAQ_SETS,
  LEARNING_JOURNEY,
  LMS_STEPS,
};

export default marketingData;
