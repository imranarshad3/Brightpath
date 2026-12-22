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

export default function SignInPortalPicker({ children }) {
  const { lang } = useApp();
  const ur = lang === 'ur';
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const [portal, setPortal] = useState('student');
  const [, label, urLabel, description, urDescription] = portals.find(([id]) => id === portal);

  return (
    <div className="portal-sign-in" lang={lang} dir={ur ? 'rtl' : 'ltr'}>
      <header className="portal-sign-in-header">
        <fieldset disabled={!ready} aria-describedby="portal-sign-in-note">
          <legend>{ur ? 'اپنا پورٹل منتخب کریں' : 'Choose your portal'}</legend>
          <div className="portal-sign-in-options">
            {portals.map(([id, name, nameUr]) => (
              <label key={id}>
                <input type="radio" name="portal" value={id} checked={portal === id} onChange={() => setPortal(id)} />
                <span>{ur ? nameUr : name}</span>
              </label>
            ))}
          </div>
        </fieldset>
      </header>
      <div className="portal-sign-in-body">
        <section className="portal-sign-in-card" aria-labelledby="portal-sign-in-title">
          <div className="portal-sign-in-context">
            <div aria-live="polite" aria-atomic="true">
              <h1 id="portal-sign-in-title">{ur ? `پورٹل برائے ${urLabel}` : `${label} portal`}</h1>
              <p>{ur ? urDescription : description}</p>
            </div>
            <p id="portal-sign-in-note">{ur ? 'آپ کا اسکول اکاؤنٹ طے کرتا ہے کہ کون سا پورٹل کھلے گا۔' : 'Your school account determines which portal opens.'}</p>
          </div>
          {children}
        </section>
      </div>
    </div>
  );
}
