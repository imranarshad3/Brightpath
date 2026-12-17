'use client';
import Link from 'next/link';
import { useApp } from './AppProvider';
import { SCHOOL_CONTACT } from '../lib/siteConfig';

const COPY = {
  privacy: {
    en: {
      eyebrow: 'Legal',
      title: 'Privacy Policy',
      intro:
        'BrightPath School & LMS operates this website and school portal. This page explains, in plain language, what information the portal stores and how it is used.',
      sections: [
        {
          h: 'Information we store',
          p: [
            'Account details you provide when signing in and completing your profile, such as your name, email address, phone number and role.',
            'School records created by staff or generated through portal use, including class and section enrolment, attendance, homework submissions, quiz attempts, results, fee records and messages sent to teachers.',
            'Admission enquiry details submitted through the online application form.',
          ],
        },
        {
          h: 'How information is used',
          p: [
            'To run the school portal for students, parents, teachers and school staff: showing the right classes, attendance, homework, results, fees and notices to the right signed-in account.',
            'To respond to admission applications and contact requests.',
            'To keep school records accurate and help staff support students.',
          ],
        },
        {
          h: 'Access and sharing',
          p: [
            'Portal pages are restricted by role. Students see their own records, parents see their linked children, and staff see the classes and records relevant to their responsibilities.',
            'Authentication is handled by Clerk and school data is stored in Supabase. We do not sell personal information.',
          ],
        },
        {
          h: 'Your choices',
          p: [
            'You can update your profile name and phone number from the Profile page. For corrections to school records, fee details or account access, contact the school office.',
          ],
        },
      ],
    },
    ur: {
      eyebrow: 'قانونی معلومات',
      title: 'پرائیویسی پالیسی',
      intro:
        'برائٹ پاتھ اسکول اینڈ ایل ایم ایس یہ ویب سائٹ اور اسکول پورٹل چلاتا ہے۔ یہ صفحہ آسان الفاظ میں بتاتا ہے کہ پورٹل کون سی معلومات محفوظ کرتا ہے اور انہیں کیسے استعمال کرتا ہے۔',
      sections: [
        {
          h: 'ہم کون سی معلومات محفوظ کرتے ہیں',
          p: [
            'اکاؤنٹ کی تفصیلات جو آپ سائن اِن اور پروفائل مکمل کرتے وقت فراہم کرتے ہیں، جیسے نام، ای میل، فون نمبر اور کردار۔',
            'اسکولی ریکارڈ جو عملہ بناتا ہے یا پورٹل کے استعمال سے بنتے ہیں، جن میں جماعت اور سیکشن، حاضری، ہوم ورک، کوئز کوششیں، نتائج، فیس ریکارڈ اور اساتذہ کو بھیجے گئے پیغامات شامل ہیں۔',
            'آن لائن داخلہ فارم کے ذریعے جمع کرائی گئی داخلہ درخواست کی تفصیلات۔',
          ],
        },
        {
          h: 'معلومات کا استعمال',
          p: [
            'طلبہ، والدین، اساتذہ اور اسکول کے عملے کے لیے اسکول پورٹل چلانے کے لیے: درست سائن اِن اکاؤنٹ کو درست جماعت، حاضری، ہوم ورک، نتائج، فیس اور اطلاعات دکھانا۔',
            'داخلہ درخواستوں اور رابطہ پیغامات کا جواب دینے کے لیے۔',
            'اسکولی ریکارڈ درست رکھنے اور عملے کو طلبہ کی معاونت میں مدد دینے کے لیے۔',
          ],
        },
        {
          h: 'رسائی اور اشتراک',
          p: [
            'پورٹل کے صفحات کردار کے مطابق محدود ہیں۔ طالب علم اپنا ریکارڈ دیکھتا ہے، والدین اپنے منسلک بچوں کا، اور عملہ اپنی ذمہ داری سے متعلق جماعتوں اور ریکارڈ کا۔',
            'سائن اِن کی سہولت Clerk فراہم کرتا ہے اور اسکولی ڈیٹا Supabase میں محفوظ ہوتا ہے۔ ہم ذاتی معلومات فروخت نہیں کرتے۔',
          ],
        },
        {
          h: 'آپ کے اختیارات',
          p: [
            'آپ پروفائل صفحے سے اپنا نام اور فون نمبر تبدیل کر سکتے ہیں۔ اسکولی ریکارڈ، فیس یا اکاؤنٹ رسائی میں اصلاح کے لیے اسکول آفس سے رابطہ کریں۔',
          ],
        },
      ],
    },
  },
  terms: {
    en: {
      eyebrow: 'Legal',
      title: 'Terms & Conditions',
      intro:
        'These terms describe how this website and the BrightPath School & LMS portal may be used. By using the portal you agree to use it responsibly and only for school-related purposes.',
      sections: [
        {
          h: 'Accounts and access',
          p: [
            'Portal access is for enrolled students, their linked parents or guardians, and authorised school staff.',
            'Keep your sign-in details private. Do not share your account or attempt to open another person’s records.',
            'School staff may update or correct academic, attendance and fee records. If you believe a record is wrong, contact the school office rather than editing anything yourself.',
          ],
        },
        {
          h: 'Acceptable use',
          p: [
            'Do not misuse the portal, upload harmful content, send abusive messages, or attempt to disrupt the service.',
            'Learning materials, quizzes and lectures are provided for study and may not be redistributed for commercial use.',
          ],
        },
        {
          h: 'Accuracy and availability',
          p: [
            'The portal is provided as a school tool. We work to keep records accurate and the service available, but we cannot promise uninterrupted access or that every page will always be free of errors.',
            'Fee payments and published results remain subject to confirmation by the school office.',
          ],
        },
        {
          h: 'Changes',
          p: [
            'We may update these terms or portal features when needed. Continued use of the portal after a change means you accept the updated terms.',
          ],
        },
      ],
    },
    ur: {
      eyebrow: 'قانونی معلومات',
      title: 'شرائط و ضوابط',
      intro:
        'یہ شرائط بتاتی ہیں کہ یہ ویب سائٹ اور برائٹ پاتھ اسکول اینڈ ایل ایم ایس پورٹل کیسے استعمال کیا جا سکتا ہے۔ پورٹل استعمال کرنے سے آپ اسے ذمہ داری سے اور صرف اسکول سے متعلق مقاصد کے لیے استعمال کرنے پر رضامند ہوتے ہیں۔',
      sections: [
        {
          h: 'اکاؤنٹ اور رسائی',
          p: [
            'پورٹل تک رسائی داخلہ یافتہ طلبہ، ان کے منسلک والدین یا سرپرست اور مجاز اسکول عملے کے لیے ہے۔',
            'اپنی سائن اِن تفصیلات خفیہ رکھیں۔ اپنا اکاؤنٹ کسی کے ساتھ شیئر نہ کریں اور کسی دوسرے کے ریکارڈ تک رسائی کی کوشش نہ کریں۔',
            'اسکول کا عملہ تعلیمی، حاضری اور فیس کے ریکارڈ اپ ڈیٹ یا درست کر سکتا ہے۔ اگر آپ کو کوئی ریکارڈ غلط لگے تو خود تبدیل کرنے کے بجائے اسکول آفس سے رابطہ کریں۔',
          ],
        },
        {
          h: 'قابلِ قبول استعمال',
          p: [
            'پورٹل کا غلط استعمال نہ کریں، نقصان دہ مواد اپ لوڈ نہ کریں، ناشائستہ پیغامات نہ بھیجیں اور سروس میں خلل ڈالنے کی کوشش نہ کریں۔',
            'تعلیمی مواد، کوئز اور لیکچرز پڑھائی کے لیے فراہم کیے جاتے ہیں اور انہیں تجارتی مقاصد کے لیے تقسیم نہیں کیا جا سکتا۔',
          ],
        },
        {
          h: 'درستگی اور دستیابی',
          p: [
            'یہ پورٹل اسکول کے ایک ذریعے کے طور پر فراہم کیا گیا ہے۔ ہم ریکارڈ درست اور سروس دستیاب رکھنے کی کوشش کرتے ہیں، تاہم مسلسل رسائی یا ہر صفحے کی مکمل بے عیبی کی ضمانت نہیں دی جا سکتی۔',
            'فیس ادائیگیاں اور سرکاری نتائج اسکول آفس کی تصدیق کے تابع رہتے ہیں۔',
          ],
        },
        {
          h: 'تبدیلیاں',
          p: [
            'ضرورت پڑنے پر ہم یہ شرائط یا پورٹل کی سہولیات تبدیل کر سکتے ہیں۔ تبدیلی کے بعد پورٹل کا استعمال جاری رکھنے کا مطلب ہے کہ آپ نئی شرائط قبول کرتے ہیں۔',
          ],
        },
      ],
    },
  },
};

export default function LegalDocument({ kind }) {
  const { lang } = useApp();
  const copy = COPY[kind][lang === 'ur' ? 'ur' : 'en'];
  const ur = lang === 'ur';
  const contactEmail = SCHOOL_CONTACT.email;

  return (
    <div className="container page legal-page">
      <div className="page-head">
        <span className="eyebrow">{copy.eyebrow}</span>
        <h1>{copy.title}</h1>
        <p>{copy.intro}</p>
      </div>
      <div className="card legal-card">
        {copy.sections.map((section) => (
          <section key={section.h}>
            <h2>{section.h}</h2>
            {section.p.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </section>
        ))}
        <section>
          <h2>{ur ? 'رابطہ' : 'Contact'}</h2>
          <p>
            {ur ? 'اس پالیسی یا پورٹل کے بارے میں سوالات کے لیے ' : 'For questions about this policy or the portal, '}
            {contactEmail ? (
              <>
                {ur ? 'ای میل کریں: ' : 'email '}
                <a href={`mailto:${contactEmail}`} dir="ltr">{contactEmail}</a>
                {ur ? ' یا ' : ' or '}
              </>
            ) : (
              ur ? 'ہمارے ' : 'use our '
            )}
            <Link href="/contact" className="inline-link">{ur ? 'رابطہ صفحہ' : 'contact page'}</Link>.
          </p>
        </section>
      </div>
    </div>
  );
}
