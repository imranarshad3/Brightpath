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
import { useProfile } from '../../lib/useProfile';

export default function ParentClient({ initialProfile, data }) {
  const { lang, tr, showToast } = useApp();
  const { profile } = useProfile(initialProfile);
  const router = useRouter();
  const children = data?.children || [];
  const [selectedChildId, setSelectedChildId] = useState(children[0]?.id || '');
  const [tab, setTab] = useState('overview');
  const [msgOpen, setMsgOpen] = useState(false);
  const [msgText, setMsgText] = useState('');
  const [paying, setPaying] = useState(false);

  const ur = lang === 'ur';
  const childMeta = children.find((c) => c.id === selectedChildId) || children[0] || null;
  const childResults = childMeta?.results || [];
  const childFee = childMeta?.fees.find((f) => f.status !== 'Paid') || childMeta?.fees[0] || null;
  const childHomework = childMeta?.homework || [];
  const pendingHomework = childMeta?.pendingHomework || 0;
  const allFees = children.flatMap((c) => c.fees);
  const notices = data?.notices || [];
  const guardianName = profile?.full_name || 'Parent';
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
    { key: 'notices', icon: 'bell', label: ur ? 'اسکول اعلانات' : 'School Notices' },
    { key: 'settings', icon: 'settings', externalHref: '/profile', label: ur ? 'ترتیبات' : 'Settings' },
  ];

  const sendMessage = (e) => {
    e.preventDefault();
    if (!msgText.trim()) return;
    setMsgOpen(false);
    setMsgText('');
    showToast(ur ? `${childMeta.teacher} کو پیغام بھیج دیا گیا!` : `Message delivered to ${childMeta.teacher}!`);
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
        eyebrow={ur ? 'والدین پورٹل · سیشن 2026' : 'Parent portal · Session 2026'}
        title={ur ? `خوش آمدید، ${firstName}!` : `Assalam o Alaikum, ${firstName}`}
        subtitle={
          ur
            ? 'اپنے بچے کی تعلیم، حاضری اور فیس کی ہر تفصیل ایک جگہ دیکھیں۔'
            : "A calm, complete view of your child's learning, attendance and fees."
        }
        actions={
          <>
            <Button onClick={() => setMsgOpen(true)}>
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
          value={childFee?.status || 'Paid'}
          note={ur ? 'اگلی تاریخ: جنوری 2027' : 'Next due: Jan 2027'}
        >
          <button type="button" className="text-link" onClick={() => setTab('fees')}>
            {ur ? 'تفصیل دیکھیں' : 'View details'} →
          </button>
        </StatTile>
        <StatTile
          tone="blue"
          icon="clock"
          label={ur ? 'حاضری' : 'Attendance'}
          note={`${childMeta.className} · ${childMeta.sectionLabel}`}
        >
          <ProgressRing value={childMeta.attendancePct} size={78} label="Attendance" />
        </StatTile>
        <StatTile
          tone="gold"
          icon="award"
          label={ur ? 'تازہ نتیجہ' : 'Latest result'}
          value={childResults[0]?.grade || 'A+'}
          note={childResults[0]?.subject || 'Mathematics'}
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
              {notices.slice(0, 3).map((n) => (
                <PortalRow
                  key={n.id}
                  mark={tr(n.title).charAt(0)}
                  title={tr(n.title)}
                  meta={
                    <>
                      <span>{n.date}</span>
                      <Badge tone="purple">{tr(n.categoryLabel)}</Badge>
                    </>
                  }
                />
              ))}
            </div>
            <div style={{ marginTop: 16 }}>
              <Button variant="ghost" size="sm" onClick={() => setMsgOpen(true)}>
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
              {childResults.slice(0, 4).map((r) => (
                <PortalRow
                  key={r.id}
                  mark={r.subject.charAt(0)}
                  markTone="gold"
                  title={`${r.subject} — ${r.term}`}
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
                {childHomework.slice(0, 4).map((hw) => (
                  <PortalRow
                    key={hw.id}
                    mark={hw.subject.charAt(0)}
                    markTone={hw.status === 'Submitted' ? 'green' : 'gold'}
                    title={`${hw.subject} · ${tr(hw.title)}`}
                    meta={<span>{ur ? 'آخری تاریخ' : 'Due'} {hw.due}</span>}
                    action={
                      <Badge tone={hw.status === 'Submitted' ? 'green' : 'amber'}>{hw.status}</Badge>
                    }
                  />
                ))}
              </div>
            </Panel>

            <Panel eyebrow={ur ? 'پیش رفت' : 'Progress'} title={ur ? 'مضامین کی کارکردگی' : 'Subject snapshot'}>
              <ProgressList items={progressItems} />
              <div style={{ marginTop: 16 }}>
                <PortalNote
                  icon="sparkles"
                  title={ur ? 'اچھی کارکردگی جاری رکھیں' : 'A strong term so far'}
                >
                  {ur
                    ? 'ریاضی اور سائنس میں مسلسل بہتری — روزانہ 20 منٹ کی مشق جاری رکھیں۔'
                    : 'Mathematics and Science are trending up — 20 minutes of daily practice keeps it going.'}
                </PortalNote>
              </div>
            </Panel>
          </div>
        </div>
      )}

      {tab === 'academics' && (
        <Panel
          eyebrow={ur ? 'امتحانی ریکارڈ' : 'Examinations'}
          title={`${childMeta.name} — ${ur ? 'تفصیلی نتائج' : 'Detailed term results'}`}
          action={<Badge tone="purple">{childMeta.className}</Badge>}
        >
          <div className="portal-stats" style={{ marginTop: 0 }}>
            <StatTile icon="chart" label={ur ? 'اوسط نمبر' : 'Average'} value={`${childMeta.avgMarks || 0}%`} tone="blue" />
            <StatTile icon="award" label={ur ? 'بہترین مضمون' : 'Best subject'} value={childResults[0]?.subject || 'Maths'} tone="gold" />
            <StatTile icon="checkCircle" label={ur ? 'حاضری' : 'Attendance'} value={`${childMeta.attendancePct}%`} tone="green" />
          </div>
          <Table
            columns={[
              { key: 'subject', label: 'Subject' },
              { key: 'term', label: 'Term' },
              { key: 'marks', label: 'Marks', numeric: true, render: (r) => <span className="num">{r.marks}/{r.total}</span> },
              { key: 'grade', label: 'Grade', render: (r) => <Badge tone="purple">{r.grade}</Badge> },
            ]}
            rows={childResults}
          />
        </Panel>
      )}

      {tab === 'fees' && (
        <Panel
          eyebrow={ur ? 'مالیات' : 'Finance'}
          title={ur ? 'بچوں کے فیس واؤچرز' : 'Children fee vouchers'}
          action={<Link href="/fees" className="btn btn-sm">Open full fee desk</Link>}
        >
          <Table
            columns={[
              { key: 'id', label: 'Invoice' },
              { key: 'studentName', label: 'Child' },
              { key: 'month', label: 'Month' },
              { key: 'amount', label: 'Amount', numeric: true, render: (r) => <span className="num">Rs. {r.amount.toLocaleString()}</span> },
              { key: 'status', label: 'Status', render: (r) => <Badge tone={r.status === 'Paid' ? 'green' : r.status === 'Overdue' ? 'red' : 'amber'}>{r.status}</Badge> },
            ]}
            rows={allFees}
          />
          {childFee && childFee.status !== 'Paid' && (
            <div style={{ marginTop: 16 }}>
              <Button onClick={payChallan} disabled={paying}>
                <Icon name="wallet" size={16} /> {paying ? (ur ? 'ادائیگی جاری ہے…' : 'Processing…') : `${ur ? 'ادا کریں' : 'Pay'} ${childFee.month} ${ur ? 'چالان' : 'challan'}`}
              </Button>
            </div>
          )}
        </Panel>
      )}

      {tab === 'notices' && (
        <Panel
          eyebrow={ur ? 'اعلانات' : 'Announcements'}
          title={ur ? 'سرکاری اسکول اعلانات' : 'Official school notices'}
        >
          <div className="portal-list">
            {notices.map((n) => (
              <div key={n.id} className="portal-row" style={{ alignItems: 'flex-start' }}>
                <span className="pr-mark gold" aria-hidden="true">{tr(n.categoryLabel).charAt(0)}</span>
                <div className="pr-body">
                  <span className="pr-title">{tr(n.title)}</span>
                  <p style={{ margin: '4px 0 0', color: 'var(--muted)', fontSize: '0.84rem' }}>{tr(n.body)}</p>
                  <span className="pr-meta">{n.date}</span>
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
          <Link href="/profile" className="btn">Open profile <Icon name="arrowRight" size={15} flipRtl /></Link>
        </Panel>
      )}

      <Modal open={msgOpen} onClose={() => setMsgOpen(false)} title={`Message ${childMeta.teacher}`}>
        <form onSubmit={sendMessage}>
          <FormField label={`Regarding ${childMeta.name} (${childMeta.className})`} htmlFor="par-msg" required>
            <Textarea
              id="par-msg"
              rows={4}
              value={msgText}
              onChange={(e) => setMsgText(e.target.value)}
              placeholder="Write your question for the class teacher..."
            />
          </FormField>
          <div className="actions-row" style={{ justifyContent: 'flex-end' }}>
            <Button variant="ghost" onClick={() => setMsgOpen(false)}>Cancel</Button>
            <Button type="submit">Send Message</Button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
