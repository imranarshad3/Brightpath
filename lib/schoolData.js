import { bi } from './i18n';

/**
 * Academic sections aligned strictly to Play Group–Class 4, Class 5–8, and Class 9–10.
 */
export const ACADEMIC_SECTIONS = [
  {
    id: 'primary',
    cls: 'pink',
    chip: bi('Play Group – Class 4', 'پلے گروپ – جماعت 4'),
    title: bi('Primary Section', 'پرائمری سیکشن'),
    desc: bi('Playful Learning & Foundation Building', 'کھیل کود اور بنیادی تصور کے ساتھ سیکھنا'),
    href: '/student/primary',
    ages: bi('Ages 3–10 Years', 'عمر 3 تا 10 سال'),
    tagline: bi('Play • Learn • Grow', 'کھیل • سیکھ • بڑھ'),
    btn: 'purple',
  },
  {
    id: 'middle',
    cls: 'blue',
    chip: bi('Class 5 – Class 8', 'جماعت 5 – جماعت 8'),
    title: bi('Middle Section', 'مڈل سیکشن'),
    desc: bi('Structured Concepts, Projects & Quizzes', 'مضبوط تصورات، پراجیکٹس اور کوئزز'),
    href: '/student/middle',
    ages: bi('Ages 10–14 Years', 'عمر 10 تا 14 سال'),
    tagline: bi('Explore • Practice • Excel', 'دریافت • مشق • امتیاز'),
    btn: 'green',
  },
  {
    id: 'secondary',
    cls: 'green',
    chip: bi('Class 9 – Class 10', 'جماعت 9 – جماعت 10'),
    title: bi('Secondary Section', 'سیکنڈری سیکشن'),
    desc: bi('Matric Preparation & Academic Analytics', 'میٹرک کی تیاری اور تعلیمی تجزیہ'),
    href: '/student/secondary',
    ages: bi('Ages 14–16 Years', 'عمر 14 تا 16 سال'),
    tagline: bi('Prepare • Perform • Succeed', 'تیاری • کارکردگی • کامیابی'),
    btn: 'navy',
  },
];

export const COURSES = [
  {
    slug: 'mathematics',
    name: bi('Mathematics', 'ریاضی'),
    tile: 'tile-purple',
    desc: bi('Build Your Problem-Solving Skills', 'مسائل حل کرنے کی مہارت بنائیں'),
    level: 'Primary',
    levelLabel: bi('Primary', 'پرائمری'),
    chapters: 12,
    lectures: 40,
    quizzes: 10,
    teacher: 'Ms. Hina Tariq',
    modules: [
      { title: bi('Numbers & Place Value', 'اعداد اور مقامی قیمت'), duration: '18 min', type: 'video', done: true },
      { title: bi('Addition & Subtraction', 'جمع اور تفریق'), duration: '22 min', type: 'video', done: true },
      { title: bi('Fractions & Decimals', 'کسور اور اعشاریہ'), duration: '25 min', type: 'notes', done: false },
      { title: bi('Chapter 1 Practice Sheet', 'باب 1 مشقی ورقہ'), duration: '15 min', type: 'quiz', done: false },
    ],
  },
  {
    slug: 'science',
    name: bi('Science', 'سائنس'),
    tile: 'tile-blue',
    desc: bi('Explore Nature & Experiments', 'فطرت اور تجربات دریافت کریں'),
    level: 'Primary',
    levelLabel: bi('Primary', 'پرائمری'),
    chapters: 10,
    lectures: 32,
    quizzes: 8,
    teacher: 'Mr.Bilal Mahmood',
    modules: [
      { title: bi('Living Things & Plants', 'جاندار اور پودے'), duration: '20 min', type: 'video', done: true },
      { title: bi('States of Matter', 'مادے کی حالتیں'), duration: '24 min', type: 'video', done: false },
      { title: bi('Solar System Tour', 'نظامِ شمسی کی سیر'), duration: '15 min', type: 'notes', done: false },
    ],
  },
  {
    slug: 'english',
    name: bi('English', 'انگریزی'),
    tile: 'tile-pink',
    desc: bi('Read, Speak & Write Fluently', 'روانی سے پڑھیں، بولیں اور لکھیں'),
    level: 'Primary',
    levelLabel: bi('Primary', 'پرائمری'),
    chapters: 14,
    lectures: 36,
    quizzes: 12,
    teacher: 'Ms. Sana Farooq',
    modules: [
      { title: bi('Phonics & Vocabulary', 'صوتیات اور ذخیرہ الفاظ'), duration: '16 min', type: 'video', done: true },
      { title: bi('Grammar Foundations', 'بنیادی قواعد'), duration: '21 min', type: 'notes', done: true },
      { title: bi('Creative Story Writing', 'تخلیقی کہانی نویسی'), duration: '19 min', type: 'video', done: false },
    ],
  },
  {
    slug: 'urdu',
    name: bi('Urdu', 'اردو'),
    tile: 'tile-amber',
    desc: bi('Master Our National Language', 'قومی زبان میں مہارت حاصل کریں'),
    level: 'Primary',
    levelLabel: bi('Primary', 'پرائمری'),
    chapters: 12,
    lectures: 30,
    quizzes: 9,
    teacher: 'Mrs. Nadia Siddiqui',
    modules: [
      { title: bi('حروفِ تہجی اور تلفظ', 'حروفِ تہجی اور تلفظ'), duration: '15 min', type: 'video', done: true },
      { title: bi('نظم و نثر کا مطالعہ', 'نظم و نثر کا مطالعہ'), duration: '20 min', type: 'notes', done: false },
      { title: bi('مضمون نویسی', 'مضمون نویسی'), duration: '25 min', type: 'notes', done: false },
    ],
  },
  {
    slug: 'computer',
    name: bi('Computer Science', 'کمپیوٹر سائنس'),
    tile: 'tile-blue',
    desc: bi('Coding, Logic & Digital Literacy', 'کوڈنگ، منطق اور ڈیجیٹل مہارت'),
    level: 'Middle',
    levelLabel: bi('Middle', 'مڈل'),
    chapters: 10,
    lectures: 28,
    quizzes: 10,
    teacher: 'Mr. Usman Tariq',
    modules: [
      { title: bi('Algorithms & Flowcharts', 'الگورتھم اور فلو چارٹ'), duration: '26 min', type: 'video', done: true },
      { title: bi('HTML & CSS Basics', 'ایچ ٹی ایم ایل اور سی ایس ایس'), duration: '32 min', type: 'video', done: false },
      { title: bi('Cyber Safety Rules', 'سائبر تحفظ کے اصول'), duration: '14 min', type: 'notes', done: false },
    ],
  },
  {
    slug: 'social-studies',
    name: bi('Social Studies', 'معاشرتی علوم'),
    tile: 'tile-green',
    desc: bi('History, Civics & Geography', 'تاریخ، شہریت اور جغرافیہ'),
    level: 'Middle',
    levelLabel: bi('Middle', 'مڈل'),
    chapters: 11,
    lectures: 26,
    quizzes: 8,
    teacher: 'Mr. Kamran Shah',
    modules: [
      { title: bi('Geography of Pakistan', 'پاکستان کا جغرافیہ'), duration: '24 min', type: 'video', done: true },
      { title: bi('Indus Valley Civilization', 'وادی سندھ کی تہذیب'), duration: '28 min', type: 'notes', done: false },
    ],
  },
  {
    slug: 'islamiyat',
    name: bi('Islamiyat', 'اسلامیات'),
    tile: 'tile-green',
    desc: bi('Faith, Ethics & Character', 'ایمان، اخلاقیات اور کردار سازی'),
    level: 'Middle',
    levelLabel: bi('Middle', 'مڈل'),
    chapters: 9,
    lectures: 24,
    quizzes: 7,
    teacher: 'Qari Abdul Rehman',
    modules: [
      { title: bi('Quranic Surahs & Translation', 'قرآنی سورتیں اور ترجمہ'), duration: '20 min', type: 'video', done: true },
      { title: bi('Seerah & Moral Conduct', 'سیرتِ طیبہ اور اخلاق'), duration: '22 min', type: 'notes', done: false },
    ],
  },
  {
    slug: 'general-knowledge',
    name: bi('General Knowledge', 'معلوماتِ عامہ'),
    tile: 'tile-amber',
    desc: bi('Critical Thinking & World Awareness', 'تنقیدی سوچ اور عالمی آگاہی'),
    level: 'Middle',
    levelLabel: bi('Middle', 'مڈل'),
    chapters: 8,
    lectures: 20,
    quizzes: 8,
    teacher: 'Ms. Ayesha Noor',
    modules: [
      { title: bi('World Capitals & Landmarks', 'عالمی دارالحکومت اور مقامات'), duration: '18 min', type: 'video', done: true },
      { title: bi('Science & Inventions', 'سائنس اور ایجادات'), duration: '21 min', type: 'notes', done: false },
    ],
  },
  {
    slug: 'physics',
    name: bi('Physics', 'طبیعیات'),
    tile: 'tile-purple',
    desc: bi('Matric Class 9–10 Concepts & Labs', 'جماعت نہم و دہم تصورات اور تجربات'),
    level: 'Secondary',
    levelLabel: bi('Secondary', 'سیکنڈری'),
    chapters: 14,
    lectures: 48,
    quizzes: 14,
    teacher: 'Prof. Tariq Jamil',
    modules: [
      { title: bi('Kinematics & Motion Graphs', 'حرکیات اور گراف'), duration: '35 min', type: 'video', done: true },
      { title: bi('Newton’s Laws of Motion', 'نیوٹن کے قوانینِ حرکت'), duration: '38 min', type: 'video', done: true },
      { title: bi('Optics & Wave Mechanics', 'بصریات اور لہریں'), duration: '40 min', type: 'notes', done: false },
    ],
  },
  {
    slug: 'chemistry',
    name: bi('Chemistry', 'کیمیا'),
    tile: 'tile-blue',
    desc: bi('Matric Class 9–10 Reactions & Bonds', 'جماعت نہم و دہم کیمیائی تعاملات'),
    level: 'Secondary',
    levelLabel: bi('Secondary', 'سیکنڈری'),
    chapters: 13,
    lectures: 44,
    quizzes: 13,
    teacher: 'Dr. Farah Naz',
    modules: [
      { title: bi('Atomic Structure & Periodic Table', 'جوہری ساخت اور دوری جدول'), duration: '34 min', type: 'video', done: true },
      { title: bi('Chemical Bonding', 'کیمیائی بندھن'), duration: '30 min', type: 'notes', done: false },
    ],
  },
];

export const INITIAL_STUDENTS = [
  { id: 'STU-1001', name: 'Ali Raza', className: 'Class 4-A', section: 'Primary', parent: 'Rashid Raza', phone: '+92 300 4123401', attendancePct: 96, feeStatus: 'Paid', avgMarks: 91 },
  { id: 'STU-1002', name: 'Zainab Fatima', className: 'Play Group', section: 'Primary', parent: 'Imran Malik', phone: '+92 301 5521102', attendancePct: 94, feeStatus: 'Paid', avgMarks: 95 },
  { id: 'STU-1003', name: 'Hamza Ahmed', className: 'Class 2-B', section: 'Primary', parent: 'Waseem Ahmed', phone: '+92 321 4450013', attendancePct: 88, feeStatus: 'Pending', avgMarks: 84 },
  { id: 'STU-1004', name: 'Sara Khan', className: 'Class 7-A', section: 'Middle', parent: 'Ayesha Khan', phone: '+92 333 9871204', attendancePct: 92, feeStatus: 'Paid', avgMarks: 89 },
  { id: 'STU-1005', name: 'Bilal Hassan', className: 'Class 6-A', section: 'Middle', parent: 'Tariq Hassan', phone: '+92 300 7788905', attendancePct: 81, feeStatus: 'Overdue', avgMarks: 76 },
  { id: 'STU-1006', name: 'Hira Siddiqui', className: 'Class 8-B', section: 'Middle', parent: 'Asim Siddiqui', phone: '+92 345 1122306', attendancePct: 95, feeStatus: 'Paid', avgMarks: 93 },
  { id: 'STU-1007', name: 'Ahmed Raza', className: 'Class 10-A', section: 'Secondary', parent: 'Rashid Raza', phone: '+92 300 4123401', attendancePct: 95, feeStatus: 'Paid', avgMarks: 92 },
  { id: 'STU-1008', name: 'Maryam Nawaz', className: 'Class 9-A', section: 'Secondary', parent: 'Salman Nawaz', phone: '+92 302 6677808', attendancePct: 90, feeStatus: 'Pending', avgMarks: 87 },
  { id: 'STU-1009', name: 'Usman Qureshi', className: 'Class 10-B', section: 'Secondary', parent: 'Nadeem Qureshi', phone: '+92 312 3344509', attendancePct: 86, feeStatus: 'Overdue', avgMarks: 79 },
  { id: 'STU-1010', name: 'Amina Noor', className: 'Class 5-A', section: 'Middle', parent: 'Faisal Noor', phone: '+92 300 5544310', attendancePct: 97, feeStatus: 'Paid', avgMarks: 94 },
];

export const INITIAL_TEACHERS = [
  { id: 'TCH-201', name: 'Ms. Hina Tariq', subject: 'Mathematics', classes: 'Class 4-A, 6-A', email: 'hina.tariq@brightpath.edu.pk', status: 'Active' },
  { id: 'TCH-202', name: 'Mr. Bilal Mahmood', subject: 'Science', classes: 'Class 3-A, 7-A', email: 'bilal.m@brightpath.edu.pk', status: 'Active' },
  { id: 'TCH-203', name: 'Ms. Sana Farooq', subject: 'English', classes: 'Play Group – Class 5', email: 'sana.f@brightpath.edu.pk', status: 'Active' },
  { id: 'TCH-204', name: 'Prof. Tariq Jamil', subject: 'Physics', classes: 'Class 9-A, 10-A', email: 'tariq.j@brightpath.edu.pk', status: 'Active' },
  { id: 'TCH-205', name: 'Dr. Farah Naz', subject: 'Chemistry', classes: 'Class 9-A, 10-B', email: 'farah.n@brightpath.edu.pk', status: 'Active' },
  { id: 'TCH-206', name: 'Mrs. Nadia Siddiqui', subject: 'Urdu & Islamiyat', classes: 'Class 4-A, 8-B', email: 'nadia.s@brightpath.edu.pk', status: 'On Leave' },
];

export const INITIAL_PARENTS = [
  { id: 'PAR-301', name: 'Rashid Raza', phone: '+92 300 4123401', email: 'rashid.raza@example.com', children: ['Ali Raza (Class 4-A)', 'Ahmed Raza (Class 10-A)'], feeStatus: 'Paid' },
  { id: 'PAR-302', name: 'Ayesha Khan', phone: '+92 333 9871204', email: 'ayesha.khan@example.com', children: ['Sara Khan (Class 7-A)'], feeStatus: 'Paid' },
  { id: 'PAR-303', name: 'Waseem Ahmed', phone: '+92 321 4450013', email: 'waseem.a@example.com', children: ['Hamza Ahmed (Class 2-B)'], feeStatus: 'Pending' },
  { id: 'PAR-304', name: 'Tariq Hassan', phone: '+92 300 7788905', email: 'tariq.h@example.com', children: ['Bilal Hassan (Class 6-A)'], feeStatus: 'Overdue' },
];

export const INITIAL_FEES = [
  { id: 'INV-2026-01', studentId: 'STU-1001', studentName: 'Ali Raza', className: 'Class 4-A', month: 'December 2026', amount: 8500, paidAmount: 8500, status: 'Paid', date: '02 Dec 2026', method: 'Bank Transfer' },
  { id: 'INV-2026-02', studentId: 'STU-1004', studentName: 'Sara Khan', className: 'Class 7-A', month: 'December 2026', amount: 9500, paidAmount: 9500, status: 'Paid', date: '01 Dec 2026', method: 'JazzCash' },
  { id: 'INV-2026-03', studentId: 'STU-1007', studentName: 'Ahmed Raza', className: 'Class 10-A', month: 'December 2026', amount: 11500, paidAmount: 11500, status: 'Paid', date: '03 Dec 2026', method: 'Online Card' },
  { id: 'INV-2026-04', studentId: 'STU-1003', studentName: 'Hamza Ahmed', className: 'Class 2-B', month: 'December 2026', amount: 8500, paidAmount: 0, status: 'Pending', date: 'Due 10 Dec 2026', method: '—' },
  { id: 'INV-2026-05', studentId: 'STU-1008', studentName: 'Maryam Nawaz', className: 'Class 9-A', month: 'December 2026', amount: 11500, paidAmount: 0, status: 'Pending', date: 'Due 10 Dec 2026', method: '—' },
  { id: 'INV-2026-06', studentId: 'STU-1005', studentName: 'Bilal Hassan', className: 'Class 6-A', month: 'November 2026', amount: 9500, paidAmount: 0, status: 'Overdue', date: 'Due 15 Nov 2026', method: '—' },
  { id: 'INV-2026-07', studentId: 'STU-1009', studentName: 'Usman Qureshi', className: 'Class 10-B', month: 'November 2026', amount: 11500, paidAmount: 0, status: 'Overdue', date: 'Due 15 Nov 2026', method: '—' },
];

export const INITIAL_NOTICES = [
  {
    id: 'NOT-1',
    category: 'Exams',
    categoryLabel: bi('Exams', 'امتحانات'),
    title: bi('Annual Examination 2026 Date Sheet Released', 'سالانہ امتحانات 2026 کی ڈیٹ شیٹ جاری کر دی گئی'),
    body: bi('Final term exams for Play Group to Class 10 begin on December 18, 2026. Download the schedule from your student portal.', 'پلے گروپ تا جماعت دہم سالانہ امتحانات 18 دسمبر 2026 سے شروع ہوں گے۔ مکمل شیڈول پورٹل سے ڈاؤن لوڈ کریں۔'),
    date: '04 Dec 2026',
    tag: bi('New', 'نیا'),
    audience: 'All',
  },
  {
    id: 'NOT-2',
    category: 'Events',
    categoryLabel: bi('Events', 'تقریبات'),
    title: bi('Parent–Teacher Meeting (PTM) — Dec 12, 2026', 'والدین اور اساتذہ کی ملاقات — 12 دسمبر 2026'),
    body: bi('Parents are invited between 9:00 AM and 1:30 PM to review mid-term progress and attendance reports.', 'والدین صبح 9:00 سے دوپہر 1:30 بجے تک تعلیمی کارکردگی اور حاضری کی رپورٹ کا جائزہ لینے کے لیے تشریف لائیں۔'),
    date: '02 Dec 2026',
    tag: bi('Important', 'اہم'),
    audience: 'Parents',
  },
  {
    id: 'NOT-3',
    category: 'Fees',
    categoryLabel: bi('Fees', 'فیس'),
    title: bi('December Fee Challan Submission Deadline: Dec 10', 'دسمبر کی فیس جمع کرانے کی آخری تاریخ: 10 دسمبر'),
    body: bi('Please clear monthly tuition challans by December 10 via bank transfer or school accounts desk to avoid late surcharge.', 'ماہانہ فیس 10 دسمبر تک بینک یا اکاؤنٹس آفس میں جمع کرائیں۔'),
    date: '28 Nov 2026',
    tag: '',
    audience: 'Parents',
  },
  {
    id: 'NOT-4',
    category: 'Holidays',
    categoryLabel: bi('Holidays', 'تعطیلات'),
    title: bi('Winter Vacation Notice (Dec 24 – Jan 4)', 'موسمِ سرما کی تعطیلات (24 دسمبر تا 4 جنوری)'),
    body: bi('School will observe winter holidays from Dec 24. Recorded lectures and holiday packets remain available in the LMS.', 'موسمِ سرما کی تعطیلات 24 دسمبر سے شروع ہوں گی۔ ریکارڈڈ لیکچرز ایل ایم ایس پر دستیاب رہیں گے۔'),
    date: '25 Nov 2026',
    tag: '',
    audience: 'All',
  },
  {
    id: 'NOT-5',
    category: 'Events',
    categoryLabel: bi('Events', 'تقریبات'),
    title: bi('Annual Science & Robotics Exhibition Winners', 'سالانہ سائنس اور روبوٹکس نمائش کے نتائج'),
    body: bi('Congratulations to Class 8-B and Class 10-A teams for winning Gold Medals in the Lahore Inter-School STEM Fair!', 'لاہور انٹر اسکول سٹیم فیئر میں گولڈ میڈل جیتنے پر جماعت 8 اور 10 کی ٹیموں کو مبارکباد!'),
    date: '20 Nov 2026',
    tag: '',
    audience: 'Students',
  },
];

export const INITIAL_HOMEWORK = [
  { id: 'HW-1', section: 'Primary', className: 'Class 4-A', subject: 'Mathematics', title: bi('Multiplication Tables & Word Problems (Ex 3.2)', 'ضرب کے پہاڑے اور عبارتی سوالات (مشق 3.2)'), due: '06 Dec 2026', status: 'Pending' },
  { id: 'HW-2', section: 'Primary', className: 'Class 4-A', subject: 'English', title: bi('Read Story "The Kind Fox" & Write 5 Sentences', 'کہانی پڑھیں اور 5 جملے لکھیں'), due: '05 Dec 2026', status: 'Submitted' },
  { id: 'HW-3', section: 'Middle', className: 'Class 7-A', subject: 'Mathematics', title: bi('Algebraic Expressions Worksheet — Chapter 5', 'الجبری جملے ورک شیٹ — باب 5'), due: '06 Dec 2026', status: 'Pending' },
  { id: 'HW-4', section: 'Middle', className: 'Class 7-A', subject: 'Science', title: bi('Labelled Diagram of Plant Cell & Photosynthesis Notes', 'پودوں کے خلیے کی تصویر اور ضیائی تالیف کے نوٹس'), due: '08 Dec 2026', status: 'Pending' },
  { id: 'HW-5', section: 'Middle', className: 'Class 7-A', subject: 'Computer', title: bi('Build a Simple School Profile Webpage in HTML', 'ایچ ٹی ایم ایل میں اسکول پروفائل ویب پیج بنائیں'), due: '04 Dec 2026', status: 'Submitted' },
  { id: 'HW-6', section: 'Secondary', className: 'Class 10-A', subject: 'Physics', title: bi('Numerical Problems: Refraction & Lenses (Ch 12)', 'عددی سوالات: انعطافِ نور اور عدسے (باب 12)'), due: '06 Dec 2026', status: 'Pending' },
  { id: 'HW-7', section: 'Secondary', className: 'Class 10-A', subject: 'Chemistry', title: bi('Organic Chemistry Functional Groups Lab Report', 'نامیاتی کیمیا لیب رپورٹ'), due: '07 Dec 2026', status: 'Submitted' },
];

export const INITIAL_RESULTS = [
  { id: 'RES-1', studentName: 'Ali Raza', className: 'Class 4-A', section: 'Primary', term: 'Annual', subject: 'Mathematics', marks: 94, total: 100, grade: 'A+' },
  { id: 'RES-2', studentName: 'Ali Raza', className: 'Class 4-A', section: 'Primary', term: 'Annual', subject: 'Science', marks: 91, total: 100, grade: 'A+' },
  { id: 'RES-3', studentName: 'Ali Raza', className: 'Class 4-A', section: 'Primary', term: 'Annual', subject: 'English', marks: 92, total: 100, grade: 'A+' },
  { id: 'RES-4', studentName: 'Ali Raza', className: 'Class 4-A', section: 'Primary', term: 'Annual', subject: 'Urdu', marks: 88, total: 100, grade: 'A' },
  { id: 'RES-5', studentName: 'Sara Khan', className: 'Class 7-A', section: 'Middle', term: 'Annual', subject: 'Mathematics', marks: 95, total: 100, grade: 'A+' },
  { id: 'RES-6', studentName: 'Sara Khan', className: 'Class 7-A', section: 'Middle', term: 'Annual', subject: 'Science', marks: 93, total: 100, grade: 'A+' },
  { id: 'RES-7', studentName: 'Sara Khan', className: 'Class 7-A', section: 'Middle', term: 'Annual', subject: 'English', marks: 90, total: 100, grade: 'A+' },
  { id: 'RES-8', studentName: 'Sara Khan', className: 'Class 7-A', section: 'Middle', term: 'Annual', subject: 'Urdu', marks: 92, total: 100, grade: 'A+' },
  { id: 'RES-9', studentName: 'Ahmed Raza', className: 'Class 10-A', section: 'Secondary', term: 'Mid-Term', subject: 'Physics', marks: 94, total: 100, grade: 'A+' },
  { id: 'RES-10', studentName: 'Ahmed Raza', className: 'Class 10-A', section: 'Secondary', term: 'Mid-Term', subject: 'Chemistry', marks: 89, total: 100, grade: 'A' },
  { id: 'RES-11', studentName: 'Ahmed Raza', className: 'Class 10-A', section: 'Secondary', term: 'Mid-Term', subject: 'Mathematics', marks: 96, total: 100, grade: 'A+' },
  { id: 'RES-12', studentName: 'Ahmed Raza', className: 'Class 10-A', section: 'Secondary', term: 'Mid-Term', subject: 'Computer Science', marks: 93, total: 100, grade: 'A+' },
];

export const EXAM_SCHEDULE_SECONDARY = [
  { date: '18 Dec 2026', day: bi('Friday', 'جمعہ'), subject: bi('Physics (Theory)', 'طبیعیات (تحریری)'), time: '09:00 AM – 12:00 PM', room: 'Hall A' },
  { date: '20 Dec 2026', day: bi('Sunday', 'اتوار'), subject: bi('Mathematics', 'ریاضی'), time: '09:00 AM – 12:00 PM', room: 'Hall A' },
  { date: '22 Dec 2026', day: bi('Tuesday', 'منگل'), subject: bi('Chemistry', 'کیمیا'), time: '09:00 AM – 12:00 PM', room: 'Hall B' },
  { date: '24 Dec 2026', day: bi('Thursday', 'جمعرات'), subject: bi('English & Urdu', 'انگریزی اور اردو'), time: '09:00 AM – 12:00 PM', room: 'Hall A' },
];

export const RECORDED_LECTURES = [
  { id: 'LEC-1', level: 'Primary', subject: 'Mathematics', title: bi('Fun with Fractions & Pizza Slices', 'کسور اور پیزا کے حصے'), duration: '14:20', teacher: 'Ms. Hina Tariq' },
  { id: 'LEC-2', level: 'Primary', subject: 'Science', title: bi('How Seeds Grow Into Trees', 'بیج سے پودا کیسے بنتا ہے'), duration: '11:45', teacher: 'Mr. Bilal Mahmood' },
  { id: 'LEC-3', level: 'Middle', subject: 'Mathematics', title: bi('Solving Linear Equations Step-by-Step', 'یک درجی مساوات حل کرنا'), duration: '24:10', teacher: 'Ms. Hina Tariq' },
  { id: 'LEC-4', level: 'Middle', subject: 'Computer', title: bi('Building Your First Semantic Webpage', 'پہلا ویب پیج بنانا'), duration: '28:30', teacher: 'Mr. Usman Tariq' },
  { id: 'LEC-5', level: 'Secondary', subject: 'Physics', title: bi('Wave Optics & Snell’s Law Derivation', 'سنیل کا قانون اور بصریات'), duration: '36:15', teacher: 'Prof. Tariq Jamil' },
  { id: 'LEC-6', level: 'Secondary', subject: 'Chemistry', title: bi('Hydrocarbons & Covalent Bonding', 'ہائیڈرو کاربن اور کوویلنٹ بانڈ'), duration: '33:40', teacher: 'Dr. Farah Naz' },
];

export const QUIZ_BANK = {
  Primary: {
    title: bi('Primary Math & Logic Quest (PG – Class 4)', 'پرائمری ریاضی کوئز (پلے گروپ تا 4)'),
    questions: [
      { q: bi('What is 5 + 3?', '5 + 3 کتنے ہوتے ہیں؟'), options: ['6', '7', '8', '9'], answer: 2 },
      { q: bi('What is 12 − 4?', '12 − 4 کتنے ہوتے ہیں؟'), options: ['6', '7', '8', '9'], answer: 2 },
      { q: bi('What is 3 × 4?', '3 × 4 کتنے ہوتے ہیں؟'), options: ['10', '11', '12', '14'], answer: 2 },
      { q: bi('What is 20 ÷ 5?', '20 ÷ 5 کتنے ہوتے ہیں؟'), options: ['3', '4', '5', '6'], answer: 1 },
      { q: bi('What is 1/2 + 1/4?', '1/2 + 1/4 کتنا ہوتا ہے؟'), options: ['1/4', '3/4', '1/2', '1'], answer: 1 },
    ],
  },
  Middle: {
    title: bi('Middle Section STEM Assessment (Class 5 – 8)', 'مڈل سیکشن سٹیم کوئز (جماعت 5 تا 8)'),
    questions: [
      { q: bi('Solve for x: 3x + 5 = 20', 'x کی قیمت معلوم کریں: 3x + 5 = 20'), options: ['3', '4', '5', '6'], answer: 2 },
      { q: bi('Which gas do plants absorb during photosynthesis?', 'پودے ضیائی تالیف میں کون سی گیس جذب کرتے ہیں؟'), options: ['Oxygen', 'Carbon Dioxide', 'Nitrogen', 'Hydrogen'], answer: 1 },
      { q: bi('What does HTML stand for?', 'HTML سے کیا مراد ہے؟'), options: ['HyperText Markup Language', 'High Tech Machine Learning', 'Home Tool Markup List', 'Hyperlink Text Mode'], answer: 0 },
      { q: bi('What is the perimeter of a square with side 7 cm?', '7 سینٹی میٹر ضلع والے مربع کا احاطہ کیا ہے؟'), options: ['14 cm', '21 cm', '28 cm', '49 cm'], answer: 2 },
      { q: bi('Which organelle is the powerhouse of the cell?', 'خلیے کا پاور ہاؤس کسے کہا جاتا ہے؟'), options: ['Nucleus', 'Ribosome', 'Mitochondria', 'Vacuole'], answer: 2 },
    ],
  },
  Secondary: {
    title: bi('Secondary Matric Board Prep Quiz (Class 9 – 10)', 'سیکنڈری میٹرک تیاری کوئز (جماعت 9 تا 10)'),
    questions: [
      { q: bi('What is the SI unit of Force?', 'قوت (Force) کی ایس آئی اکائی کیا ہے؟'), options: ['Joule', 'Watt', 'Newton', 'Pascal'], answer: 2 },
      { q: bi('What is the pH value of pure neutral water at 25°C?', '25°C پر خالص پانی کی pH کیا ہوتی ہے؟'), options: ['0', '5', '7', '14'], answer: 2 },
      { q: bi('If sin(θ) = 1/2 in a right triangle, θ equals:', 'اگر sin(θ) = 1/2 ہو تو θ برابر ہے:'), options: ['15°', '30°', '45°', '60°'], answer: 1 },
      { q: bi('Which bond involves sharing of electron pairs between atoms?', 'الیکٹران جوڑوں کے اشتراک سے کون سا بانڈ بنتا ہے؟'), options: ['Ionic', 'Covalent', 'Metallic', 'Hydrogen'], answer: 1 },
      { q: bi('Newton’s Second Law is expressed as:', 'نیوٹن کا دوسرا قانون کیا ہے؟'), options: ['F = m / a', 'F = m × a', 'E = mc²', 'P = V × I'], answer: 1 },
    ],
  },
};

export const ROLE_PERMISSIONS = [
  { role: 'Admin / Owner', students: 'Full CRUD', fees: 'Full Access', attendance: 'View & Override', exams: 'Publish & Edit', settings: 'Full System' },
  { role: 'Principal', students: 'Monitor & Review', fees: 'Reports Only', attendance: 'Monitor All', exams: 'Approve & Publish', settings: 'Notices & Policy' },
  { role: 'Accountant', students: 'Fee View Only', fees: 'Collect & Receipts', attendance: 'No Access', exams: 'No Access', settings: 'Fee Structure' },
  { role: 'Teacher', students: 'Assigned Classes', fees: 'No Access', attendance: 'Mark & Update', exams: 'Enter Marks', settings: 'Profile Only' },
  { role: 'Student', students: 'Self Profile', fees: 'View Challan', attendance: 'View Self', exams: 'Take Quizzes / View Results', settings: 'Profile & Lang' },
  { role: 'Parent', students: 'Linked Children', fees: 'Pay & Receipts', attendance: 'View Children', exams: 'View Children Results', settings: 'Profile & Alerts' },
];

export const ROLE_HOME_ROUTES = {
  admin: '/admin',
  principal: '/principal',
  accountant: '/accountant',
  teacher: '/teacher',
  'student-primary': '/student/primary',
  'student-middle': '/student/middle',
  'student-secondary': '/student/secondary',
  parent: '/parent',
};

export function homeRouteFor(profile) {
  if (!profile) return '/portals';
  if (profile.role === 'student') return `/student/${profile.section || 'primary'}`;
  return ROLE_HOME_ROUTES[profile.role] || '/portals';
}

export const TIMETABLE_DAYS = [bi('Mon', 'پیر'), bi('Tue', 'منگل'), bi('Wed', 'بدھ'), bi('Thu', 'جمعرات'), bi('Fri', 'جمعہ')];
export const TIMETABLE_SLOTS = ['08:00', '08:45', '09:30', '10:45', '11:30', '12:15'];
// One row per period (same order as TIMETABLE_SLOTS), one entry per weekday.
export const TIMETABLE = {
  Primary: [
    ['English', 'Mathematics', 'English', 'Mathematics', 'Urdu'],
    ['Mathematics', 'Urdu', 'Mathematics', 'English', 'Islamiat'],
    ['Urdu', 'Science', 'Islamiat', 'Urdu', 'English'],
    ['Science', 'English', 'Art', 'Science', 'Mathematics'],
    ['Islamiat', 'Art', 'Science', 'Computer', 'Sports'],
    ['Sports', 'Nazra', 'Urdu', 'Nazra', 'Art'],
  ],
  Middle: [
    ['Mathematics', 'Science', 'English', 'Mathematics', 'Urdu'],
    ['English', 'Mathematics', 'Science', 'Urdu', 'Mathematics'],
    ['Science', 'Urdu', 'Mathematics', 'English', 'Social Studies'],
    ['Urdu', 'Social Studies', 'Computer', 'Science', 'English'],
    ['Social Studies', 'Computer', 'Islamiat', 'Social Studies', 'Islamiat'],
    ['Islamiat', 'Sports', 'Urdu', 'Sports', 'Library'],
  ],
  Secondary: [
    ['Physics', 'Mathematics', 'Chemistry', 'Physics', 'Mathematics'],
    ['Mathematics', 'Chemistry', 'Physics', 'Mathematics', 'English'],
    ['Chemistry', 'English', 'Mathematics', 'Computer Science', 'Physics'],
    ['English', 'Urdu', 'Computer Science', 'Chemistry', 'Urdu'],
    ['Urdu', 'Pakistan Studies', 'Islamiat', 'English', 'Chemistry Lab'],
    ['Computer Science', 'Physics Lab', 'Urdu', 'Pakistan Studies', 'Islamiat'],
  ],
  Teacher: [
    ['Class 4-A', 'Class 7-A', 'Class 4-A', 'Class 7-A', 'Class 10-A'],
    ['Class 7-A', '', 'Class 10-A', 'Class 4-A', 'Class 7-A'],
    ['', 'Class 10-A', 'Class 7-A', '', 'Class 4-A'],
    ['Class 10-A', 'Class 4-A', '', 'Class 10-A', ''],
    ['Class 4-A', '', 'Class 10-A', 'Class 7-A', 'Class 10-A'],
    ['', 'Class 7-A', '', '', ''],
  ],
};
