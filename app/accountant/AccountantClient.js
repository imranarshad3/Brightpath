'use client';
import { useMemo, useState } from 'react';
import { useApp } from '../../components/AppProvider';
import DashboardLayout from '../../components/DashboardLayout';
import Icon from '../../components/Icons';
import StatCard from '../../components/StatCard';
import {
  Badge,
  Button,
  Card,
  FilterChips,
  FormField,
  Modal,
  ProgressBar,
  SearchBar,
  Select,
  Table,
} from '../../components/ui';

const FEE_STRUCTURE = [
  { id: 'FS-1', section: 'Primary (Play Group – Class 4)', tuition: 7200, lab: 500, lms: 800, total: 8500 },
  { id: 'FS-2', section: 'Middle (Class 5 – Class 8)', tuition: 7800, lab: 800, lms: 900, total: 9500 },
  { id: 'FS-3', section: 'Secondary (Class 9 – Class 10)', tuition: 9400, lab: 1100, lms: 1000, total: 11500 },
];

export default function AccountantClient() {
  const { lang, fees, recordFeePayment, showToast } = useApp();
  const [tab, setTab] = useState('overview');
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedInv, setSelectedInv] = useState(null);
  const [payMethod, setPayMethod] = useState('Bank Transfer');

  const NAV_ITEMS = [
    { key: 'overview', icon: 'home', label: lang === 'ur' ? 'مالیاتی جائزہ' : 'Finance Overview' },
    { key: 'challans', icon: 'wallet', label: lang === 'ur' ? 'فیس چالان' : 'Fee Challans' },
    { key: 'defaulters', icon: 'alertTriangle', label: lang === 'ur' ? 'واجب الادا فہرست' : 'Defaulters' },
    { key: 'ledger', icon: 'fileText', label: lang === 'ur' ? 'ادائیگی ریکارڈ' : 'Receipt Ledger' },
    { key: 'structure', icon: 'chart', label: lang === 'ur' ? 'فیس اسٹرکچر' : 'Fee Structure' },
    { key: 'settings', icon: 'settings', externalHref: '/profile', label: lang === 'ur' ? 'ترتیبات' : 'Settings' },
  ];

  const stats = useMemo(() => {
    const totalBilled = fees.reduce((s, f) => s + f.amount, 0);
    const totalCollected = fees.reduce((s, f) => s + f.paidAmount, 0);
    const pendingSum = totalBilled - totalCollected;
    const rate = totalBilled ? Math.round((totalCollected / totalBilled) * 100) : 0;
    const defaulters = fees.filter((f) => f.status !== 'Paid');
    return { totalBilled, totalCollected, pendingSum, rate, defaulters };
  }, [fees]);

  const filteredChallans = useMemo(() => {
    const q = query.trim().toLowerCase();
    return fees.filter((f) => {
      if (statusFilter !== 'All' && f.status !== statusFilter) return false;
      if (!q) return true;
      return f.studentName.toLowerCase().includes(q) || f.id.toLowerCase().includes(q) || f.className.toLowerCase().includes(q);
    });
  }, [fees, statusFilter, query]);

  const exportCsv = () => {
    const header = 'InvoiceID,Student,Class,Month,Amount,Paid,Status,Date,Method';
    const body = fees.map(
      (f) => `${f.id},"${f.studentName}","${f.className}","${f.month}",${f.amount},${f.paidAmount},${f.status},"${f.date}","${f.method}"`
    );
    const blob = new Blob([[header, ...body].join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'brightpath-fee-ledger.csv';
    a.click();
    URL.revokeObjectURL(url);
    showToast(lang === 'ur' ? 'فیس لیجر CSV ڈاؤن لوڈ ہو گیا!' : 'Exported brightpath-fee-ledger.csv');
  };

  const columns = [
    { key: 'id', label: 'Invoice ID' },
    { key: 'studentName', label: lang === 'ur' ? 'طالب علم' : 'Student' },
    { key: 'className', label: lang === 'ur' ? 'جماعت' : 'Class' },
    { key: 'amount', label: lang === 'ur' ? 'رقم' : 'Amount', numeric: true, render: (r) => <span className="num">Rs. {r.amount.toLocaleString()}</span> },
    {
      key: 'status',
      label: lang === 'ur' ? 'حالت' : 'Status',
      render: (r) => <Badge tone={r.status === 'Paid' ? 'green' : r.status === 'Overdue' ? 'red' : 'amber'}>{r.status}</Badge>,
    },
    { key: 'date', label: lang === 'ur' ? 'تاریخ' : 'Date' },
    {
      key: 'action',
      label: lang === 'ur' ? 'عمل' : 'Action',
      render: (r) =>
        r.status === 'Paid' ? (
          <Badge tone="neutral">{r.method}</Badge>
        ) : (
          <Button size="sm" onClick={() => setSelectedInv(r)}>
            {lang === 'ur' ? 'وصول کریں' : 'Collect Fee'}
          </Button>
        ),
    },
  ];

  return (
    <DashboardLayout
      items={NAV_ITEMS}
      activeKey={tab}
      onSelect={setTab}
      who="Salman Qadir"
      roleLabel={lang === 'ur' ? 'اکاؤنٹنٹ' : 'Senior Accountant'}
      avatarTone="green"
    >
      <div className="dash-header">
        <div>
          <h1>{lang === 'ur' ? 'اکاؤنٹنٹ اور فیس پورٹل' : 'Accountant Portal'}</h1>
          <p>
            {lang === 'ur'
              ? 'فیس وصولی، نادہندگان کی نگرانی، رسیدیں اور ماہانہ مالیاتی رپورٹس'
              : 'Fee collection, defaulters tracking, digital receipts, and campus revenue analytics.'}
          </p>
        </div>
        <div className="actions-row">
          <Button variant="ghost" size="sm" onClick={exportCsv}>
            <Icon name="download" size={16} />
            {lang === 'ur' ? 'CSV ایکسپورٹ' : 'Export Ledger CSV'}
          </Button>
        </div>
      </div>

      <div className="stat-row">
        <StatCard
          label={lang === 'ur' ? 'موصول شدہ فیس' : 'Collected This Month'}
          value={`Rs. ${stats.totalCollected.toLocaleString()}`}
          delta={`${stats.rate}% collected`}
          icon="wallet"
          tile="tile-green"
        />
        <StatCard
          label={lang === 'ur' ? 'واجب الادا رقم' : 'Pending Receivables'}
          value={`Rs. ${stats.pendingSum.toLocaleString()}`}
          delta={`${stats.defaulters.length} open invoices`}
          deltaType={stats.pendingSum > 0 ? 'down' : 'up'}
          icon="clock"
          tile="tile-amber"
        />
        <StatCard
          label={lang === 'ur' ? 'کل بلنگ' : 'Total Monthly Billing'}
          value={`Rs. ${stats.totalBilled.toLocaleString()}`}
          delta="Dec 2026 Cycle"
          icon="chart"
          tile="tile-purple"
        />
        <StatCard
          label={lang === 'ur' ? 'وصولی کی شرح' : 'Collection Rate'}
          value={`${stats.rate}%`}
          delta="Target 95%"
          icon="checkCircle"
          tile="tile-blue"
        />
      </div>

      {tab === 'overview' && (
        <div className="grid grid-2">
          <div>
          <Card>
            <h3>{lang === 'ur' ? 'وصولی ہدف کی پیش رفت' : 'Monthly Collection Target'}</h3>
            <p style={{ marginBottom: 16 }}>
              {lang === 'ur' ? 'پلے گروپ تا جماعت دہم تمام سیکشنز' : 'Combined across PG–4, Middle 5–8, and Secondary 9–10'}
            </p>
            <div className="list-stack">
              <ProgressBar value={stats.rate} label={lang === 'ur' ? 'مجموعی وصولی' : 'Overall Collection Rate'} />
              <ProgressBar value={78} label={lang === 'ur' ? 'پرائمری (پلے گروپ–4)' : 'Primary Section (PG – 4)'} />
              <ProgressBar value={65} label={lang === 'ur' ? 'مڈل (جماعت 5–8)' : 'Middle Section (Class 5 – 8)'} />
              <ProgressBar value={82} label={lang === 'ur' ? 'سیکنڈری (جماعت 9–10)' : 'Secondary Section (Class 9 – 10)'} />
            </div>
          </Card>

          <Card>
            <div className="card-head">
              <h3>{lang === 'ur' ? 'حالیہ رسیدیں' : 'Recent Receipts'}</h3>
              <Button variant="ghost" size="sm" onClick={() => setTab('ledger')}>
                {lang === 'ur' ? 'لیجر دیکھیں' : 'Open Ledger'}
              </Button>
            </div>
            <div className="list-stack">
              {fees.filter((f) => f.status === 'Paid').slice(0, 4).map((f) => (
                <div key={f.id} className="row-item">
                  <div>
                    <strong>{f.studentName}</strong>
                    <small className="num">{f.id} • {f.month}</small>
                  </div>
                  <div className="actions-row">
                    <strong className="num" style={{ color: 'var(--green)' }}>Rs. {f.amount.toLocaleString()}</strong>
                    <Badge tone="green">{lang === 'ur' ? 'ادا شدہ' : 'Paid'}</Badge>
                  </div>
                </div>
              ))}
            </div>
          </Card>
          </div>

          <Card>
            <div className="card-head">
              <h3>{lang === 'ur' ? 'فوری توجہ طلب کھاتے' : 'Priority Pending Challans'}</h3>
              <Button variant="ghost" size="sm" onClick={() => setTab('defaulters')}>
                {lang === 'ur' ? 'سب دیکھیں' : 'View All'}
              </Button>
            </div>
            <div className="list-stack">
              {stats.defaulters.slice(0, 4).map((d) => (
                <div key={d.id} className="row-item">
                  <div>
                    <strong>
                      {d.studentName} ({d.className})
                    </strong>
                    <small className="num">
                      {d.id} • Rs. {d.amount.toLocaleString()} • {d.date}
                    </small>
                  </div>
                  <div className="actions-row">
                    <Badge tone={d.status === 'Overdue' ? 'red' : 'amber'}>{d.status}</Badge>
                    <Button size="sm" onClick={() => setSelectedInv(d)}>
                      {lang === 'ur' ? 'وصول کریں' : 'Collect'}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {tab === 'challans' && (
        <Card>
          <div className="toolbar">
            <SearchBar
              value={query}
              onChange={setQuery}
              placeholder={lang === 'ur' ? 'انوائس یا نام تلاش کریں…' : 'Search invoice or student…'}
            />
            <FilterChips
              items={['All', 'Paid', 'Pending', 'Overdue']}
              active={statusFilter}
              onSelect={setStatusFilter}
            />
          </div>
          <Table columns={columns} rows={filteredChallans} />
        </Card>
      )}

      {tab === 'defaulters' && (
        <Card>
          <div className="card-head">
            <h3>{lang === 'ur' ? 'تاخیر شدہ اور واجب الادا طلبہ' : 'Pending & Overdue Accounts'}</h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={() =>
                showToast(
                  lang === 'ur'
                    ? `${stats.defaulters.length} والدین کو فیس یاددہانی بھیج دی گئی`
                    : `Sent SMS fee reminder to ${stats.defaulters.length} guardians`
                )
              }
            >
              <Icon name="bell" size={16} />
              {lang === 'ur' ? 'سب کو یاددہانی بھیجیں' : 'Send Bulk Reminder'}
            </Button>
          </div>
          <Table columns={columns} rows={stats.defaulters} />
        </Card>
      )}

      {tab === 'ledger' && (
        <Card>
          <h3 style={{ marginBottom: 14 }}>
            {lang === 'ur' ? 'تصدیق شدہ ادائیگی ریکارڈ' : 'Paid Receipt Ledger'}
          </h3>
          <Table
            columns={columns}
            rows={fees.filter((f) => f.status === 'Paid')}
          />
        </Card>
      )}

      {tab === 'structure' && (
        <Card>
          <h3 style={{ marginBottom: 14 }}>
            {lang === 'ur' ? 'سیکشن کے لحاظ سے ماہانہ فیس' : 'Monthly Fee Structure (Session 2026)'}
          </h3>
          <Table
            columns={[
              { key: 'section', label: lang === 'ur' ? 'سیکشن' : 'Academic Section' },
              { key: 'tuition', label: lang === 'ur' ? 'ماہانہ فیس' : 'Tuition Fee', numeric: true, render: (r) => <span className="num">Rs. {r.tuition.toLocaleString()}</span> },
              { key: 'lab', label: lang === 'ur' ? 'لیب / سرگرمی' : 'Lab & Activity', numeric: true, render: (r) => <span className="num">Rs. {r.lab.toLocaleString()}</span> },
              { key: 'lms', label: lang === 'ur' ? 'ایل ایم ایس' : 'Digital LMS', numeric: true, render: (r) => <span className="num">Rs. {r.lms.toLocaleString()}</span> },
              { key: 'total', label: lang === 'ur' ? 'کل ماہانہ' : 'Total Monthly', numeric: true, render: (r) => <strong className="num">Rs. {r.total.toLocaleString()}</strong> },
            ]}
            rows={FEE_STRUCTURE}
          />
        </Card>
      )}

      <Modal
        open={Boolean(selectedInv)}
        onClose={() => setSelectedInv(null)}
        title={lang === 'ur' ? 'فیس ادائیگی درج کریں' : 'Confirm Fee Collection'}
      >
        {selectedInv && (
          <div>
            <p style={{ marginBottom: 12 }}>
              {selectedInv.studentName} ({selectedInv.className}) —{' '}
              <strong className="num">Rs. {selectedInv.amount.toLocaleString()}</strong>
            </p>
            <FormField label={lang === 'ur' ? 'ادائیگی کا ذریعہ' : 'Payment Method'} htmlFor="acc-method">
              <Select id="acc-method" value={payMethod} onChange={(e) => setPayMethod(e.target.value)}>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="JazzCash">JazzCash</option>
                <option value="Easypaisa">Easypaisa</option>
                <option value="Cash Desk">Cash Desk</option>
              </Select>
            </FormField>
            <div className="actions-row" style={{ justifyContent: 'flex-end' }}>
              <Button variant="ghost" onClick={() => setSelectedInv(null)}>
                {lang === 'ur' ? 'منسوخ' : 'Cancel'}
              </Button>
              <Button
                variant="green"
                onClick={() => {
                  recordFeePayment(selectedInv.id, payMethod);
                  showToast(`Invoice ${selectedInv.id} marked Paid (${payMethod})`);
                  setSelectedInv(null);
                }}
              >
                {lang === 'ur' ? 'ادا شدہ نشان زد کریں' : 'Mark Invoice Paid'}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
}
