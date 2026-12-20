'use client';
import { useState } from 'react';
import { useApp } from '../../components/AppProvider';
import Icon from '../../components/Icons';
import { Button, FormField, Input, Select, Textarea } from '../../components/ui';
import { SCHOOL_CONTACT } from '../../lib/siteConfig';

export default function ContactClient() {
  const { lang } = useApp();
  const ur = lang === 'ur';
  const [form, setForm] = useState({ name: '', email: '', topic: 'Admissions', message: '' });
  const [errors, setErrors] = useState({});
  const [mailtoHref, setMailtoHref] = useState('');

  const address = ur && SCHOOL_CONTACT.addressUr ? SCHOOL_CONTACT.addressUr : SCHOOL_CONTACT.address;
  const hours = ur && SCHOOL_CONTACT.hoursUr ? SCHOOL_CONTACT.hoursUr : SCHOOL_CONTACT.hours;
  const hasAnyContact = Boolean(SCHOOL_CONTACT.address || SCHOOL_CONTACT.phone || SCHOOL_CONTACT.email);
  const unavailable = ur ? 'یہ تفصیل ابھی شائع نہیں ہوئی۔' : 'Not published yet.';

  function handleSubmit(e) {
    e.preventDefault();
    const errs = {};
    if (!form.name.trim()) errs.name = ur ? 'براہ کرم اپنا نام درج کریں' : 'Please enter your name.';
    if (!form.email.includes('@')) errs.email = ur ? 'درست ای میل درج کریں' : 'Please enter a valid email address.';
    if (form.message.trim().length < 10) errs.message = ur ? 'پیغام کم از کم 10 حروف کا ہونا چاہیے' : 'Message must be at least 10 characters.';
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    if (!SCHOOL_CONTACT.email) {
      setErrors({
        submit: ur
          ? 'اسکول کا ای میل ابھی مرتب نہیں کیا گیا، اس لیے فارم براہِ راست نہیں بھیجا جا سکتا۔ براہ کرم دوسرے ذرائع استعمال کریں یا بعد میں کوشش کریں۔'
          : 'The school email is not configured yet, so this form cannot open a mail draft. Please use another contact channel or try again later.',
      });
      setMailtoHref('');
      return;
    }

    const subject = `[${form.topic}] ${ur ? 'ویب سائٹ سے رابطہ' : 'Website contact'} — ${form.name.trim()}`;
    const body = `${form.message.trim()}\n\n— ${form.name.trim()}\n${form.email.trim()}`;
    const href = `mailto:${SCHOOL_CONTACT.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setMailtoHref(href);
    setErrors({});
    window.location.href = href;
  }

  return (
    <div className="container page">
      <div className="page-head">
        <span className="eyebrow">{ur ? 'رابطہ کریں' : 'Contact Us'}</span>
        <h1>{ur ? 'ہم آپ کی مدد کے لیے حاضر ہیں' : 'We’re Here to Help'}</h1>
        <p>{ur ? 'داخلے، فیس یا ایل ایم ایس سے متعلق کسی بھی سوال کے لیے رابطہ کریں۔' : 'Get in touch with us for admissions, academics, or parent support.'}</p>
      </div>

      <div className="grid grid-2">
        <div className="card contact-card" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
            <div className="icon-tile tile-purple" style={{ margin: 0, width: 46, height: 46, flex: 'none' }}>
              <Icon name="mapPin" size={20} />
            </div>
            <div>
              <h3>{ur ? 'ہمارا پتہ' : 'Our Campus Address'}</h3>
              <p>{address || unavailable}</p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
            <div className="icon-tile tile-green" style={{ margin: 0, width: 46, height: 46, flex: 'none' }}>
              <Icon name="phone" size={20} />
            </div>
            <div>
              <h3>{ur ? 'فون نمبر' : 'Call Us'}</h3>
              <p dir="ltr">{SCHOOL_CONTACT.phone || unavailable}</p>
              {hours && <small style={{ color: 'var(--muted)' }}>{hours}</small>}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
            <div className="icon-tile tile-blue" style={{ margin: 0, width: 46, height: 46, flex: 'none' }}>
              <Icon name="mail" size={20} />
            </div>
            <div>
              <h3>{ur ? 'ای میل' : 'Email Us'}</h3>
              {SCHOOL_CONTACT.email ? (
                <p dir="ltr"><a href={`mailto:${SCHOOL_CONTACT.email}`}>{SCHOOL_CONTACT.email}</a></p>
              ) : (
                <p>{unavailable}</p>
              )}
            </div>
          </div>
          {!hasAnyContact && (
            <p className="alert" role="status">
              {ur
                ? 'اسکول کے رابطے کی تفصیلات ابھی ویب سائٹ پر شائع نہیں ہوئیں۔'
                : 'School contact details have not been published on this website yet.'}
            </p>
          )}
          <figure className="contact-photo">
            <img src="/images/school-campus.webp" alt={ur ? 'اسکول کے صحن کی تمثیلی تصویر' : 'Illustrative school courtyard'} loading="lazy" />
          </figure>
        </div>

        <div className="card">
          <h2 style={{ fontSize: '1.35rem', marginBottom: 14 }}>{ur ? 'ہمیں پیغام بھیجیں' : 'Send Us a Message'}</h2>
          <p style={{ color: 'var(--muted)', marginBottom: 14, fontSize: '0.9rem' }}>
            {ur
              ? 'یہ فارم آپ کے ای میل ایپ میں ایک مسودہ تیار کرتا ہے۔ پیغام تب ہی بھیجا جائے گا جب آپ ای میل ایپ میں ”بھیجیں“ دبائیں گے۔'
              : 'This form prepares an email draft in your own email app. Your message is only sent when you press Send in that app.'}
          </p>
          {mailtoHref && (
            <div className="alert" role="status">
              <span>
                {ur
                  ? 'آپ کا ای میل ایپ کھل رہا ہے۔ اگر نہ کھلے تو نیچے دیے گئے لنک پر کلک کریں۔'
                  : 'Your email app should be opening. If nothing happened, use the link below.'}
                {' '}
                <a href={mailtoHref} className="inline-link">{ur ? 'ای میل مسودہ کھولیں' : 'Open email draft'}</a>
              </span>
            </div>
          )}
          <form onSubmit={handleSubmit} noValidate>
            <FormField label={ur ? 'آپ کا نام' : 'Your Name'} htmlFor="contact-name" error={errors.name} required>
              <Input
                id="contact-name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder={ur ? 'مثال: عائشہ خان…' : 'e.g. Ayesha Khan…'}
                autoComplete="name"
                error={errors.name}
              />
            </FormField>
            <FormField label={ur ? 'ای میل پتہ' : 'Your Email'} htmlFor="contact-email" error={errors.email} required>
              <Input
                id="contact-email"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="name@example.com…"
                autoComplete="email"
                spellCheck={false}
                error={errors.email}
              />
            </FormField>
            <FormField label={ur ? 'موضوع' : 'Topic'} htmlFor="contact-topic">
              <Select
                id="contact-topic"
                value={form.topic}
                onChange={(e) => setForm({ ...form, topic: e.target.value })}
              >
                <option value="Admissions">{ur ? 'داخلہ معلومات' : 'Admissions Inquiry'}</option>
                <option value="Fees">{ur ? 'فیس اور چالان' : 'Fees & Billing'}</option>
                <option value="LMS">{ur ? 'ایل ایم ایس سپورٹ' : 'LMS & Portal Support'}</option>
                <option value="General">{ur ? 'عمومی سوال' : 'General Feedback'}</option>
              </Select>
            </FormField>
            <FormField label={ur ? 'پیغام' : 'Your Message'} htmlFor="contact-message" error={errors.message} required>
              <Textarea
                id="contact-message"
                rows={4}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder={ur ? 'اپنا سوال یہاں لکھیں…' : 'Write your message…'}
              />
            </FormField>
            {errors.submit && <p className="alert red" role="alert">{errors.submit}</p>}
            <Button type="submit" block disabled={!SCHOOL_CONTACT.email}>
              <Icon name="mail" size={16} />
              <span>{ur ? 'ای میل مسودہ تیار کریں' : 'Open Email Draft'}</span>
            </Button>
            {!SCHOOL_CONTACT.email && (
              <p style={{ color: 'var(--muted)', marginTop: 10, fontSize: '0.85rem' }}>
                {ur
                  ? 'اسکول کا ای میل ابھی مرتب نہیں کیا گیا، اس لیے آن لائن فارم غیر فعال ہے۔'
                  : 'The school email is not configured yet, so the online form is disabled.'}
              </p>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
