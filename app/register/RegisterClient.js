'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useApp } from '../../components/AppProvider';
import Icon from '../../components/Icons';
import { Button, Card, FormField, Input, Select, Tabs } from '../../components/ui';
import { ROLE_HOME_ROUTES } from '../../lib/schoolData';

export default function RegisterClient() {
  const router = useRouter();
  const { lang, switchRole, addStudent, addTeacher, showToast } = useApp();
  const [accountType, setAccountType] = useState('student');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [grade, setGrade] = useState('Class 4-A');
  const [subject, setSubject] = useState('Mathematics');
  const [childRef, setChildRef] = useState('Ali Raza (Class 4-A)');
  const [phone, setPhone] = useState('');
  const [errors, setErrors] = useState({});

  const TABS = [
    { id: 'student', label: lang === 'ur' ? 'طالب علم' : 'Student', icon: 'gradCap' },
    { id: 'teacher', label: lang === 'ur' ? 'استاد' : 'Teacher', icon: 'clipboard' },
    { id: 'parent', label: lang === 'ur' ? 'والدین' : 'Parent', icon: 'users' },
  ];

  const resolveStudentSection = (cls) => {
    if (cls.includes('Play Group') || cls.includes('Nursery') || cls.includes('KG') || /Class [1-4]/.test(cls)) {
      return { section: 'Primary', routeKey: 'student-primary' };
    }
    if (/Class [5-8]/.test(cls)) {
      return { section: 'Middle', routeKey: 'student-middle' };
    }
    return { section: 'Secondary', routeKey: 'student-secondary' };
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!name.trim() || name.trim().length < 2) {
      nextErrors.name = lang === 'ur' ? 'پورا نام درج کریں' : 'Please enter full name';
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nextErrors.email = lang === 'ur' ? 'درست ای میل درج کریں' : 'Valid email is required';
    }
    if (!password || password.length < 6) {
      nextErrors.password =
        lang === 'ur' ? 'پاس ورڈ کم از کم 6 حروف کا ہونا چاہیے' : 'Password must be at least 6 characters';
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    let targetRole = accountType;
    if (accountType === 'student') {
      const { section, routeKey } = resolveStudentSection(grade);
      targetRole = routeKey;
      addStudent({
        name: name.trim(),
        className: grade,
        section,
        parent: phone ? `Guardian (${phone})` : 'Parent Guardian',
        phone: phone || '+92 300 0000000',
        attendancePct: 100,
        feeStatus: 'Paid',
        avgMarks: 90,
      });
    } else if (accountType === 'teacher') {
      addTeacher({
        name: name.trim(),
        subject,
        classes: grade,
        email: email.trim(),
        status: 'Active',
      });
    }

    switchRole(targetRole, name.trim());
    showToast(
      lang === 'ur'
        ? `${name.trim()} کا اکاؤنٹ کامیابی سے بن گیا!`
        : `Account registered for ${name.trim()}! Opening portal…`
    );
    router.push(ROLE_HOME_ROUTES[targetRole] || '/');
  };

  return (
    <div className="container page">
      <div className="auth-wrap">
        <Card>
          <div style={{ textAlign: 'center', marginBottom: 18 }}>
            <span
              className="icon-tile tile-blue"
              style={{ margin: '0 auto 12px', width: 56, height: 56 }}
            >
              <Icon name="user" size={24} />
            </span>
            <h1 style={{ fontSize: '1.65rem' }}>
              {lang === 'ur' ? 'نیا اکاؤنٹ بنائیں' : 'Create Account'}
            </h1>
            <p>
              {lang === 'ur'
                ? 'پلے گروپ تا جماعت دہم برائٹ پاتھ پورٹل میں شامل ہوں'
                : 'Join BrightPath School & LMS (Play Group to Class 10)'}
            </p>
          </div>

          <Tabs
            tabs={TABS}
            active={accountType}
            onChange={setAccountType}
            ariaLabel={lang === 'ur' ? 'اکاؤنٹ کی قسم' : 'Account type'}
          />

          <form onSubmit={handleSubmit} noValidate>
            <FormField
              label={lang === 'ur' ? 'پورا نام' : 'Full Name'}
              htmlFor="reg-name"
              error={errors.name}
              required
            >
              <Input
                id="reg-name"
                value={name}
                error={errors.name}
                onChange={(e) => setName(e.target.value)}
                placeholder={lang === 'ur' ? 'مثلاً علی رضا' : 'e.g., Ali Raza'}
              />
            </FormField>

            {accountType === 'student' && (
              <div className="grid grid-2">
                <FormField label={lang === 'ur' ? 'جماعت' : 'Class / Section'} htmlFor="reg-class">
                  <Select id="reg-class" value={grade} onChange={(e) => setGrade(e.target.value)}>
                    <option value="Play Group">Play Group (Primary)</option>
                    <option value="Nursery">Nursery (Primary)</option>
                    <option value="Class 2-A">Class 2-A (Primary)</option>
                    <option value="Class 4-A">Class 4-A (Primary PG–4)</option>
                    <option value="Class 5-A">Class 5-A (Middle 5–8)</option>
                    <option value="Class 7-A">Class 7-A (Middle 5–8)</option>
                    <option value="Class 8-B">Class 8-B (Middle 5–8)</option>
                    <option value="Class 9-A">Class 9-A (Secondary 9–10)</option>
                    <option value="Class 10-A">Class 10-A (Secondary 9–10)</option>
                  </Select>
                </FormField>
                <FormField label={lang === 'ur' ? 'والدین فون' : 'Guardian Phone'} htmlFor="reg-phone">
                  <Input
                    id="reg-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+92 300 1234567"
                  />
                </FormField>
              </div>
            )}

            {accountType === 'teacher' && (
              <div className="grid grid-2">
                <FormField label={lang === 'ur' ? 'مضمون' : 'Subject'} htmlFor="reg-subject">
                  <Select id="reg-subject" value={subject} onChange={(e) => setSubject(e.target.value)}>
                    <option value="Mathematics">Mathematics</option>
                    <option value="Science">Science</option>
                    <option value="English">English</option>
                    <option value="Urdu">Urdu</option>
                    <option value="Computer Science">Computer Science</option>
                    <option value="Physics">Physics</option>
                    <option value="Chemistry">Chemistry</option>
                  </Select>
                </FormField>
                <FormField label={lang === 'ur' ? 'کلاسز' : 'Assigned Class'} htmlFor="reg-tclass">
                  <Input id="reg-tclass" value={grade} onChange={(e) => setGrade(e.target.value)} />
                </FormField>
              </div>
            )}

            {accountType === 'parent' && (
              <FormField label={lang === 'ur' ? 'بچے کا نام / آئی ڈی' : 'Child Name / ID'} htmlFor="reg-child">
                <Input
                  id="reg-child"
                  value={childRef}
                  onChange={(e) => setChildRef(e.target.value)}
                />
              </FormField>
            )}

            <FormField
              label={lang === 'ur' ? 'ای میل پتہ' : 'Email Address'}
              htmlFor="reg-email"
              error={errors.email}
              required
            >
              <Input
                id="reg-email"
                type="email"
                autoComplete="email"
                value={email}
                error={errors.email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </FormField>

            <FormField
              label={lang === 'ur' ? 'پاس ورڈ' : 'Password'}
              htmlFor="reg-pass"
              error={errors.password}
              hint={lang === 'ur' ? 'کم از کم 6 حروف' : 'Minimum 6 characters'}
              required
            >
              <Input
                id="reg-pass"
                type="password"
                autoComplete="new-password"
                value={password}
                error={errors.password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
            </FormField>

            <Button type="submit" size="lg" block>
              {lang === 'ur' ? 'رجسٹریشن مکمل کریں' : 'Register & Open Portal'}
            </Button>
          </form>

          <p style={{ textAlign: 'center', marginTop: 16, fontSize: '0.9rem' }}>
            {lang === 'ur' ? 'پہلے سے اکاؤنٹ موجود ہے؟ ' : 'Already have an account? '}
            <Link href="/login" style={{ color: 'var(--purple)', fontWeight: 700 }}>
              {lang === 'ur' ? 'لاگ ان کریں' : 'Sign In'}
            </Link>
          </p>
        </Card>
      </div>
    </div>
  );
}
