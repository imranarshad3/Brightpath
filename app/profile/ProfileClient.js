'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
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
import { ROLE_HOME_ROUTES } from '../../lib/schoolData';

export default function ProfileClient() {
  const router = useRouter();
  const { lang, setLang, user, switchRole, rolePresets, logout, showToast } = useApp();
  const [notifOn, setNotifOn] = useState(true);
  const [editOpen, setEditOpen] = useState(false);
  const [passOpen, setPassOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);

  const [displayName, setDisplayName] = useState(user?.name || 'Ali Raza');
  const [currPass, setCurrPass] = useState('');
  const [newPass, setNewPass] = useState('');

  const portalHref = ROLE_HOME_ROUTES[user?.role] || '/login';

  const handleProfileSave = (e) => {
    e.preventDefault();
    if (!displayName.trim()) return;
    switchRole(user?.role || 'student-primary', displayName.trim());
    setEditOpen(false);
    showToast(lang === 'ur' ? 'پروفائل اپ ڈیٹ ہو گئی!' : 'Profile details updated!');
  };

  const handlePasswordSave = (e) => {
    e.preventDefault();
    if (newPass.length < 6) {
      showToast(lang === 'ur' ? 'نیا پاس ورڈ کم از کم 6 حروف کا ہو' : 'New password must be at least 6 chars');
      return;
    }
    setPassOpen(false);
    setCurrPass('');
    setNewPass('');
    showToast(lang === 'ur' ? 'پاس ورڈ تبدیل ہو گیا!' : 'Password changed successfully!');
  };

  return (
    <div className="container page">
      <h1 style={{ fontSize: '1.7rem', marginBottom: 18 }}>{lang === 'ur' ? 'میری پروفائل' : 'My Profile'}</h1>
      <div className="profile-grid">
        <Card>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 8 }}>
            <Avatar name={user?.name || 'BrightPath User'} size={76} tone="purple" />
            <h2 style={{ fontSize: '1.25rem', marginTop: 6 }}>{user?.name || 'Guest User'}</h2>
            <div className="actions-row" style={{ justifyContent: 'center' }}>
              <Badge tone="purple">{user?.subtitle || 'Portal Member'}</Badge>
              <Badge tone={user?.authenticated ? 'green' : 'neutral'}>
                {user?.authenticated
                  ? lang === 'ur' ? 'فعال سیشن' : 'Active Session'
                  : lang === 'ur' ? 'لاگ آؤٹ' : 'Signed Out'}
              </Badge>
            </div>
            {user?.email && <small style={{ color: 'var(--muted)', wordBreak: 'break-all' }}>{user.email}</small>}
          </div>
        </Card>

        <Card>
          <div className="list-stack">
            <div className="row-item">
              <div>
                <strong>{lang === 'ur' ? 'پروفائل میں ترمیم' : 'Edit Profile Details'}</strong>
                <small>{user?.name}</small>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setDisplayName(user?.name || '');
                  setEditOpen(true);
                }}
              >
                <Icon name="edit" size={15} /> {lang === 'ur' ? 'ترمیم' : 'Edit'}
              </Button>
            </div>

            <div className="row-item">
              <div>
                <strong>{lang === 'ur' ? 'پاس ورڈ اور سیکیورٹی' : 'Change Password'}</strong>
                <small>{lang === 'ur' ? 'آخری بار 14 دن پہلے تبدیل ہوا' : 'Last updated 14 days ago'}</small>
              </div>
              <Button variant="ghost" size="sm" onClick={() => setPassOpen(true)}>
                <Icon name="lock" size={15} /> {lang === 'ur' ? 'تبدیل کریں' : 'Update'}
              </Button>
            </div>

            <div className="row-item">
              <div>
                <strong>{lang === 'ur' ? 'زبان / Language' : 'Interface Language'}</strong>
                <small>{lang === 'ur' ? 'اردو (دائیں سے بائیں RTL)' : 'English (LTR)'}</small>
              </div>
              <div className="actions-row">
                <Button
                  variant={lang === 'en' ? 'primary' : 'ghost'}
                  size="sm"
                  onClick={() => setLang('en')}
                >
                  English
                </Button>
                <Button
                  variant={lang === 'ur' ? 'primary' : 'ghost'}
                  size="sm"
                  onClick={() => setLang('ur')}
                >
                  اردو
                </Button>
              </div>
            </div>

            <div className="row-item">
              <div>
                <strong>{lang === 'ur' ? 'اطلاعات (Notifications)' : 'Portal Notifications'}</strong>
                <small>
                  {notifOn
                    ? lang === 'ur' ? 'فیس، نتائج اور حاضری کی اطلاعات فعال ہیں' : 'Fee, result, and attendance alerts enabled'
                    : lang === 'ur' ? 'اطلاعات خاموش ہیں' : 'Alerts paused'}
                </small>
              </div>
              <Button
                variant={notifOn ? 'green' : 'ghost'}
                size="sm"
                onClick={() => {
                  setNotifOn((v) => !v);
                  showToast(
                    !notifOn
                      ? lang === 'ur' ? 'اطلاعات فعال کر دی گئیں' : 'Notifications turned On'
                      : lang === 'ur' ? 'اطلاعات بند کر دی گئیں' : 'Notifications turned Off'
                  );
                }}
              >
                {notifOn ? (lang === 'ur' ? 'فعال' : 'On') : (lang === 'ur' ? 'بند' : 'Off')}
              </Button>
            </div>

            <div className="row-item">
              <div>
                <strong>{lang === 'ur' ? 'مدد اور معاونت' : 'Help & Support'}</strong>
                <small>info@brightpath.edu.pk • +92 300 1234567</small>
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
            <div className="actions-row">
              <Button
                variant="ghost"
                onClick={() =>
                  showToast(lang === 'ur' ? 'ترتیبات محفوظ ہو گئیں!' : 'Preferences saved!')
                }
              >
                {lang === 'ur' ? 'محفوظ کریں' : 'Save Changes'}
              </Button>
              <Button variant="danger" onClick={() => setLogoutOpen(true)}>
                <Icon name="logout" size={16} />
                {lang === 'ur' ? 'لاگ آؤٹ' : 'Log Out'}
              </Button>
            </div>
          </div>

          <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '22px 0 16px' }} />
          <p style={{ fontSize: '0.84rem', marginBottom: 10 }}>
            {lang === 'ur' ? 'فوری کردار تبدیلی (Demo Role Switch):' : 'Quick Role Switch (Live Portal Preview):'}
          </p>
          <div className="chips" style={{ justifyContent: 'flex-start', marginBottom: 0 }}>
            {Object.entries(rolePresets).map(([key, item]) => (
              <button
                key={key}
                type="button"
                className={user?.role === key ? 'active' : ''}
                onClick={() => {
                  switchRole(key);
                  showToast(
                    lang === 'ur' ? `${item.subtitle} منتخب ہو گیا` : `Switched to ${item.subtitle}`
                  );
                }}
              >
                {item.subtitle}
              </button>
            ))}
          </div>
        </Card>
      </div>

      <Modal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title={lang === 'ur' ? 'نام تبدیل کریں' : 'Edit Display Name'}
      >
        <form onSubmit={handleProfileSave}>
          <FormField label={lang === 'ur' ? 'نام' : 'Display Name'} htmlFor="prof-name">
            <Input
              id="prof-name"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
            />
          </FormField>
          <div className="actions-row" style={{ justifyContent: 'flex-end' }}>
            <Button variant="ghost" onClick={() => setEditOpen(false)}>
              {lang === 'ur' ? 'منسوخ' : 'Cancel'}
            </Button>
            <Button type="submit">{lang === 'ur' ? 'محفوظ کریں' : 'Save'}</Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={passOpen}
        onClose={() => setPassOpen(false)}
        title={lang === 'ur' ? 'پاس ورڈ تبدیل کریں' : 'Update Password'}
      >
        <form onSubmit={handlePasswordSave}>
          <FormField label={lang === 'ur' ? 'موجودہ پاس ورڈ' : 'Current Password'} htmlFor="cur-p">
            <Input
              id="cur-p"
              type="password"
              autoComplete="current-password"
              value={currPass}
              onChange={(e) => setCurrPass(e.target.value)}
            />
          </FormField>
          <FormField label={lang === 'ur' ? 'نیا پاس ورڈ' : 'New Password'} htmlFor="new-p">
            <Input
              id="new-p"
              type="password"
              autoComplete="new-password"
              value={newPass}
              onChange={(e) => setNewPass(e.target.value)}
            />
          </FormField>
          <div className="actions-row" style={{ justifyContent: 'flex-end' }}>
            <Button variant="ghost" onClick={() => setPassOpen(false)}>
              {lang === 'ur' ? 'منسوخ' : 'Cancel'}
            </Button>
            <Button type="submit">{lang === 'ur' ? 'اپ ڈیٹ کریں' : 'Update Password'}</Button>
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
            : 'Need help with attendance, LMS quizzes, or fee vouchers? Reach our Lahore campus IT & Admin desk:'}
        </p>
        <p style={{ color: 'var(--navy)', fontWeight: 600 }}>+92 300 1234567 • info@brightpath.edu.pk</p>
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
            ? 'آپ کسی بھی وقت لاگ ان صفحے سے دوبارہ اپنا پورٹل منتخب کر سکتے ہیں۔'
            : 'You can sign back into any role portal from the Login page anytime.'
        }
        confirmLabel={lang === 'ur' ? 'ہاں، لاگ آؤٹ کریں' : 'Log Out'}
        cancelLabel={lang === 'ur' ? 'منسوخ' : 'Cancel'}
        danger
        onConfirm={() => {
          logout();
          showToast(lang === 'ur' ? 'آپ لاگ آؤٹ ہو چکے ہیں۔' : 'Signed out successfully.');
          router.push('/login');
        }}
      />
    </div>
  );
}
