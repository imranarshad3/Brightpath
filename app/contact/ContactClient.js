'use client';
import { useState } from 'react';
import { useApp } from '../../components/AppProvider';
import Icon from '../../components/Icons';
import { Button, FormField, Input, Select, Textarea } from '../../components/ui';

export default function ContactClient() {
  const { lang, showToast } = useApp();
  const ur = lang === 'ur';
  const [form, setForm] = useState({ name: '', email: '', topic: 'Admissions', message: '' });
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    const errs = {};
    if (!form.name.trim()) errs.name = ur ? 'براہ کرم اپنا نام درج کریں' : 'Please enter your name.';
    if (!form.email.includes('@')) errs.email = ur ? 'درست ای میل درج کریں' : 'Please enter a valid email address.';
    if (form.message.trim().length < 10) errs.message = ur ? 'پیغام کم از کم 10 حروف کا ہونا چاہیے' : 'Message must be at least 10 characters.';
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;
    setSent(true);
    setForm({ name: '', email: '', topic: 'Admissions', message: '' });
    showToast(ur ? 'آپ کا پیغام موصول ہو گیا! ہم جلد رابطہ کریں گے۔' : 'Message received! Our Lahore office will respond shortly.');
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
              <p>123 Education Road, Gulberg III, Lahore, Pakistan</p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
            <div className="icon-tile tile-green" style={{ margin: 0, width: 46, height: 46, flex: 'none' }}>
              <Icon name="phone" size={20} />
            </div>
            <div>
              <h3>{ur ? 'فون نمبر' : 'Call Us'}</h3>
              <p dir="ltr">+92 300 1234567</p>
              <small style={{ color: 'var(--muted)' }}>{ur ? 'پیر تا ہفتہ: صبح 8:00 تا دوپہر 2:30' : 'Mon – Sat: 8:00 AM – 2:30 PM PKT'}</small>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
            <div className="icon-tile tile-blue" style={{ margin: 0, width: 46, height: 46, flex: 'none' }}>
              <Icon name="mail" size={20} />
            </div>
            <div>
              <h3>{ur ? 'ای میل' : 'Email Us'}</h3>
              <p dir="ltr">info@brightpath.edu.pk</p>
            </div>
          </div>
          <figure className="contact-photo">
            <img src="/images/campus-lg.jpg" alt={ur ? 'برائٹ پاتھ اسکول کا کیمپس' : 'BrightPath School campus in Lahore'} loading="lazy" />
          </figure>
        </div>

        <div className="card">
          <h2 style={{ fontSize: '1.35rem', marginBottom: 14 }}>{ur ? 'ہمیں پیغام بھیجیں' : 'Send Us a Message'}</h2>
          {sent && (
            <div className="alert" style={{ background: '#dcfce7', color: '#166534', marginBottom: 16 }}>
              <Icon name="checkCircle" size={18} />
              <span>{ur ? 'شکریہ! آپ کا پیغام بھیج دیا گیا ہے۔' : 'Thank you! Your inquiry has been logged for our team.'}</span>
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
            <Button type="submit" block>
              <Icon name="mail" size={16} />
              <span>{ur ? 'پیغام بھیجیں' : 'Send Message'}</span>
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
