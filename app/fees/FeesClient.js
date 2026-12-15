'use client';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '../../components/AppProvider';
import Icon from '../../components/Icons';
import StatCard from '../../components/StatCard';
import { Badge, Button, Card, FilterChips, FormField, Modal, SearchBar, Select, Table } from '../../components/ui';

export default function FeesClient({ initialFees = [] }) {
  const { lang, showToast } = useApp();
  const router = useRouter();
  const fees = initialFees;
  const [filter, setFilter] = useState('All');
  const [query, setQuery] = useState('');
  const [payInvoice, setPayInvoice] = useState(null);
  const [receiptInvoice, setReceiptInvoice] = useState(null);
  const [method, setMethod] = useState('JazzCash');

  async function recordFeePayment(id, paymentMethod) {
    const res = await fetch('/api/fees/pay', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ invoiceId: id, paymentMethod }),
    });
    if (!res.ok) throw new Error('payment failed');
    setPayInvoice(null);
    router.refresh();
  }

  const totals = useMemo(() => {
    const collected = fees.reduce((sum, f) => sum + f.paidAmount, 0);
    const pending = fees
      .filter((f) => f.status !== 'Paid')
      .reduce((sum, f) => sum + (f.amount - f.paidAmount), 0);
    const overdueCount = fees.filter((f) => f.status === 'Overdue').length;
    return { collected, pending, overdueCount };
  }, [fees]);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return fees.filter((f) => {
      if (filter !== 'All' && f.status !== filter) return false;
      if (!q) return true;
      return (
        f.studentName.toLowerCase().includes(q) ||
        f.invoiceNo.toLowerCase().includes(q) ||
        f.className.toLowerCase().includes(q)
      );
    });
  }, [fees, filter, query]);

  const FILTER_ITEMS = [
    { value: 'All', label: lang === 'ur' ? 'سب' : 'All' },
    { value: 'Paid', label: lang === 'ur' ? 'ادا شدہ' : 'Paid' },
    { value: 'Pending', label: lang === 'ur' ? 'واجب الادا' : 'Pending' },
    { value: 'Overdue', label: lang === 'ur' ? 'تاخیر شدہ' : 'Overdue' },
  ];

  const downloadReceipt = (inv) => {
    const text = [
      'BRIGHTPATH SCHOOL & LMS — FEE RECEIPT',
      `Invoice: ${inv.invoiceNo}`,
      `Student: ${inv.studentName} (${inv.className})`,
      `Billing Month: ${inv.month}`,
      `Amount Paid: Rs. ${inv.amount.toLocaleString()}`,
      `Payment Method: ${inv.method}`,
      `Date: ${inv.date}`,
      `Status: ${inv.status}`,
    ].join('\n');
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${inv.invoiceNo}-receipt.txt`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(lang === 'ur' ? 'فیس رسید ڈاؤن لوڈ ہو گئی!' : `Downloaded receipt ${inv.invoiceNo}`);
  };

  const columns = [
    { key: 'invoiceNo', label: lang === 'ur' ? 'رسید نمبر' : 'Invoice ID' },
    { key: 'studentName', label: lang === 'ur' ? 'طالب علم' : 'Student' },
    { key: 'className', label: lang === 'ur' ? 'جماعت' : 'Class' },
    { key: 'month', label: lang === 'ur' ? 'مہینہ' : 'Month' },
    {
      key: 'amount',
      label: lang === 'ur' ? 'رقم' : 'Amount',
      numeric: true,
      render: (r) => <span className="num">Rs. {r.amount.toLocaleString()}</span>,
    },
    {
      key: 'status',
      label: lang === 'ur' ? 'حالت' : 'Status',
      render: (r) => (
        <Badge tone={r.status === 'Paid' ? 'green' : r.status === 'Overdue' ? 'red' : 'amber'}>
          {r.status}
        </Badge>
      ),
    },
    {
      key: 'actions',
      label: lang === 'ur' ? 'عمل' : 'Action',
      render: (r) =>
        r.status === 'Paid' ? (
          <Button variant="ghost" size="sm" onClick={() => setReceiptInvoice(r)}>
            <Icon name="fileText" size={14} /> {lang === 'ur' ? 'رسید' : 'Receipt'}
          </Button>
        ) : (
          <Button size="sm" onClick={() => setPayInvoice(r)}>
            <Icon name="wallet" size={14} /> {lang === 'ur' ? 'ادائیگی کریں' : 'Pay Now'}
          </Button>
        ),
    },
  ];

  return (
    <div className="container page">
      <div className="page-head">
        <span className="eyebrow">{lang === 'ur' ? 'فیس مینجمنٹ' : 'Tuition & Billing'}</span>
        <h1>{lang === 'ur' ? 'فیس اور چالان اسٹیٹس' : 'Fees & Challan Status'}</h1>
        <p>
          {lang === 'ur'
            ? 'ماہانہ فیس واؤچر دیکھیں، آن لائن ادائیگی کریں اور رسید ڈاؤن لوڈ کریں۔'
            : 'View monthly fee vouchers, complete digital payments, and download official school receipts.'}
        </p>
      </div>

      <div className="grid grid-3" style={{ marginBottom: 24 }}>
        <StatCard
          label={lang === 'ur' ? 'موصول شدہ فیس' : 'Total Collected'}
          value={`Rs. ${totals.collected.toLocaleString()}`}
          delta="Verified Ledger"
          icon="checkCircle"
          tile="tile-green"
        />
        <StatCard
          label={lang === 'ur' ? 'واجب الادا رقم' : 'Outstanding Dues'}
          value={`Rs. ${totals.pending.toLocaleString()}`}
          delta="Due Dec 10"
          deltaType={totals.pending > 0 ? 'down' : 'up'}
          icon="wallet"
          tile="tile-amber"
        />
        <StatCard
          label={lang === 'ur' ? 'تاخیر شدہ چالان' : 'Overdue Accounts'}
          value={totals.overdueCount}
          delta="Need follow-up"
          deltaType={totals.overdueCount > 0 ? 'down' : 'up'}
          icon="alertTriangle"
          tile="tile-red"
        />
      </div>

      <Card style={{ marginBottom: 24 }}>
        <div className="toolbar">
          <SearchBar
            value={query}
            onChange={setQuery}
            placeholder={lang === 'ur' ? 'طالب علم یا انوائس تلاش کریں…' : 'Search student, class, invoice…'}
          />
          <FilterChips items={FILTER_ITEMS} active={filter} onSelect={setFilter} />
        </div>
        <Table columns={columns} rows={rows} />
      </Card>

      <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14 }}>
        <div>
          <h3>{lang === 'ur' ? 'اکاؤنٹنٹ پورٹل درکار ہے؟' : 'Managing Campus Collections?'}</h3>
          <p>
            {lang === 'ur'
              ? 'مکمل مالیاتی لیجر، نادہندگان کی فہرست اور ماہانہ خلاصہ اکاؤنٹنٹ پورٹل میں دیکھیں۔'
              : 'Open the dedicated Accountant Portal for defaulters follow-up, CSV ledger export, and fee structure.'}
          </p>
        </div>
        <Link href="/accountant" className="btn">
          <Icon name="wallet" size={16} />
          {lang === 'ur' ? 'اکاؤنٹنٹ پورٹل' : 'Open Accountant Portal'}
        </Link>
      </div>

      <Modal
        open={Boolean(payInvoice)}
        onClose={() => setPayInvoice(null)}
        title={lang === 'ur' ? 'فیس ادائیگی کی تصدیق' : 'Record Fee Payment'}
      >
        {payInvoice && (
          <div>
            <div className="receipt-box" style={{ marginBottom: 16 }}>
              <div className="receipt-row">
                <span>{lang === 'ur' ? 'انوائس' : 'Invoice'}</span>
                <strong>{payInvoice.invoiceNo}</strong>
              </div>
              <div className="receipt-row">
                <span>{lang === 'ur' ? 'طالب علم' : 'Student'}</span>
                <strong>
                  {payInvoice.studentName} ({payInvoice.className})
                </strong>
              </div>
              <div className="receipt-row">
                <span>{lang === 'ur' ? 'کل رقم' : 'Payable Amount'}</span>
                <strong className="num">Rs. {payInvoice.amount.toLocaleString()}</strong>
              </div>
            </div>
            <FormField label={lang === 'ur' ? 'ادائیگی کا طریقہ' : 'Payment Method'} htmlFor="pay-method">
              <Select id="pay-method" value={method} onChange={(e) => setMethod(e.target.value)}>
                <option value="JazzCash">JazzCash</option>
                <option value="Easypaisa">Easypaisa</option>
                <option value="Bank Transfer">Bank Transfer (HBL)</option>
                <option value="Cash Desk">Cash at School Office</option>
              </Select>
            </FormField>
            <div className="actions-row" style={{ justifyContent: 'flex-end' }}>
              <Button variant="ghost" onClick={() => setPayInvoice(null)}>
                {lang === 'ur' ? 'منسوخ' : 'Cancel'}
              </Button>
              <Button
                variant="green"
                onClick={async () => {
                  try {
                    await recordFeePayment(payInvoice.id, method);
                    showToast(
                      lang === 'ur'
                        ? `${payInvoice.studentName} کی فیس ادا ہو گئی!`
                        : `Payment recorded for ${payInvoice.studentName} via ${method}`
                    );
                  } catch {
                    showToast(lang === 'ur' ? 'ادائیگی مکمل نہیں ہو سکی' : 'Payment could not be completed');
                  }
                }}
              >
                <Icon name="check" size={16} />
                {lang === 'ur' ? 'ادائیگی مکمل کریں' : 'Confirm Payment'}
              </Button>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={Boolean(receiptInvoice)}
        onClose={() => setReceiptInvoice(null)}
        title={lang === 'ur' ? 'فیس رسید' : 'Official Fee Receipt'}
      >
        {receiptInvoice && (
          <div>
            <div className="receipt-box">
              <div className="receipt-row">
                <span>{lang === 'ur' ? 'انوائس نمبر' : 'Receipt No.'}</span>
                <strong className="num">{receiptInvoice.invoiceNo}</strong>
              </div>
              <div className="receipt-row">
                <span>{lang === 'ur' ? 'طالب علم' : 'Student'}</span>
                <strong>{receiptInvoice.studentName}</strong>
              </div>
              <div className="receipt-row">
                <span>{lang === 'ur' ? 'جماعت' : 'Class'}</span>
                <strong>{receiptInvoice.className}</strong>
              </div>
              <div className="receipt-row">
                <span>{lang === 'ur' ? 'مہینہ' : 'Month'}</span>
                <strong>{receiptInvoice.month}</strong>
              </div>
              <div className="receipt-row">
                <span>{lang === 'ur' ? 'طریقہ' : 'Method'}</span>
                <strong>{receiptInvoice.method}</strong>
              </div>
              <div className="receipt-row">
                <span>{lang === 'ur' ? 'ادا شدہ رقم' : 'Amount Paid'}</span>
                <strong className="num">Rs. {receiptInvoice.amount.toLocaleString()}</strong>
              </div>
            </div>
            <div className="actions-row" style={{ justifyContent: 'flex-end', marginTop: 16 }}>
              <Button variant="ghost" onClick={() => window.print()}>
                {lang === 'ur' ? 'پرنٹ' : 'Print'}
              </Button>
              <Button onClick={() => downloadReceipt(receiptInvoice)}>
                <Icon name="download" size={16} />
                {lang === 'ur' ? 'رسید ڈاؤن لوڈ' : 'Download Receipt'}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
