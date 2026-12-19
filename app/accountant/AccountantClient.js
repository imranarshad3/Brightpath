'use client';
import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '../../components/AppProvider';
import DashboardLayout from '../../components/DashboardLayout';
import Icon from '../../components/Icons';
import StatCard from '../../components/StatCard';
import BulkCsvPanel from '../../components/BulkCsvPanel';
import { useProfile } from '../../lib/useProfile';
import { formatDate, formatMoney, statusLabel, sectionShortLabel } from '@/lib/format';
import { generateFeeReceiptPdf } from '@/lib/pdf';

function saveBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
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

const EMPTY = [];

export default function AccountantClient({ initialProfile, data }) {
  const { lang, showToast } = useApp();
  const router = useRouter();
  const { profile } = useProfile(initialProfile);
  const fees = data?.fees || EMPTY;
  const receipts = data?.receipts || EMPTY;

  async function recordFeePayment(id, method) {
    const res = await fetch('/api/fees/pay', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ invoiceId: id, paymentMethod: method }),
    });
    if (!res.ok) throw new Error('payment failed');
    router.refresh();
  }
  const [tab, setTab] = useState('overview');
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedInv, setSelectedInv] = useState(null);
  const [payMethod, setPayMethod] = useState('Bank Transfer');
  const [receiptBusyId, setReceiptBusyId] = useState('');

  const NAV_ITEMS = [
    { key: 'overview', icon: 'home', label: lang === 'ur' ? 'مالیاتی جائزہ' : 'Finance Overview' },
    { key: 'challans', icon: 'wallet', label: lang === 'ur' ? 'فیس چالان' : 'Fee Challans' },
    { key: 'defaulters', icon: 'alertTriangle', label: lang === 'ur' ? 'واجب الادا فہرست' : 'Defaulters' },
    { key: 'ledger', icon: 'fileText', label: lang === 'ur' ? 'ادائیگی لیجر' : 'Payment Ledger' },
    { key: 'structure', icon: 'chart', label: lang === 'ur' ? 'فیس اسٹرکچر' : 'Fee Structure' },
    { key: 'bulk', icon: 'fileText', label: lang === 'ur' ? 'بلک CSV' : 'Bulk CSV' },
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
      return (
        f.studentName.toLowerCase().includes(q) ||
        f.invoiceNo.toLowerCase().includes(q) ||
        f.className.toLowerCase().includes(q)
      );
    });
  }, [fees, statusFilter, query]);

  const sectionRates = useMemo(() => {
    return ['Primary', 'Middle', 'Secondary'].map((section) => {
      const rows = fees.filter((f) => f.section === section);
      const billed = rows.reduce((sum, f) => sum + f.amount, 0);
      const collected = rows.reduce((sum, f) => sum + f.paidAmount, 0);
      return {
        section,
        rate: billed ? Math.round((collected / billed) * 100) : 0,
        billed,
        collected,
      };
    });
  }, [fees]);

  const feeStructure = useMemo(() => {
    return ['Primary', 'Middle', 'Secondary'].map((section) => {
      const rows = fees.filter((f) => f.section === section);
      const average = rows.length
        ? Math.round(rows.reduce((sum, f) => sum + f.amount, 0) / rows.length)
        : 0;
      return {
        section,
        invoices: rows.length,
        average,
        collected: rows.reduce((sum, f) => sum + f.paidAmount, 0),
      };
    });
  }, [fees]);

  const downloadCsv = (rows, filename) => {
    const header = 'InvoiceID,Student,Class,Month,Amount,Paid,Status,Date,Method';
    const body = rows.map(
      (f) => `${f.invoiceNo},"${f.studentName}","${f.className}","${f.month}",${f.amount},${f.paidAmount},${f.status},"${f.date}","${f.method}"`
    );
    const blob = new Blob([[header, ...body].join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportCsv = () => {
    downloadCsv(fees, 'brightpath-fee-ledger.csv');
    showToast(lang === 'ur' ? 'فیس لیجر CSV تیار ہے' : 'Fee ledger CSV prepared');
  };

  const exportDefaultersCsv = () => {
    if (!stats.defaulters.length) {
      showToast(lang === 'ur' ? 'کوئی واجب الادا چالان نہیں' : 'No pending invoices to export');
      return;
    }
    downloadCsv(stats.defaulters, 'brightpath-defaulters.csv');
    showToast(lang === 'ur' ? 'واجب الادا فہرست CSV تیار ہے' : 'Defaulters CSV prepared');
  };

  const downloadReceiptPdf = async (receipt) => {
    if (!receipt?.feeId) {
      showToast(lang === 'ur' ? 'رسید کا انوائس لنک دستیاب نہیں' : 'Receipt invoice link is unavailable');
      return;
    }
    setReceiptBusyId(receipt.id);
    try {
      const res = await fetch(`/api/fees/receipt/${encodeURIComponent(receipt.feeId)}`, {
        cache: 'no-store',
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(payload.error || 'receipt_failed');
      const rec = payload.receipt || {};
      const blob = generateFeeReceiptPdf({
        fee: {
          id: receipt.feeId,
          invoiceNo: rec.invoiceNo,
          amount: rec.amount ?? receipt.amount,
          status: rec.status || receipt.status,
          dueDate: rec.dueDate,
          paidAt: rec.paidAt || receipt.paidAt,
          method: rec.method || receipt.method,
        },
        student: {
          id: rec.studentId,
          name: rec.studentName || receipt.studentName,
          className: rec.className || receipt.className,
          section: rec.section,
        },
        payment: payload.payment || {
          method: rec.method || receipt.method,
          reference: rec.reference || receipt.receiptNo,
          paidAt: rec.paidAt || receipt.paidAt,
        },
        school: payload.school || {},
        lang,
      });
      saveBlob(blob, `${rec.invoiceNo || receipt.receiptNo}-receipt.pdf`);
      showToast(
        lang === 'ur'
          ? `${receipt.studentName} کی رسید ڈاؤن لوڈ ہو گئی`
          : `Receipt downloaded for ${receipt.studentName}`
      );
    } catch {
      showToast(lang === 'ur' ? 'رسید تیار نہیں ہو سکی' : 'Receipt could not be generated');
    } finally {
      setReceiptBusyId('');
    }
  };

  const receiptColumns = [
    { key: 'receiptNo', label: lang === 'ur' ? 'رسید' : 'Receipt' },
    { key: 'studentName', label: lang === 'ur' ? 'طالب علم' : 'Student' },
    { key: 'className', label: lang === 'ur' ? 'جماعت' : 'Class' },
    { key: 'amount', label: lang === 'ur' ? 'رقم' : 'Amount', numeric: true, render: (r) => <span className="num">{formatMoney(r.amount, lang)}</span> },
    { key: 'method', label: lang === 'ur' ? 'ذریعہ' : 'Method', render: (r) => statusLabel(r.method, lang) },
    { key: 'date', label: lang === 'ur' ? 'تاریخ' : 'Date', render: (r) => formatDate(r.paidAt || r.date, lang) },
    {
      key: 'receiptPdf',
      label: lang === 'ur' ? 'رسید پی ڈی ایف' : 'Receipt PDF',
      render: (r) => (
        <Button
          size="sm"
          variant="ghost"
          disabled={receiptBusyId === r.id}
          onClick={() => downloadReceiptPdf(r)}
        >
          <Icon name="download" size={14} />
          {receiptBusyId === r.id ? (lang === 'ur' ? '…' : '…') : 'PDF'}
        </Button>
      ),
    },
  ];

  const columns = [
    { key: 'invoiceNo', label: lang === 'ur' ? 'انوائس نمبر' : 'Invoice ID' },
    { key: 'studentName', label: lang === 'ur' ? 'طالب علم' : 'Student' },
    { key: 'className', label: lang === 'ur' ? 'جماعت' : 'Class' },
    { key: 'amount', label: lang === 'ur' ? 'رقم' : 'Amount', numeric: true, render: (r) => <span className="num">{formatMoney(r.amount, lang)}</span> },
    {
      key: 'status',
      label: lang === 'ur' ? 'حالت' : 'Status',
      render: (r) => <Badge tone={r.status === 'Paid' ? 'green' : r.status === 'Overdue' ? 'red' : 'amber'}>{statusLabel(r.status, lang)}</Badge>,
    },
    {
      key: 'date',
      label: lang === 'ur' ? 'تاریخ' : 'Date',
      render: (r) => r.paidAt
        ? formatDate(r.paidAt, lang)
        : `${lang === 'ur' ? 'مقررہ' : 'Due'} ${formatDate(r.dueDate || r.date, lang)}`,
    },
    {
      key: 'action',
      label: lang === 'ur' ? 'عمل' : 'Action',
      render: (r) =>
        r.status === 'Paid' ? (
          <Badge tone="neutral">{statusLabel(r.method, lang)}</Badge>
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
      who={profile?.full_name || 'Accounts'}
      roleLabel={lang === 'ur' ? 'اکاؤنٹنٹ' : 'Accountant'}
      avatarTone="green"
    >
      <div className="dash-header">
        <div>
          <h1>{lang === 'ur' ? 'اکاؤنٹنٹ اور فیس پورٹل' : 'Accountant Portal'}</h1>
          <p>
            {lang === 'ur'
              ? 'فیس وصولی، نادہندگان کی نگرانی، رسیدیں اور ماہانہ مالیاتی رپورٹس'
              : 'Fee collection, defaulters tracking, fee ledger, and campus fee summaries.'}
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
          label={lang === 'ur' ? 'کل وصولی' : 'Total Collected'}
          value={formatMoney(stats.totalCollected, lang)}
          delta={lang === 'ur' ? `${fees.filter((f) => f.status === 'Paid').length} ادا شدہ انوائسز` : `${fees.filter((f) => f.status === 'Paid').length} paid invoices`}
          icon="wallet"
          tile="tile-green"
        />
        <StatCard
          label={lang === 'ur' ? 'واجب الادا رقم' : 'Pending Receivables'}
          value={formatMoney(stats.pendingSum, lang)}
          delta={lang === 'ur' ? `${stats.defaulters.length} کھلے انوائسز` : `${stats.defaulters.length} open invoices`}
          deltaType={stats.pendingSum > 0 ? 'down' : 'up'}
          icon="clock"
          tile="tile-amber"
        />
        <StatCard
          label={lang === 'ur' ? 'کل بلنگ' : 'Total Billed'}
          value={formatMoney(stats.totalBilled, lang)}
          delta={lang === 'ur' ? `${fees.length} انوائسز ریکارڈ پر` : `${fees.length} invoices on record`}
          icon="chart"
          tile="tile-purple"
        />
        <StatCard
          label={lang === 'ur' ? 'وصولی کی شرح' : 'Collection Rate'}
          value={`${stats.rate}%`}
          delta={lang === 'ur' ? 'وصول شدہ ÷ کل بلنگ' : 'Collected ÷ billed'}
          icon="checkCircle"
          tile="tile-blue"
        />
      </div>

      {tab === 'overview' && (
        <div className="grid grid-2">
          <div>
          <Card>
            <h3>{lang === 'ur' ? 'سیکشن کے لحاظ سے وصولی' : 'Collection by Section'}</h3>
            <p style={{ marginBottom: 16 }}>
              {lang === 'ur' ? 'پلے گروپ تا جماعت دہم تمام سیکشنز' : 'Combined across PG–4, Middle 5–8, and Secondary 9–10'}
            </p>
            <div className="list-stack">
              <ProgressBar value={stats.rate} label={lang === 'ur' ? 'مجموعی وصولی' : 'Overall Collection Rate'} />
              {sectionRates.map((s) => (
                <ProgressBar
                  key={s.section}
                  value={s.rate}
                  label={`${sectionShortLabel(s.section, lang)} — ${s.rate}%`}
                />
              ))}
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
              {!receipts.length && (
                <p style={{ color: 'var(--muted)', margin: 0 }}>
                  {lang === 'ur' ? 'ابھی کوئی رسید درج نہیں۔' : 'No receipts recorded yet.'}
                </p>
              )}
              {receipts.slice(0, 4).map((f) => (
                <div key={f.id} className="row-item">
                  <div>
                    <strong>{f.studentName}</strong>
                    <small className="num">{f.receiptNo} • {formatDate(f.paidAt || f.date, lang)}</small>
                  </div>
                  <div className="actions-row">
                    <strong className="num" style={{ color: 'var(--green)' }}>{formatMoney(f.amount, lang)}</strong>
                    <Badge tone="green">{statusLabel(f.method, lang)}</Badge>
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
                      {d.invoiceNo} • {formatMoney(d.amount, lang)} • {formatDate(d.dueDate || d.date, lang)}
                    </small>
                  </div>
                  <div className="actions-row">
                    <Badge tone={d.status === 'Overdue' ? 'red' : 'amber'}>{statusLabel(d.status, lang)}</Badge>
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
              items={[
                { value: 'All', label: lang === 'ur' ? 'سب' : 'All' },
                { value: 'Paid', label: lang === 'ur' ? 'ادا شدہ' : 'Paid' },
                { value: 'Pending', label: lang === 'ur' ? 'واجب الادا' : 'Pending' },
                { value: 'Overdue', label: lang === 'ur' ? 'تاخیر شدہ' : 'Overdue' },
              ]}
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
            <Button variant="ghost" size="sm" onClick={exportDefaultersCsv}>
              <Icon name="download" size={16} />
              {lang === 'ur' ? 'واجب الادا CSV ڈاؤن لوڈ' : 'Export Defaulters CSV'}
            </Button>
          </div>
          <Table columns={columns} rows={stats.defaulters} />
        </Card>
      )}

      {tab === 'ledger' && (
        <Card>
          <h3 style={{ marginBottom: 14 }}>
            {lang === 'ur' ? 'ادائیگیوں کا لیجر' : 'Payment Ledger'}
          </h3>
          <Table columns={receiptColumns} rows={receipts} />
        </Card>
      )}

      {tab === 'structure' && (
        <Card>
          <h3 style={{ marginBottom: 14 }}>
            {lang === 'ur' ? 'سیکشن کے لحاظ سے ماہانہ فیس' : 'Monthly Fee Structure'}
          </h3>
          <Table
            columns={[
              { key: 'section', label: lang === 'ur' ? 'سیکشن' : 'Academic Section', render: (r) => sectionShortLabel(r.section, lang) },
              { key: 'invoices', label: lang === 'ur' ? 'چالان' : 'Invoices', numeric: true },
              { key: 'average', label: lang === 'ur' ? 'اوسط ماہانہ' : 'Average Monthly', numeric: true, render: (r) => <span className="num">{formatMoney(r.average, lang)}</span> },
              { key: 'collected', label: lang === 'ur' ? 'وصول شدہ' : 'Collected', numeric: true, render: (r) => <strong className="num">{formatMoney(r.collected, lang)}</strong> },
            ]}
            rows={feeStructure}
          />
        </Card>
      )}

      {tab === 'bulk' && (
        <BulkCsvPanel types={['fees', 'attendance', 'results']} />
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
              <strong className="num">{formatMoney(selectedInv.amount, lang)}</strong>
            </p>
            <FormField label={lang === 'ur' ? 'ادائیگی کا ذریعہ' : 'Payment Method'} htmlFor="acc-method">
              <Select id="acc-method" value={payMethod} onChange={(e) => setPayMethod(e.target.value)}>
                <option value="Bank Transfer">{lang === 'ur' ? 'بینک ٹرانسفر' : 'Bank Transfer'}</option>
                <option value="JazzCash">{lang === 'ur' ? 'جاز کیش' : 'JazzCash'}</option>
                <option value="Easypaisa">{lang === 'ur' ? 'ایزی پیسہ' : 'Easypaisa'}</option>
                <option value="Cash Desk">{lang === 'ur' ? 'اسکول دفتر میں نقد' : 'Cash Desk'}</option>
              </Select>
            </FormField>
            <div className="actions-row" style={{ justifyContent: 'flex-end' }}>
              <Button variant="ghost" onClick={() => setSelectedInv(null)}>
                {lang === 'ur' ? 'منسوخ' : 'Cancel'}
              </Button>
              <Button
                variant="green"
                onClick={async () => {
                  try {
                    await recordFeePayment(selectedInv.id, payMethod);
                    showToast(lang === 'ur'
                      ? `انوائس ${selectedInv.invoiceNo} ادا شدہ نشان زد ہو گیا (${statusLabel(payMethod, lang)})`
                      : `Invoice ${selectedInv.invoiceNo} marked Paid (${payMethod})`);
                    setSelectedInv(null);
                  } catch {
                    showToast(lang === 'ur' ? 'انوائس ادا شدہ نشان زد نہیں ہو سکا' : 'Could not mark the invoice paid');
                  }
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
