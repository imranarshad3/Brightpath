'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '../../components/AppProvider';
import DashboardLayout from '../../components/DashboardLayout';
import Icon from '../../components/Icons';
import { ParentAvatar } from '../../components/Illustrations';
import { PortalHero, Panel, PortalRow, ProgressList, PortalNote, StatTile } from '../../components/Portal';
import {
  Badge,
  Button,
  FormField,
  Modal,
  ProgressRing,
  Table,
  Textarea,
} from '../../components/ui';
import ExamSchedulePanel from '../../components/ExamSchedulePanel';
import MessagingPanel from '../../components/MessagingPanel';
import { AttachmentLinks } from '../../components/HomeworkAttachments';
import { useProfile } from '../../lib/useProfile';
import { formatDate, formatMonth, formatMoney, statusLabel, sectionLabel, termLabel } from '@/lib/format';

export default function ParentClient({ initialProfile, data }) {
  const { lang, tr, showToast } = useApp();
  const { profile } = useProfile(initialProfile);
  const router = useRouter();
  const children = data?.children || [];
  const [selectedChildId, setSelectedChildId] = useState(children[0]?.id || '');
  const [tab, setTab] = useState('overview');
  const [msgOpen, setMsgOpen] = useState(false);
  const [msgText, setMsgText] = useState('');
  const [msgSending, setMsgSending] = useState(false);
  const [msgError, setMsgError] = useState('');
  const [messages, setMessages] = useState(data?.messages || []);
  const [paying, setPaying] = useState(false);

  const ur = lang === 'ur';
  const childMeta = children.find((c) => c.id === selectedChildId) || children[0] || null;
  const childResults = childMeta?.results || [];
  const childFee = childMeta?.fees.find((f) => f.status !== 'Paid') || childMeta?.fees[0] || null;
  const childHomework = childMeta?.homework || [];
  const pendingHomework = childMeta?.pendingHomework || 0;
  const allFees = children.flatMap((c) => c.fees);
  const notices = data?.notices || [];
  const guardianName = profile?.full_name || (ur ? 'والدین' : 'Parent');
  const firstName = guardianName.split(' ')[0];

  async function payChallan() {
    if (!childFee) return;
    setPaying(true);
    try {
      const res = await fetch('/api/fees/pay', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ invoiceId: childFee.id, paymentMethod: 'Parent Portal' }),
      });
      if (!res.ok) throw new Error('payment failed');
      showToast(ur ? 'فیس ادا ہو گئی' : `Fee paid for ${childMeta.name}`);
      router.refresh();
    } catch {
      showToast(ur ? 'ادائیگی مکمل نہیں ہو سکی' : 'Payment could not be completed');
    } finally {
      setPaying(false);
    }
  }

  const NAV_ITEMS = [
    { key: 'overview', icon: 'home', label: ur ? 'والدین ڈیش بورڈ' : 'Parent Home' },
    { key: 'academics', icon: 'chart', label: ur ? 'نتائج اور حاضری' : 'Progress & Marks' },
    { key: 'fees', icon: 'wallet', label: ur ? 'فیس و چالان' : 'Fees & Challans' },
    { key: 'exams', icon: 'clipboard', label: ur ? 'امتحانی ڈیٹ شیٹ' : 'Exam Datesheet' },
    { key: 'messages', icon: 'mail', label: ur ? 'پیغامات' : 'Messages' },
    { key: 'notices', icon: 'bell', label: ur ? 'اسکول اعلانات' : 'School Notices' },
    { key: 'settings', icon: 'settings', externalHref: '/profile', label: ur ? 'ترتیبات' : 'Settings' },
  ];

  const openMessageModal = () => {
    if (!childMeta.teacherId) {
      showToast(
        ur
          ? 'اس جماعت کے لیے کلاس ٹیچر مقرر نہیں، اس لیے پیغام نہیں بھیجا جا سکتا۔'
          : 'No class teacher is assigned to this class yet, so messages cannot be sent.'
      );
      return;
    }
    setMsgError('');
    setMsgOpen(true);
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    const body = msgText.trim();
    if (!body) {
      setMsgError(ur ? 'پیغام لکھیں۔' : 'Please write a message.');
      return;
    }
    if (!childMeta.teacherId) {
      setMsgError(ur ? 'کلاس ٹیچر مقرر نہیں ہے۔' : 'No class teacher is assigned to this class.');
      return;
    }
    setMsgSending(true);
    setMsgError('');
    try {
      const res = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ childId: childMeta.id, body }),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (payload.error === 'no_class_teacher') {
          throw new Error(ur ? 'کلاس ٹیچر مقرر نہیں ہے۔' : 'No class teacher is assigned to this class yet.');
        }
        if (payload.error === 'child_not_linked') {
          throw new Error(ur ? 'یہ بچہ آپ کے اکاؤنٹ سے منسلک نہیں۔' : 'This child is not linked to your account.');
        }
        throw new Error(ur ? 'پیغام نہیں بھیجا جا سکا۔ دوبارہ کوشش کریں۔' : 'Message could not be sent. Please try again.');
      }
      setMessages((prev) => [payload.message, ...prev]);
      setMsgOpen(false);
      setMsgText('');
      showToast(ur ? 'پیغام استاد کو بھیج دیا گیا' : 'Message sent to the class teacher');
    } catch (err) {
      setMsgError(err.message || (ur ? 'پیغام نہیں بھیجا جا سکا' : 'Message could not be sent'));
    } finally {
      setMsgSending(false);
    }
  };

  const progressItems = childResults.slice(0, 4).map((r) => ({
    label: r.subject,
    pct: Math.round((Number(r.marks) / Number(r.total || 100)) * 100),
  }));

  if (!childMeta) {
    return (
      <DashboardLayout
        items={NAV_ITEMS}
        activeKey={tab}
        onSelect={setTab}
        who={guardianName}
        roleLabel={ur ? 'سرپرست / والدین' : 'Parent Account'}
        avatarTone="blue"
      >
        <Panel
          eyebrow={ur ? 'رابطہ' : 'Linkage'}
          title={ur ? 'ابھی کوئی بچہ منسلک نہیں' : 'No children linked yet'}
        >
          <p style={{ color: 'var(--muted)', marginTop: 0 }}>
            {ur
              ? 'اسکول آفس سے رابطہ کریں تاکہ آپ کے بچوں کے ریکارڈ آپ کے اکاؤنٹ سے منسلک کیے جائیں۔'
              : 'Your account is active, but the school office has not linked any student records to it yet.'}
          </p>
          <Link href="/contact" className="btn">
            {ur ? 'اسکول سے رابطہ' : 'Contact the school'}
            <Icon name="arrowRight" size={15} flipRtl />
          </Link>
        </Panel>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      items={NAV_ITEMS}
      activeKey={tab}
      onSelect={setTab}
      who={guardianName}
      roleLabel={ur ? 'سرپرست / والدین' : 'Parent Account'}
      avatarTone="blue"
    >
      <PortalHero
        eyebrow={ur ? 'والدین پورٹل' : 'Parent portal'}
        title={ur ? `خوش آمدید، ${firstName}!` : `Assalam o Alaikum, ${firstName}`}
        subtitle={
          ur
            ? 'اپنے بچے کی تعلیم، حاضری اور فیس کی ہر تفصیل ایک جگہ دیکھیں۔'
            : "A calm, complete view of your child's learning, attendance and fees."
        }
        actions={
          <>
            <Button onClick={openMessageModal} disabled={!childMeta.teacherId}>
              <Icon name="mail" size={16} />
              {ur ? 'استاد کو پیغام' : 'Message Teacher'}
            </Button>
            <Link href="/fees" className="btn btn-ghost">
              {ur ? 'فیس ڈیسک' : 'Fee Desk'}
              <Icon name="arrowRight" size={15} flipRtl />
            </Link>
          </>
        }
      >
        <div className="ph-meta">
          <span className="ph-chip gold">
            <Icon name="users" size={14} /> {ur ? `${data.childrenCount} بچے` : `${data.childrenCount} children`}
          </span>
          {children.map((c) => (
            <button
              key={c.id}
              type="button"
              className={`ph-chip ph-chip-btn ${selectedChildId === c.id ? 'active' : ''}`}
              aria-pressed={selectedChildId === c.id}
              onClick={() => setSelectedChildId(c.id)}
            >
              <b>{c.name.split(' ')[0]}</b>
              <span>{c.className}</span>
            </button>
          ))}
        </div>
        <div className="ph-family" aria-hidden="true">
          <ParentAvatar variant={1} />
          <ParentAvatar variant={0} />
        </div>
      </PortalHero>

      <div className="portal-stats">
        <StatTile
          tone={childFee?.status === 'Paid' ? 'green' : 'rose'}
          icon="wallet"
          label={ur ? 'فیس اسٹیٹس' : 'Fee status'}
          value={childFee ? statusLabel(childFee.status, lang) : '—'}
          note={childFee ? formatMonth(childFee.dueDate || childFee.month, lang) : (ur ? 'کوئی چالان نہیں' : 'No invoice on record')}
        >
          <button type="button" className="text-link" onClick={() => setTab('fees')}>
            {ur ? 'تفصیل دیکھیں' : 'View details'} →
          </button>
        </StatTile>
        <StatTile
          tone="blue"
          icon="clock"
          label={ur ? 'حاضری' : 'Attendance'}
          note={
            childMeta.attendancePct == null
              ? (ur ? 'ابھی حاضری کا ریکارڈ نہیں' : 'No attendance recorded yet')
              : `${childMeta.className} · ${sectionLabel(childMeta.sectionKey || childMeta.sectionLabel, lang)}`
          }
        >
          <ProgressRing value={childMeta.attendancePct ?? 0} size={78} label={ur ? 'حاضری' : 'Attendance'} />
        </StatTile>
        <StatTile
          tone="gold"
          icon="award"
          label={ur ? 'تازہ نتیجہ' : 'Latest result'}
          value={childResults[0]?.grade || '—'}
          note={childResults[0]?.subject || (ur ? 'کوئی نتیجہ نہیں' : 'No results yet')}
        />
        <StatTile
          tone="purple"
          icon="book"
          label={ur ? 'باقی ہوم ورک' : 'Homework due'}
          value={pendingHomework}
          note={ur ? 'اس ہفتے کی اسائنمنٹس' : 'Tasks this week'}
        />
      </div>

      {tab === 'overview' && (
        <div className="portal-split wide-left">
          <div>
          <Panel
            eyebrow={ur ? 'تازہ ترین' : 'Latest'}
            title={ur ? 'اسکول اعلانات' : 'School notices'}
            action={
              <button type="button" className="text-link" onClick={() => setTab('notices')}>
                {ur ? 'سب دیکھیں' : 'See all'} →
              </button>
            }
          >
            <div className="portal-list">
              {!notices.length && (
                <p style={{ color: 'var(--muted)', margin: 0 }}>
                  {ur ? 'ابھی کوئی اعلان شائع نہیں ہوا۔' : 'No notices have been published yet.'}
                </p>
              )}
              {notices.slice(0, 3).map((n) => (
                <PortalRow
                  key={n.id}
                  mark={tr(n.title).charAt(0)}
                  title={tr(n.title)}
                  meta={
                    <>
                      <span>{formatDate(n.publishedAt || n.date, lang)}</span>
                      <Badge tone="purple">{tr(n.categoryLabel)}</Badge>
                    </>
                  }
                />
              ))}
            </div>
            <div style={{ marginTop: 16 }}>
              <Button variant="ghost" size="sm" onClick={openMessageModal} disabled={!childMeta.teacherId}>
                <Icon name="mail" size={15} />
                {ur ? 'استاد کو پیغام بھیجیں' : 'Message the class teacher'}
              </Button>
            </div>
          </Panel>

          <Panel
            eyebrow={ur ? 'امتحانی ریکارڈ' : 'Examinations'}
            title={ur ? 'حالیہ نتائج' : 'Recent results'}
            action={<Badge tone="purple">{childMeta.className}</Badge>}
          >
            <div className="portal-list">
              {!childResults.length && (
                <p style={{ color: 'var(--muted)', margin: 0 }}>
                  {ur ? 'ابھی کوئی نتیجہ درج نہیں ہوا۔' : 'No results have been recorded yet.'}
                </p>
              )}
              {childResults.slice(0, 4).map((r) => (
                <PortalRow
                  key={r.id}
                  mark={r.subject.charAt(0)}
                  markTone="gold"
                  title={`${r.subject} — ${termLabel(r.term, lang)}`}
                  meta={<span>{ur ? 'حاصل کردہ' : 'Scored'} {r.marks}/{r.total}</span>}
                  action={<Badge tone="green">{r.grade}</Badge>}
                />
              ))}
            </div>
          </Panel>
          </div>

          <div>
            <Panel
              eyebrow={ur ? 'اس ہفتے' : 'This week'}
              title={ur ? 'ہوم ورک' : 'Homework'}
              action={
                <Badge tone={pendingHomework ? 'amber' : 'green'}>
                  {pendingHomework ? `${pendingHomework} ${ur ? 'باقی' : 'pending'}` : ur ? 'مکمل' : 'All done'}
                </Badge>
              }
            >
              <div className="portal-list">
                {!childHomework.length && (
                  <p style={{ color: 'var(--muted)', margin: 0 }}>
                    {ur ? 'اس جماعت کے لیے کوئی ہوم ورک تفویض نہیں ہوا۔' : 'No homework has been assigned to this class yet.'}
                  </p>
                )}
                {childHomework.slice(0, 4).map((hw) => (
                  <PortalRow
                    key={hw.id}
                    mark={hw.subject.charAt(0)}
                    markTone={hw.status === 'Submitted' ? 'green' : 'gold'}
                    title={`${hw.subject} · ${tr(hw.title)}`}
                    meta={
                      <>
                        <span>{ur ? 'آخری تاریخ' : 'Due'} {formatDate(hw.dueDate || hw.due, lang)}</span>
                        <AttachmentLinks
                          compact
                          attachments={[
                            ...(hw.attachments || []),
                            ...(hw.submissionFile
                              ? [{ id: 'submission', fileName: hw.submissionFile.fileName, downloadUrl: hw.submissionFile.downloadUrl }]
                              : []),
                          ]}
                        />
                      </>
                    }
                    action={
                      <Badge tone={hw.status === 'Submitted' ? 'green' : 'amber'}>{statusLabel(hw.status, lang)}</Badge>
                    }
                  />
                ))}
              </div>
            </Panel>

            <Panel eyebrow={ur ? 'پیش رفت' : 'Progress'} title={ur ? 'درج شدہ نتائج' : 'Recorded results'}>
              {progressItems.length ? (
                <ProgressList items={progressItems} />
              ) : (
                <p style={{ color: 'var(--muted)', margin: 0 }}>
                  {ur ? 'پیش رفت دکھانے کے لیے ابھی کوئی نتیجہ درج نہیں ہوا۔' : 'No results have been recorded yet to show progress.'}
                </p>
              )}
              {progressItems.length > 0 && (
                <div style={{ marginTop: 16 }}>
                  <PortalNote icon="chart" title={ur ? 'ریکارڈ شدہ نمبر' : 'Marks on record'}>
                    {ur
                      ? 'یہ فیصد اسکول کے درج کردہ نتائج کی بنیاد پر ہیں۔'
                      : 'These percentages are calculated from marks entered by school staff.'}
                  </PortalNote>
                </div>
              )}
            </Panel>

            <Panel
              eyebrow={ur ? 'پیغامات' : 'Messages'}
              title={ur ? 'اساتذہ سے رابطہ' : 'Teacher messages'}
              action={<Badge tone="purple">{messages.length}</Badge>}
            >
              <div className="portal-list">
                {!messages.length && (
                  <p style={{ color: 'var(--muted)', margin: 0 }}>
                    {ur ? 'ابھی کوئی پیغام نہیں بھیجا گیا۔' : 'No messages sent yet.'}
                  </p>
                )}
                {messages.slice(0, 4).map((m) => (
                  <PortalRow
                    key={m.id}
                    mark={m.direction === 'sent' ? 'S' : 'R'}
                    markTone={m.direction === 'sent' ? 'blue' : 'green'}
                    title={m.otherName || (ur ? 'کلاس ٹیچر' : 'Class teacher')}
                    meta={
                      <>
                        <span>{formatDate(m.createdAt, lang)}</span>
                        <span>{m.direction === 'sent' ? (m.readAt ? (ur ? 'پڑھا گیا' : 'Read') : (ur ? 'بھیجا گیا' : 'Sent')) : (ur ? 'موصول ہوا' : 'Received')}</span>
                      </>
                    }
                  />
                ))}
              </div>
              {messages.length > 4 && (
                <p style={{ marginTop: 10, color: 'var(--muted)', fontSize: '0.82rem' }}>
                  {ur ? `صرف تازہ ترین 4 پیغامات دکھائے گئے ہیں (کل ${messages.length})۔` : `Showing the latest 4 of ${messages.length} messages.`}
                </p>
              )}
            </Panel>
          </div>
        </div>
      )}

      {tab === 'exams' && (
        <ExamSchedulePanel
          initialExams={data?.exams || []}
          canManage={false}
          heading={ur ? 'امتحانی شیڈول اور ڈیٹ شیٹ' : 'Examination Datesheet'}
        />
      )}

      {tab === 'messages' && (
        <MessagingPanel
          mode="parent"
          initialThreads={data?.threads || []}
          children={children}
        />
      )}

      {tab === 'academics' && (
        <Panel
          eyebrow={ur ? 'امتحانی ریکارڈ' : 'Examinations'}
          title={`${childMeta.name} — ${ur ? 'تفصیلی نتائج' : 'Detailed term results'}`}
          action={<Badge tone="purple">{childMeta.className}</Badge>}
        >
          <div className="portal-stats" style={{ marginTop: 0 }}>
            <StatTile icon="chart" label={ur ? 'اوسط نمبر' : 'Average'} value={`${childMeta.avgMarks || 0}%`} tone="blue" />
            <StatTile icon="award" label={ur ? 'بہترین مضمون' : 'Best subject'} value={childResults[0]?.subject || '—'} tone="gold" />
            <StatTile icon="checkCircle" label={ur ? 'حاضری' : 'Attendance'} value={childMeta.attendancePct == null ? '—' : `${childMeta.attendancePct}%`} tone="green" />
          </div>
          <Table
            columns={[
              { key: 'subject', label: ur ? 'مضمون' : 'Subject' },
              { key: 'term', label: ur ? 'ٹرم' : 'Term', render: (r) => termLabel(r.term, lang) },
              { key: 'marks', label: ur ? 'نمبر' : 'Marks', numeric: true, render: (r) => <span className="num">{r.marks}/{r.total}</span> },
              { key: 'grade', label: ur ? 'گریڈ' : 'Grade', render: (r) => <Badge tone="purple">{r.grade}</Badge> },
            ]}
            rows={childResults}
          />
        </Panel>
      )}

      {tab === 'fees' && (
        <Panel
          eyebrow={ur ? 'مالیات' : 'Finance'}
          title={ur ? 'بچوں کے فیس واؤچرز' : 'Children fee vouchers'}
          action={<Link href="/fees" className="btn btn-sm">{ur ? 'مکمل فیس ڈیسک کھولیں' : 'Open full fee desk'}</Link>}
        >
          <Table
            columns={[
              { key: 'id', label: ur ? 'انوائس' : 'Invoice' },
              { key: 'studentName', label: ur ? 'بچہ' : 'Child' },
              { key: 'month', label: ur ? 'مہینہ' : 'Month', render: (r) => formatMonth(r.dueDate || r.month, lang) },
              { key: 'amount', label: ur ? 'رقم' : 'Amount', numeric: true, render: (r) => <span className="num">{formatMoney(r.amount, lang)}</span> },
              { key: 'status', label: ur ? 'حالت' : 'Status', render: (r) => <Badge tone={r.status === 'Paid' ? 'green' : r.status === 'Overdue' ? 'red' : 'amber'}>{statusLabel(r.status, lang)}</Badge> },
            ]}
            rows={allFees}
          />
          {childFee && childFee.status !== 'Paid' && (
            <div style={{ marginTop: 16 }}>
              <Button onClick={payChallan} disabled={paying}>
                <Icon name="wallet" size={16} /> {paying ? (ur ? 'ادائیگی جاری ہے…' : 'Processing…') : `${ur ? 'ادا کریں' : 'Pay'} ${formatMonth(childFee.dueDate || childFee.month, lang)} ${ur ? 'چالان' : 'challan'}`}
              </Button>
            </div>
          )}
        </Panel>
      )}

      {tab === 'notices' && (
        <Panel
          eyebrow={ur ? 'اعلانات' : 'Announcements'}
          title={ur ? 'اسکول کے اعلانات' : 'School notices'}
        >
          <div className="portal-list">
            {!notices.length && (
              <p style={{ color: 'var(--muted)', margin: 0 }}>
                {ur ? 'ابھی کوئی اعلان شائع نہیں ہوا۔' : 'No notices have been published yet.'}
              </p>
            )}
            {notices.map((n) => (
              <div key={n.id} className="portal-row" style={{ alignItems: 'flex-start' }}>
                <span className="pr-mark gold" aria-hidden="true">{tr(n.categoryLabel).charAt(0)}</span>
                <div className="pr-body">
                  <span className="pr-title">{tr(n.title)}</span>
                  <p style={{ margin: '4px 0 0', color: 'var(--muted)', fontSize: '0.84rem' }}>{tr(n.body)}</p>
                  <span className="pr-meta">{formatDate(n.publishedAt || n.date, lang)}</span>
                </div>
                <Badge tone="purple">{tr(n.categoryLabel)}</Badge>
              </div>
            ))}
          </div>
        </Panel>
      )}

      {tab === 'settings' && (
        <Panel eyebrow={ur ? 'اکاؤنٹ' : 'Account'} title={ur ? 'پروفائل اور ترتیبات' : 'Profile & settings'}>
          <p style={{ color: 'var(--muted)', marginTop: 0 }}>
            {ur
              ? 'اپنا نام، تصویر اور رابطے کی تفصیلات اپنے پروفائل میں تبدیل کریں۔'
              : 'Update your name, photo and contact details from your profile.'}
          </p>
          <Link href="/profile" className="btn">{ur ? 'پروفائل کھولیں' : 'Open profile'} <Icon name="arrowRight" size={15} flipRtl /></Link>
        </Panel>
      )}

      <Modal
        open={msgOpen}
        onClose={() => { setMsgOpen(false); setMsgError(''); }}
        title={ur ? `کلاس ٹیچر کو پیغام${childMeta.teacher ? ` — ${childMeta.teacher}` : ''}` : `Message class teacher${childMeta.teacher ? ` — ${childMeta.teacher}` : ''}`}
      >
        <form onSubmit={sendMessage}>
          <FormField
            label={ur ? `${childMeta.name} (${childMeta.className}) کے بارے میں` : `Regarding ${childMeta.name} (${childMeta.className})`}
            htmlFor="par-msg"
            required
          >
            <Textarea
              id="par-msg"
              rows={4}
              value={msgText}
              onChange={(e) => { setMsgText(e.target.value); if (msgError) setMsgError(''); }}
              placeholder={ur ? 'کلاس ٹیچر کے لیے اپنا سوال لکھیں…' : 'Write your question for the class teacher…'}
              error={msgError}
            />
          </FormField>
          {msgError && <p className="alert red" role="alert">{msgError}</p>}
          <div className="actions-row" style={{ justifyContent: 'flex-end' }}>
            <Button variant="ghost" type="button" onClick={() => { setMsgOpen(false); setMsgError(''); }} disabled={msgSending}>
              {ur ? 'منسوخ' : 'Cancel'}
            </Button>
            <Button type="submit" disabled={msgSending}>
              {msgSending ? (ur ? 'بھیجا جا رہا ہے…' : 'Sending…') : (ur ? 'پیغام بھیجیں' : 'Send Message')}
            </Button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
