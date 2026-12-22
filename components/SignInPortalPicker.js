'use client';

import { useEffect, useState } from 'react';
import { useApp } from './AppProvider';

const portals = [
  ['student', 'Student', 'طالب علم', 'Open your lessons, homework, attendance and results.', 'اپنے اسباق، ہوم ورک، حاضری اور نتائج دیکھیں۔'],
  ['teacher', 'Teacher', 'استاد', 'Manage classes, assignments and attendance.', 'جماعتوں، اسائنمنٹس اور حاضری کا انتظام کریں۔'],
  ['parent', 'Parent', 'والدین', 'Follow your child’s schoolwork, results and fees.', 'اپنے بچے کے تعلیمی کام، نتائج اور فیس کی تفصیلات دیکھیں۔'],
  ['admin', 'Admin', 'منتظم', 'Manage student records, staff and admissions.', 'طلبہ کے ریکارڈ، عملے اور داخلوں کا انتظام کریں۔'],
  ['principal', 'Principal', 'پرنسپل', 'Review school operations and academic progress.', 'اسکول کے امور اور تعلیمی پیش رفت کا جائزہ لیں۔'],
  ['accountant', 'Accountant', 'اکاؤنٹنٹ', 'Manage invoices, payments and receipts.', 'انوائسز، ادائیگیوں اور رسیدوں کا انتظام کریں۔'],
];

export default function SignInPortalPicker() {
  const { lang } = useApp();
  const ur = lang === 'ur';
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const [portal, setPortal] = useState('student');
  const currentPortal = portals.find(([id]) => id === portal);

  return (
    <div className="auth-intro">
      <p className="auth-story-title">{ur ? 'برائٹ پاتھ میں خوش آمدید' : 'Welcome to BrightPath'}</p>
      <fieldset className="auth-portal-picker" disabled={!ready} aria-describedby="auth-portal-note">
        <legend>{ur ? 'اپنا پورٹل منتخب کریں' : 'Choose your portal'}</legend>
        <div className="auth-portal-options">
          {portals.map(([id, en, urLabel]) => (
            <label key={id} className="auth-portal-option">
              <input type="radio" name="portal" value={id} checked={portal === id} onChange={() => setPortal(id)} />
              <span>{ur ? urLabel : en}</span>
            </label>
          ))}
        </div>
        <p className="auth-portal-description" aria-live="polite">
          {currentPortal[ur ? 4 : 3]}
        </p>
        <p id="auth-portal-note">{ur ? 'اپنے اسکول اکاؤنٹ سے سائن ان کریں۔ آپ کا اکاؤنٹ طے کرتا ہے کہ کون سا پورٹل کھلے گا۔' : 'Sign in with your school account. Your account determines which portal opens.'}</p>
      </fieldset>
    </div>
  );
}
