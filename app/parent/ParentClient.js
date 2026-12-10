'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useApp } from '../../components/AppProvider';
import DashboardLayout from '../../components/DashboardLayout';
import Icon from '../../components/Icons';
import { ParentAvatar } from '../../components/Illustrations';
import {
  Badge,
  Button,
  Card,
  FilterChips,
  FormField,
  Modal,
  ProgressRing,
  Table,
  Textarea,
} from '../../components/ui';

const CHILDREN = [
  { id: 'STU-1001', name: 'Ali Raza', className: 'Class 4-A', section: 'Primary', sectionLabel: 'Primary (PG – Class 4)', invoiceId: 'INV-2026-01', teacher: 'Ms. Hina Tariq' },
  { id: 'STU-1004', name: 'Sara Khan', className: 'Class 7-A', section: 'Middle', sectionLabel: 'Middle (Class 5 – 8)', invoiceId: 'INV-2026-02', teacher: 'Mr. Bilal Mahmood' },
  { id: 'STU-1007', name: 'Ahmed Raza', className: 'Class 10-A', section: 'Secondary', sectionLabel: 'Secondary (Class 9 – 10)', invoiceId: 'INV-2026-03', teacher: 'Prof. Tariq Jamil' },
];

export default function ParentClient() {
  const { lang, tr, students, fees, recordFeePayment, results, homework, notices, showToast } = useApp();
  const [selectedChildId, setSelectedChildId] = useState('STU-1001');
  const [tab, setTab] = useState('overview');
  const [msgOpen, setMsgOpen] = useState(false);
  const [msgText, setMsgText] = useState('');

  const childMeta = CHILDREN.find((c) => c.id === selectedChildId) || CHILDREN[0];
  const studentRec = students.find((s) => s.id === selectedChildId) || { attendancePct: 94, avgMarks: 91 };
  const childFee = fees.find((f) => f.studentName === childMeta.name) || fees[0];
  const childResults = results.filter((r) => r.studentName === childMeta.name);
  const childHomework = homework.filter((h) => h.section === childMeta.section);

  const NAV_ITEMS = [
    { key: 'overview', icon: 'home', label: lang === 'ur' ? 'والدین ڈیش بورڈ' : 'Parent Home' },
    { key: 'academics', icon: 'chart', label: lang === 'ur' ? 'نتائج اور حاضری' : 'Progress & Marks' },
    { key: 'fees', icon: 'wallet', label: lang === 'ur' ? 'فیس و چالان' : 'Fees & Challans' },
    { key: 'notices', icon: 'bell', label: lang === 'ur' ? 'اسکول اعلانات' : 'School Notices' },
    { key: 'settings', icon: 'settings', externalHref: '/profile', label: lang === 'ur' ? 'ترتیبات' : 'Settings' },
  ];

  const sendMessage = (e) => {
    e.preventDefault();
    if (!msgText.trim()) return;
    setMsgOpen(false);
    setMsgText('');
    showToast(
      lang === 'ur'
        ? `${childMeta.teacher} کو پیغام بھیج دیا گیا!`
        : `Message delivered to ${childMeta.teacher}!`
    );
  };

  return (
    <DashboardLayout
      items={NAV_ITEMS}
      activeKey={tab}
      onSelect={setTab}
      who="Rashid Raza"
      roleLabel={lang === 'ur' ? 'سرپرست / والدین' : 'Parent Account'}
      avatarTone="blue"
    >
      <div className="dash-hero">
        <h1>{lang === 'ur' ? 'خوش آمدید، والدین!' : 'Welcome, Parent!'}</h1>
        <p>{lang === 'ur' ? 'اپنے بچے کی پیش رفت سے جڑے رہیں۔' : "Stay connected with your child's progress."}</p>
        <FilterChips
          items={CHILDREN.map((c) => ({ value: c.id, label: c.name.split(' ')[0] }))}
          active={selectedChildId}
          onSelect={setSelectedChildId}
          ariaLabel="Select child profile"
        />
        <div className="hero-family" aria-hidden="true">
          <ParentAvatar variant={1} />
          <ParentAvatar variant={0} />
        </div>
      </div>

      <div className="grid grid-3" style={{ marginBottom: 20 }}>
        <Card className="mini-stat">
          <small>{lang === 'ur' ? 'فیس اسٹیٹس' : 'Fee Status'}</small>
          <b className={childFee?.status === 'Paid' ? 'up' : 'down'}>
            <Icon name={childFee?.status === 'Paid' ? 'checkCircle' : 'alertTriangle'} size={22} /> {childFee?.status || 'Paid'}
          </b>
          <span>{lang === 'ur' ? 'اگلی تاریخ: جنوری 2027' : 'Next Due: Jan 2027'}</span>
          <button type="button" className="text-link" onClick={() => setTab('fees')}>
            {lang === 'ur' ? 'تفصیل دیکھیں' : 'View Details'} →
          </button>
        </Card>
        <Card className="mini-stat">
          <small>{lang === 'ur' ? 'حاضری' : 'Attendance'}</small>
          <ProgressRing value={studentRec.attendancePct} size={84} label="Attendance" />
        </Card>
        <Card className="mini-stat">
          <small>{lang === 'ur' ? 'تازہ نتیجہ' : 'Latest Result'}</small>
          <b><Icon name="award" size={24} /> {childResults[0]?.grade || 'A+'}</b>
          <span>{childResults[0]?.subject || 'Maths'}</span>
        </Card>
      </div>

      {tab === 'overview' && (
        <div className="grid grid-2">
          <Card>
            <div className="card-head">
              <h3>{lang === 'ur' ? 'اعلانات' : 'Notices'}</h3>
              <button type="button" className="text-link" onClick={() => setTab('notices')}>
                {lang === 'ur' ? 'سب دیکھیں' : 'See All'} →
              </button>
            </div>
            <div className="list-stack">
              {notices.slice(0, 3).map((n) => (
                <div key={n.id} className="row-item">
                  <div>
                    <strong>{tr(n.title)}</strong>
                    <small>{n.date}</small>
                  </div>
                </div>
              ))}
            </div>
            <Button size="sm" style={{ marginTop: 14 }} onClick={() => setMsgOpen(true)}>
              <Icon name="mail" size={16} />
              {lang === 'ur' ? 'استاد کو پیغام' : 'Message Teacher'}
            </Button>
          </Card>

          <Card>
            <div className="card-head">
              <h3>{lang === 'ur' ? 'فیس چالان اور ہوم ورک' : 'Fee Status & Homework'}</h3>
              {childFee && (
                <Badge tone={childFee.status === 'Paid' ? 'green' : 'amber'}>{childFee.status}</Badge>
              )}
            </div>
            {childFee && (
              <div className="row-item" style={{ marginBottom: 14 }}>
                <div>
                  <strong>{childFee.month} ({childFee.id})</strong>
                  <small className="num">Rs. {childFee.amount.toLocaleString()} • {childFee.date}</small>
                </div>
                {childFee.status === 'Paid' ? (
                  <Link href="/fees" className="btn btn-ghost btn-sm">Receipt</Link>
                ) : (
                  <Button
                    size="sm"
                    onClick={() => {
                      recordFeePayment(childFee.id, 'Parent Portal');
                      showToast(`Fee Paid for ${childMeta.name}`);
                    }}
                  >
                    Pay Now
                  </Button>
                )}
              </div>
            )}
            <div className="list-stack">
              {childHomework.map((hw) => (
                <div key={hw.id} className="row-item">
                  <div>
                    <strong>{hw.subject}</strong>
                    <small>{tr(hw.title)}</small>
                  </div>
                  <Badge tone={hw.status === 'Submitted' ? 'green' : 'amber'}>{hw.status}</Badge>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {tab === 'academics' && (
        <Card>
          <h3 style={{ marginBottom: 14 }}>{childMeta.name} — {lang === 'ur' ? 'تفصیلی امتحانی ریکارڈ' : 'Detailed Term Results'}</h3>
          <Table
            columns={[
              { key: 'subject', label: 'Subject' },
              { key: 'term', label: 'Term' },
              { key: 'marks', label: 'Marks', numeric: true, render: (r) => <span className="num">{r.marks}/{r.total}</span> },
              { key: 'grade', label: 'Grade', render: (r) => <Badge tone="purple">{r.grade}</Badge> },
            ]}
            rows={childResults}
          />
        </Card>
      )}

      {tab === 'fees' && (
        <Card>
          <div className="card-head">
            <h3>{lang === 'ur' ? 'فیس ریکارڈ' : 'Children Fee Vouchers'}</h3>
            <Link href="/fees" className="btn btn-sm">Open Full Fee Desk</Link>
          </div>
          <Table
            columns={[
              { key: 'id', label: 'Invoice' },
              { key: 'studentName', label: 'Child' },
              { key: 'month', label: 'Month' },
              { key: 'amount', label: 'Amount', numeric: true, render: (r) => <span className="num">Rs. {r.amount.toLocaleString()}</span> },
              { key: 'status', label: 'Status', render: (r) => <Badge tone={r.status === 'Paid' ? 'green' : r.status === 'Overdue' ? 'red' : 'amber'}>{r.status}</Badge> },
            ]}
            rows={fees.filter((f) => CHILDREN.some((c) => c.name === f.studentName))}
          />
        </Card>
      )}

      {tab === 'notices' && (
        <Card>
          <h3 style={{ marginBottom: 14 }}>{lang === 'ur' ? 'اسکول اعلانات' : 'Official School Notices'}</h3>
          <div className="list-stack">
            {notices.map((n) => (
              <div key={n.id} className="notice">
                <div>
                  <strong>{tr(n.title)}</strong>
                  <p style={{ fontSize: '0.88rem', marginTop: 4 }}>{tr(n.body)}</p>
                  <small>{n.date}</small>
                </div>
                <Badge tone="purple">{tr(n.categoryLabel)}</Badge>
              </div>
            ))}
          </div>
        </Card>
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
