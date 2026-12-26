'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useClerk } from '@clerk/nextjs';
import { useApp } from '../../components/AppProvider';
import Icon from '../../components/Icons';
import {
  Avatar,
  Badge,
  Button,
  Card,
  ConfirmDialog,
  FormField,
  Input,
  Modal,
} from '../../components/ui';
import { sectionLabel as formatSectionLabel } from '@/lib/format';
import { homeRouteFor } from '@/lib/schoolData';
import { SCHOOL_CONTACT } from '@/lib/siteConfig';

const ROLE_LABEL = {
  en: {
    student: 'Student',
    parent: 'Parent / Guardian',
    teacher: 'Faculty',
    admin: 'Admin / Owner',
    principal: 'Principal',
    accountant: 'Accounts',
  },
  ur: {
    student: 'طالب علم',
    parent: 'والد / سرپرست',
    teacher: 'فیکلٹی',
    admin: 'ایڈمن / مالک',
    principal: 'پرنسپل',
    accountant: 'اکاؤنٹس',
  },
};

export default function ProfileClient({ initialProfile }) {
  const clerk = useClerk();
  const { lang, setLang, showToast } = useApp();

  const [profile, setProfile] = useState(initialProfile);
  const [editOpen, setEditOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [displayName, setDisplayName] = useState(initialProfile?.full_name || '');
  const [phone, setPhone] = useState(initialProfile?.phone || '');

  const portalHref = homeRouteFor(profile);
  const roleLabel = ROLE_LABEL[lang === 'ur' ? 'ur' : 'en'][profile?.role] || (lang === 'ur' ? 'پورٹل ممبر' : 'Portal Member');
  const sectionLabel = profile?.section ? formatSectionLabel(profile.section, lang) : null;

  async function handleProfileSave(e) {
    e.preventDefault();
    if (!displayName.trim()) {
      showToast(lang === 'ur' ? 'نام درج کریں' : 'Please enter your name');
      return;
    }
    setSaving(true);
    try {
      const res = await fetch('/api/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName: displayName.trim(), phone: phone.trim() }),
      });
      if (!res.ok) throw new Error('save failed');
      const data = await res.json();
      setProfile((prev) => ({ ...prev, ...data.profile }));
      setEditOpen(false);
      showToast(lang === 'ur' ? 'پروفائل اپ ڈیٹ ہو گئی!' : 'Profile details updated!');
    } catch {
      showToast(lang === 'ur' ? 'پروفائل محفوظ نہیں ہو سکی' : 'Profile could not be saved');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="container page">
      <h1 style={{ fontSize: '1.7rem', marginBottom: 18 }}>{lang === 'ur' ? 'میری پروفائل' : 'My Profile'}</h1>
      <div className="profile-grid">
        <Card>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 8 }}>
            <Avatar name={profile?.full_name || 'BrightPath User'} size={76} tone="purple" />
            <h2 style={{ fontSize: '1.25rem', marginTop: 6 }}>{profile?.full_name || 'BrightPath User'}</h2>
            <div className="actions-row" style={{ justifyContent: 'center' }}>
              <Badge tone="purple">{roleLabel}</Badge>
              <Badge tone="green">{lang === 'ur' ? 'لاگ ان' : 'Signed in'}</Badge>
            </div>
            {sectionLabel && <Badge tone="neutral">{sectionLabel}</Badge>}
            {profile?.email && (
              <small style={{ color: 'var(--muted)', wordBreak: 'break-all' }}>{profile.email}</small>
            )}
            {profile?.phone && (
              <small style={{ color: 'var(--muted)' }} className="num">{profile.phone}</small>
            )}
          </div>
        </Card>

        <Card>
          <div className="list-stack">
            <div className="row-item">
              <div>
                <strong>{lang === 'ur' ? 'پروفائل میں ترمیم' : 'Edit Profile Details'}</strong>
                <small>{profile?.full_name}</small>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setDisplayName(profile?.full_name || '');
                  setPhone(profile?.phone || '');
                  setEditOpen(true);
                }}
              >
                <Icon name="edit" size={15} /> {lang === 'ur' ? 'ترمیم' : 'Edit'}
              </Button>
            </div>

            <div className="row-item">
              <div>
                <strong>{lang === 'ur' ? 'اکاؤنٹ اور سیکیورٹی' : 'Account & Security'}</strong>
                <small>
                  {lang === 'ur'
                    ? 'پاس ورڈ اور سائن اِن طریقے محفوظ طریقے سے منظم کریں'
                    : 'Manage your password and sign-in methods securely'}
                </small>
              </div>
              <Button variant="ghost" size="sm" onClick={() => clerk.openUserProfile()}>
                <Icon name="lock" size={15} /> {lang === 'ur' ? 'منظم کریں' : 'Manage'}
              </Button>
            </div>

            <div className="row-item">
              <div>
                <strong>{lang === 'ur' ? 'زبان / Language' : 'Interface Language'}</strong>
                <small>{lang === 'ur' ? 'اردو (دائیں سے بائیں RTL)' : 'English (LTR)'}</small>
              </div>
              <div className="actions-row">
                <Button variant={lang === 'en' ? 'primary' : 'ghost'} size="sm" onClick={() => setLang('en')}>
                  English
                </Button>
                <Button variant={lang === 'ur' ? 'primary' : 'ghost'} size="sm" onClick={() => setLang('ur')}>
                  اردو
                </Button>
              </div>
            </div>

            <div className="row-item">
              <div>
                <strong>{lang === 'ur' ? 'اطلاعات (Notifications)' : 'Portal Notifications'}</strong>
                <small>
                  {lang === 'ur' ? 'اپنے پورٹل کی اطلاعات دیکھیں' : 'View notices and updates sent to your account'}
                </small>
              </div>
              <Link href="/notifications" className="btn btn-ghost btn-sm">
                {lang === 'ur' ? 'دیکھیں' : 'View'}
              </Link>
            </div>

            <div className="row-item">
              <div>
                <strong>{lang === 'ur' ? 'مدد اور معاونت' : 'Help & Support'}</strong>
                <small>
                  {[SCHOOL_CONTACT.email, SCHOOL_CONTACT.phone].filter(Boolean).join(' • ') ||
                    (lang === 'ur' ? 'رابطے کی تفصیلات شائع نہیں ہوئیں' : 'Contact details not published')}
                </small>
              </div>
              <Button variant="ghost" size="sm" onClick={() => setHelpOpen(true)}>
                {lang === 'ur' ? 'دیکھیں' : 'View'}
              </Button>
            </div>
          </div>

          <div className="actions-row" style={{ marginTop: 22, justifyContent: 'space-between' }}>
            <Link href={portalHref} className="btn">
              <Icon name="home" size={16} />
              {lang === 'ur' ? 'میرے پورٹل پر جائیں' : 'Open My Portal'}
            </Link>
            <Button variant="danger" onClick={() => setLogoutOpen(true)}>
              <Icon name="logout" size={16} />
              {lang === 'ur' ? 'لاگ آؤٹ' : 'Log Out'}
            </Button>
          </div>
        </Card>
      </div>

      <Modal open={editOpen} onClose={() => setEditOpen(false)} title={lang === 'ur' ? 'پروفائل میں ترمیم' : 'Edit Profile'}>
        <form onSubmit={handleProfileSave}>
          <FormField label={lang === 'ur' ? 'نام' : 'Full Name'} htmlFor="prof-name">
            <Input id="prof-name" value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
          </FormField>
          <FormField label={lang === 'ur' ? 'فون نمبر' : 'Phone Number'} htmlFor="prof-phone">
            <Input id="prof-phone" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder={lang === 'ur' ? '03XX XXXXXXX' : '03XX XXXXXXX'} />
          </FormField>
          <div className="actions-row" style={{ justifyContent: 'flex-end' }}>
            <Button variant="ghost" onClick={() => setEditOpen(false)} disabled={saving}>
              {lang === 'ur' ? 'منسوخ' : 'Cancel'}
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? (lang === 'ur' ? 'محفوظ ہو رہا ہے…' : 'Saving…') : lang === 'ur' ? 'محفوظ کریں' : 'Save'}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={helpOpen}
        onClose={() => setHelpOpen(false)}
        title={lang === 'ur' ? 'برائٹ پاتھ ہیلپ ڈیسک' : 'BrightPath Help Desk'}
      >
        <p style={{ marginBottom: 12 }}>
          {lang === 'ur'
            ? 'کسی بھی فنی مسئلے، فیس واؤچر یا حاضری ریکارڈ کے لیے اسکول ایڈمن آفس سے رابطہ کریں۔'
            : 'Need help with attendance, LMS quizzes, or fee vouchers? Contact the school admin office:'}
        </p>
        <p style={{ color: 'var(--ink)', fontWeight: 600 }}>
          {[SCHOOL_CONTACT.phone, SCHOOL_CONTACT.email].filter(Boolean).join(' • ') ||
            (lang === 'ur' ? 'رابطے کی تفصیلات ابھی شائع نہیں ہوئیں' : 'Contact details have not been published yet')}
        </p>
        <div className="actions-row" style={{ marginTop: 16 }}>
          <Link href="/contact" className="btn btn-sm">
            {lang === 'ur' ? 'رابطہ فارم کھولیں' : 'Open Contact Page'}
          </Link>
        </div>
      </Modal>

      <ConfirmDialog
        open={logoutOpen}
        onClose={() => setLogoutOpen(false)}
        title={lang === 'ur' ? 'اکاؤنٹ سے لاگ آؤٹ کریں؟' : 'Log out of BrightPath?'}
        message={
          lang === 'ur'
            ? 'آپ کسی بھی وقت لاگ ان صفحے سے دوبارہ اپنا پورٹل کھول سکتے ہیں۔'
            : 'You can sign back in any time; your portal data stays exactly where you left it.'
        }
        confirmLabel={lang === 'ur' ? 'ہاں، لاگ آؤٹ کریں' : 'Log Out'}
        cancelLabel={lang === 'ur' ? 'منسوخ' : 'Cancel'}
        danger
        onConfirm={() => {
          setLogoutOpen(false);
          clerk.signOut({ redirectUrl: '/' });
        }}
      />
    </div>
  );
}
