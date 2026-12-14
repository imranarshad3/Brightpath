-- ============================================================================
-- BrightPath School & LMS — seed data (demo)
-- Run after schema.sql. Re-runnable: reference rows upsert, demo rows replace.
-- ============================================================================

insert into public.classes (name, section) values
  ('Play Group',  'primary'),
  ('Class 1-A',   'primary'),
  ('Class 4-A',   'primary'),
  ('Class 5-B',   'middle'),
  ('Class 7-A',   'middle'),
  ('Class 8-B',   'middle'),
  ('Class 9-A',   'secondary'),
  ('Class 10-A',  'secondary')
on conflict (name, section) do nothing;

insert into public.courses (slug, title, title_ur, summary, section, level, price, lessons_count, tone, icon) values
  ('mathematics',      'Mathematics',      'ریاضی',            'Build Your Problem-Solving Skills',        'primary',   'Primary',   5500, 12, 'purple', 'calculator'),
  ('science',          'Science',          'سائنس',            'Explore Nature & Experiments',             'primary',   'Primary',   5500, 10, 'blue',   'flask'),
  ('english',          'English',          'انگریزی',          'Read, Speak & Write Fluently',             'primary',   'Primary',   5000, 11, 'pink',   'book'),
  ('urdu',             'Urdu',             'اردو',             'Master Our National Language',             'primary',   'Primary',   4500,  9, 'green',  'pen'),
  ('computer',         'Computer',         'کمپیوٹر',          'Coding, Logic & Digital Literacy',         'middle',    'Middle',    6500, 12, 'amber',  'laptop'),
  ('social-studies',   'Social Studies',   'سماجی علوم',       'History, Civics & Geography',              'middle',    'Middle',    5000, 10, 'rose',   'globe'),
  ('islamiyat',        'Islamiyat',        'اسلامیات',         'Faith, Ethics & Character',                'middle',    'Middle',    4500, 10, 'teal',   'book'),
  ('general-knowledge','General Knowledge','عمومی معلومات',   'Critical Thinking & World Awareness',      'middle',    'Middle',    4000,  8, 'indigo', 'bulb'),
  ('physics',          'Physics',          'طبیعیات',          'Matric Class 9–10 Concepts & Labs',        'secondary', 'Secondary', 8000, 14, 'blue',   'atom'),
  ('chemistry',        'Chemistry',        'کیمیا',            'Matric Class 9–10 Reactions & Bonds',      'secondary', 'Secondary', 8000, 13, 'green',  'flask'),
  ('biology',          'Biology',          'حیاتیات',          'Cells, Genetics & Human Systems',          'secondary', 'Secondary', 7500, 12, 'rose',   'leaf'),
  ('matric-math',      'Mathematics (9–10)','ریاضی (نہم–دہم)', 'Algebra, Geometry & Trigonometry',         'secondary', 'Secondary', 8500, 15, 'purple', 'calculator')
on conflict (slug) do update set
  title        = excluded.title,
  title_ur     = excluded.title_ur,
  summary      = excluded.summary,
  section      = excluded.section,
  level        = excluded.level,
  price        = excluded.price,
  lessons_count= excluded.lessons_count,
  tone         = excluded.tone,
  icon         = excluded.icon;

delete from public.lessons;

insert into public.lessons (course_id, title, title_ur, position, duration_min, body)
select c.id, v.title, v.title_ur, v.position, v.duration_min, v.body
from public.courses c
join (values
  ('mathematics', 'Numbers & Place Value',        'اعداد اور مقامی قیمت',   1, 18, 'Place value up to 10,000 with number blocks.'),
  ('mathematics', 'Addition & Subtraction',       'جمع اور تفریق',          2, 22, 'Two-digit carrying and borrowing drills.'),
  ('mathematics', 'Fractions & Decimals',         'کسور اور اعشاریہ',       3, 25, 'Halves, quarters and tenths with pizza slices.'),
  ('mathematics', 'Chapter 1 Practice Sheet',     'باب 1 مشقی ورقہ',        4, 15, 'Twenty mixed practice questions.'),
  ('science',     'Living Things & Plants',       'جاندار اور پودے',        1, 20, 'Parts of a plant and what they do.'),
  ('science',     'States of Matter',             'مادے کی حالتیں',         2, 24, 'Solid, liquid and gas with kitchen experiments.'),
  ('science',     'Solar System Tour',            'نظامِ شمسی کی سیر',      3, 15, 'Planets, orbits and the sun.'),
  ('english',     'Phonics & Sound Blends',       'صوتیات اور حروف',        1, 16, 'Blending consonants and vowels.'),
  ('english',     'Reading Comprehension',        'فہمِ متن',               2, 21, 'The Kind Fox story with questions.'),
  ('computer',    'What Is an Algorithm?',        'الگورتھم کیا ہے؟',       1, 19, 'Step-by-step thinking with everyday tasks.'),
  ('computer',    'HTML & Semantic Tags',         'ایچ ٹی ایم ایل',          2, 28, 'Build your first school profile page.'),
  ('physics',     'Wave Optics & Snell\u2019s Law','سنیل کا قانون',         1, 36, 'Refraction, Snell\u2019s law derivation and numericals.'),
  ('chemistry',   'Hydrocarbons & Covalent Bonding','ہائیڈرو کاربن',       1, 33, 'Alkanes, alkenes and bonding diagrams.')
) as v(slug, title, title_ur, position, duration_min, body) on v.slug = c.slug;

delete from public.homework where created_by = 'seed';

insert into public.homework (class_name, section, subject, title, title_ur, due_date, created_by) values
  ('Class 4-A',  'Primary',   'Mathematics', 'Multiplication Tables & Word Problems (Ex 3.2)', 'ضرب کے پہاڑے اور عبارتی سوالات (مشق 3.2)', '2026-12-06', 'seed'),
  ('Class 4-A',  'Primary',   'English',     'Read Story "The Kind Fox" & Write 5 Sentences',   'کہانی "مہربان لومڑی" پڑھیں اور 5 جملے لکھیں', '2026-12-05', 'seed'),
  ('Class 4-A',  'Primary',   'Science',     'Label the Parts of a Plant',                      'پودے کے حصوں کے نام لکھیں',                 '2026-12-07', 'seed'),
  ('Class 7-A',  'Middle',    'Mathematics', 'Algebraic Expressions Worksheet — Chapter 5',     'الجبرائی عبارات ورک شیٹ — باب 5',           '2026-12-06', 'seed'),
  ('Class 7-A',  'Middle',    'Science',     'Plant Cell Diagram & Photosynthesis Notes',       'پودے کے خلیے کا خاکہ اور فوٹو سنتھیسس',      '2026-12-08', 'seed'),
  ('Class 7-A',  'Middle',    'Computer',    'Build a Simple School Profile Webpage in HTML',   'ایچ ٹی ایم ایل میں اسکول پروفائل صفحہ بنائیں', '2026-12-04', 'seed'),
  ('Class 10-A', 'Secondary', 'Physics',     'Wave Optics Numericals 1–10',                     'بصریات کے عددی سوالات 1 تا 10',             '2026-12-07', 'seed'),
  ('Class 10-A', 'Secondary', 'Chemistry',   'Hydrocarbons Practice Sheet',                     'ہائیڈرو کاربن مشقی ورقہ',                   '2026-12-09', 'seed'),
  ('Class 10-A', 'Secondary', 'Mathematics', 'Quadratic Equations Exercise 4.3',                'دو درجی مساوات مشق 4.3',                    '2026-12-05', 'seed');

delete from public.notices;

insert into public.notices (title, title_ur, body, body_ur, category, pinned, published_at) values
  ('Annual Examination 2026 Date Sheet Released', 'سالانہ امتحانات 2026 کا شیڈول جاری',
   'The date sheet for Play Group to Class 10 is now available in your parent portal. Exams begin 5 January 2026.',
   'پلے گروپ تا جماعت دہم کا شیڈول پیرنٹ پورٹل پر دستیاب ہے۔ امتحانات 5 جنوری 2026 سے شروع ہوں گے۔',
   'Exams', true, '2026-12-04T09:00:00+05:00'),
  ('Parent–Teacher Meeting — Dec 12, 2026', 'والدین و اساتذہ ملاقات — 12 دسمبر 2026',
   'PTM runs from 9:00 am to 1:00 pm. Please book a slot through the parent portal.',
   'ملاقات صبح 9 بجے سے دوپہر 1 بجے تک ہوگی۔ پیرنٹ پورٹل سے وقت مقرر کریں۔',
   'Events', false, '2026-12-02T11:30:00+05:00'),
  ('December Fee Challan Submission Deadline: Dec 10', 'دسمبر فیس چالان جمع کرانے کی آخری تاریخ: 10 دسمبر',
   'Please submit the December fee challan at the school office or via bank transfer before 10 December.',
   'براہ کرم دسمبر کا فیس چالان 10 دسمبر سے پہلے اسکول آفس یا بینک ٹرانسفر کے ذریعے جمع کرائیں۔',
   'Fees', false, '2026-11-28T08:15:00+05:00'),
  ('Winter Break Schedule', 'سردیوں کی چھٹیوں کا شیڈول',
   'School will remain closed from 24 December 2026 to 2 January 2027. Classes resume on 3 January.',
   'اسکول 24 دسمبر 2026 سے 2 جنوری 2027 تک بند رہے گا۔ کلاسز 3 جنوری سے شروع ہوں گی۔',
   'Holidays', false, '2026-11-25T10:00:00+05:00');
