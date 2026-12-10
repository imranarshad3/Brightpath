'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useApp } from '../../components/AppProvider';
import Icon from '../../components/Icons';
import { Avatar, Button, Card, FormField, Input, Modal, Select } from '../../components/ui';
import { ROLE_HOME_ROUTES } from '../../lib/schoolData';

export default function LoginClient() {
  const router = useRouter();
  const { lang, switchRole, rolePresets, showToast } = useApp();
  const [role, setRole] = useState('student-primary');
  const [email, setEmail] = useState('ali.raza@brightpath.edu.pk');
  const [password, setPassword] = useState('brightpath123');
  const [remember, setRemember] = useState(true);
  const [showPass, setShowPass] = useState(false);
  const [errors, setErrors] = useState({});
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');

  const handleRoleChange = (nextRole) => {
    setRole(nextRole);
    const preset = rolePresets[nextRole];
    if (preset) setEmail(preset.email);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nextErrors.email =
        lang === 'ur' ? 'درست ای میل پتہ درج کریں' : 'Please enter a valid email address';
    }
    if (!password || password.length < 4) {
      nextErrors.password =
        lang === 'ur' ? 'کم از کم 4 حروف کا پاس ورڈ درج کریں' : 'Password must be at least 4 characters';
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    switchRole(role);
    const dest = ROLE_HOME_ROUTES[role] || '/';
    showToast(
      lang === 'ur'
        ? `خوش آمدید! ${rolePresets[role]?.name || ''} کے طور پر لاگ ان ہو گئے۔`
        : `Signed in as ${rolePresets[role]?.name || 'User'}${remember ? '' : ' (session only)'}`
    );
    router.push(dest);
  };

  const quickLogin = (roleKey) => {
    switchRole(roleKey);
    const preset = rolePresets[roleKey];
    showToast(
      lang === 'ur'
        ? `${preset?.name} پورٹل کھل رہا ہے…`
        : `Switched to ${preset?.name} (${preset?.subtitle})`
    );
    router.push(ROLE_HOME_ROUTES[roleKey] || '/');
  };

  const handleForgotSubmit = (e) => {
    e.preventDefault();
    if (!resetEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(resetEmail)) {
      showToast(lang === 'ur' ? 'براہ کرم درست ای میل درج کریں' : 'Enter a valid email address first');
      return;
    }
    setForgotOpen(false);
    setResetEmail('');
    showToast(
      lang === 'ur'
        ? 'پاس ورڈ بحالی کی ہدایات ای میل کر دی گئی ہیں۔'
        : 'Password reset link sent (demo notification).'
    );
  };

  return (
    <div className="container page">
      <div className="auth-wrap">
        <Card>
          <div style={{ textAlign: 'center', marginBottom: 20 }}>
            <span
              className="icon-tile tile-purple"
              style={{ margin: '0 auto 12px', width: 56, height: 56 }}
            >
              <Icon name="lock" size={24} />
            </span>
            <h1 style={{ fontSize: '1.65rem' }}>
              {lang === 'ur' ? 'پورٹل لاگ ان' : 'Welcome Back'}
            </h1>
            <p>
              {lang === 'ur'
                ? 'اپنے برائٹ پاتھ اسکول اور ایل ایم ایس اکاؤنٹ میں لاگ ان کریں'
                : 'Sign in to your BrightPath School & LMS account'}
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            <FormField
              label={lang === 'ur' ? 'کردار منتخب کریں' : 'Select Role'}
              htmlFor="login-role"
            >
              <Select
                id="login-role"
                value={role}
                onChange={(e) => handleRoleChange(e.target.value)}
              >
                <option value="student-primary">
                  {lang === 'ur' ? 'طالب علم — پرائمری (پلے گروپ تا 4)' : 'Student — Primary (PG – Class 4)'}
                </option>
                <option value="student-middle">
                  {lang === 'ur' ? 'طالب علم — مڈل (جماعت 5 تا 8)' : 'Student — Middle (Class 5 – 8)'}
                </option>
                <option value="student-secondary">
                  {lang === 'ur' ? 'طالب علم — سیکنڈری (جماعت 9 تا 10)' : 'Student — Secondary (Class 9 – 10)'}
                </option>
                <option value="teacher">{lang === 'ur' ? 'استاد' : 'Teacher'}</option>
                <option value="parent">{lang === 'ur' ? 'والدین' : 'Parent'}</option>
                <option value="principal">{lang === 'ur' ? 'پرنسپل' : 'Principal'}</option>
                <option value="accountant">{lang === 'ur' ? 'اکاؤنٹنٹ' : 'Accountant'}</option>
                <option value="admin">{lang === 'ur' ? 'ایڈمن / مالک' : 'Admin / Owner'}</option>
              </Select>
            </FormField>

            <FormField
              label={lang === 'ur' ? 'ای میل پتہ' : 'Email Address'}
              htmlFor="login-email"
              error={errors.email}
              required
            >
              <Input
                id="login-email"
                type="email"
                autoComplete="email"
                value={email}
                error={errors.email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@brightpath.edu.pk"
              />
            </FormField>

            <FormField
              label={lang === 'ur' ? 'پاس ورڈ' : 'Password'}
              htmlFor="login-pass"
              error={errors.password}
              required
            >
              <div style={{ position: 'relative' }}>
                <Input
                  id="login-pass"
                  type={showPass ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  error={errors.password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{ paddingInlineEnd: 46 }}
                />
                <button
                  type="button"
                  className="search-clear"
                  style={{ width: 32, height: 32 }}
                  onClick={() => setShowPass((v) => !v)}
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                >
                  <Icon name="eye" size={16} />
                </button>
              </div>
            </FormField>

            <div className="card-head" style={{ marginBottom: 16 }}>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: '0.88rem', color: 'var(--muted)' }}>
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                />
                <span>{lang === 'ur' ? 'مجھے یاد رکھیں' : 'Remember me'}</span>
              </label>
              <button
                type="button"
                className="text-link"
                onClick={() => {
                  setResetEmail(email);
                  setForgotOpen(true);
                }}
              >
                {lang === 'ur' ? 'پاس ورڈ بھول گئے؟' : 'Forgot password?'}
              </button>
            </div>

            <Button type="submit" size="lg" block>
              {lang === 'ur' ? 'لاگ ان کریں' : 'Sign In to Portal'}
            </Button>
          </form>

          <p style={{ textAlign: 'center', marginTop: 16, fontSize: '0.9rem' }}>
            {lang === 'ur' ? 'اکاؤنٹ نہیں ہے؟ ' : 'New to BrightPath? '}
            <Link href="/register" style={{ color: 'var(--purple)', fontWeight: 700 }}>
              {lang === 'ur' ? 'رجسٹر کریں' : 'Create Account'}
            </Link>
          </p>

          <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '22px 0 18px' }} />

          <h2 style={{ fontSize: '0.96rem', marginBottom: 4 }}>
            {lang === 'ur' ? 'فوری ڈیمو پورٹل رسائی' : 'Quick Demo Portal Switch'}
          </h2>
          <p style={{ fontSize: '0.82rem', marginBottom: 12 }}>
            {lang === 'ur'
              ? 'کسی بھی کردار کے پورٹل کا براہِ راست معائنہ کرنے کے لیے کلک کریں:'
              : 'Jump directly into any role dashboard with pre-loaded school data:'}
          </p>

          <div className="role-grid">
            {Object.entries(rolePresets).map(([key, info]) => (
              <button
                key={key}
                type="button"
                className="role-tile"
                onClick={() => quickLogin(key)}
              >
                <Avatar name={info.name} size={34} />
                <span>
                  {info.subtitle}
                  <small>{info.name}</small>
                </span>
              </button>
            ))}
          </div>
        </Card>
      </div>

      <Modal
        open={forgotOpen}
        onClose={() => setForgotOpen(false)}
        title={lang === 'ur' ? 'پاس ورڈ بحال کریں' : 'Reset Password'}
        closeLabel={lang === 'ur' ? 'بند کریں' : 'Close'}
      >
        <form onSubmit={handleForgotSubmit}>
          <p style={{ marginBottom: 14 }}>
            {lang === 'ur'
              ? 'اپنا رجسٹرڈ ای میل پتہ درج کریں تاکہ پاس ورڈ ری سیٹ لنک بھیجا جا سکے۔'
              : 'Enter your registered school email to receive recovery instructions.'}
          </p>
          <FormField label={lang === 'ur' ? 'ای میل' : 'Email'} htmlFor="reset-email">
            <Input
              id="reset-email"
              type="email"
              value={resetEmail}
              onChange={(e) => setResetEmail(e.target.value)}
              placeholder="name@brightpath.edu.pk"
            />
          </FormField>
          <div className="actions-row" style={{ justifyContent: 'flex-end' }}>
            <Button variant="ghost" onClick={() => setForgotOpen(false)}>
              {lang === 'ur' ? 'منسوخ کریں' : 'Cancel'}
            </Button>
            <Button type="submit">
              {lang === 'ur' ? 'لنک بھیجیں' : 'Send Reset Link'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
