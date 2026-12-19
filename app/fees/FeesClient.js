'use client';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '../../components/AppProvider';
import Icon from '../../components/Icons';
import StatCard from '../../components/StatCard';
import { Badge, Button, Card, FilterChips, FormField, Modal, SearchBar, Select, Table } from '../../components/ui';
import { formatDate, formatMonth, formatMoney, statusLabel } from '@/lib/format';
import { generateFeeReceiptPdf } from '@/lib/pdf';

function saveBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function FeesClient({ initialFees = [], canRecordPayments = false }) {
  const { lang, showToast } = useApp();
  const router = useRouter();
  const fees = initialFees;
  const [filter, setFilter] = useState('All');
  const [query, setQuery] = useState('');
  const [payInvoice, setPayInvoice] = useState(null);
  const [receiptInvoice, setReceiptInvoice] = useState(null);
  const [method, setMethod] = useState('JazzCash');
  const [onlineConfig, setOnlineConfig] = useState(null);
  const [onlineBusy, setOnlineBusy] = useState(false);
  const [onlineNote, setOnlineNote] = useState('');
  const [receiptBusy, setReceiptBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch('/api/fees/checkout', { cache: 'no-store' });
        if (!res.ok) throw new Error('config_failed');
        const payload = await res.json();
        if (!cancelled) {
          setOnlineConfig({
            configured: Boolean(payload.configured),
            provider: payload.provider || 'stripe',
          });
        }
      } catch {
        if (!cancelled) setOnlineConfig({ configured: false, provider: 'stripe', unavailable: true });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const paymentState = params.get('payment');
    const sessionId = params.get('session_id');
    if (paymentState === 'cancelled') {
      setOnlineNote(
        lang === 'ur'
          ? 'آن لائن ادائیگی منسوخ کر دی گئی۔ چالان ابھی واجب الادا ہے۔'
          : 'Online checkout was cancelled. The invoice is still unpaid.'
      );
      router.replace('/fees');
      return;
    }
    if (paymentState === 'success' && sessionId) {
      setOnlineBusy(true);
      (async () => {
        try {
          const res = await fetch('/api/fees/checkout/confirm', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ sessionId }),
          });
          const payload = await res.json().catch(() => ({}));
          if (!res.ok) throw new Error(payload.error || 'confirm_failed');
          if (payload.status === 'Completed') {
            showToast(lang === 'ur' ? 'آن لائن ادائیگی کی تصدیق ہو گئی' : 'Online payment confirmed and receipt recorded');
            router.refresh();
          } else {
            setOnlineNote(
              lang === 'ur'
                ? `ادائیگی کی تصدیق ابھی مکمل نہیں (${payload.status || 'Pending'})۔`
                : `Payment confirmation is still ${payload.status || 'Pending'}.`
            );
          }
        } catch {
          setOnlineNote(
            lang === 'ur'
              ? 'آن لائن ادائیگی کی تصدیق نہیں ہو سکی۔ دوبارہ کوشش کریں یا اسکول دفتر سے رابطہ کریں۔'
              : 'Online payment could not be confirmed. Try again or contact the school office.'
          );
        } finally {
          setOnlineBusy(false);
          router.replace('/fees');
        }
      })();
    }
    // Run once on redirect return; lang is used only for toast text.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function startOnlineCheckout(invoice) {
    setOnlineBusy(true);
    setOnlineNote('');
    try {
      const res = await fetch('/api/fees/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ invoiceId: invoice.id }),
      });
      const payload = await res.json().catch(() => ({}));
      if (res.status === 503 || payload.error === 'gateway_not_configured') {
        setOnlineConfig({ configured: false, provider: 'stripe' });
        setOnlineNote(
          lang === 'ur'
            ? 'آن لائن کارڈ گیٹ وے اس ڈیپلائمنٹ پر فعال نہیں۔'
            : 'Online card payments are not enabled on this deployment.'
        );
        return;
      }
      if (!res.ok || !payload.checkoutUrl) {
        throw new Error(payload.error || 'checkout_failed');
      }
      window.location.assign(payload.checkoutUrl);
    } catch {
      setOnlineNote(
        lang === 'ur'
          ? 'آن لائن چیک آؤٹ شروع نہیں ہو سکا۔'
          : 'Online checkout could not be started.'
      );
    } finally {
      setOnlineBusy(false);
    }
  }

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

  const downloadReceipt = async (inv) => {
    if (!inv?.id) return;
    setReceiptBusy(true);
    try {
      const res = await fetch(`/api/fees/receipt/${encodeURIComponent(inv.id)}`, {
        cache: 'no-store',
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(payload.error || 'receipt_failed');
      const receipt = payload.receipt || {};
      const blob = generateFeeReceiptPdf({
        fee: {
          id: inv.id,
          invoiceNo: receipt.invoiceNo || inv.invoiceNo,
          amount: receipt.amount ?? inv.amount,
          status: receipt.status || inv.status,
          dueDate: receipt.dueDate || inv.dueDate,
          paidAt: receipt.paidAt || inv.paidAt,
          method: receipt.method || inv.method,
        },
        student: {
          id: receipt.studentId || inv.studentId,
          name: receipt.studentName || inv.studentName,
          className: receipt.className || inv.className,
          section: receipt.section || inv.section,
        },
        payment: payload.payment || {
          method: receipt.method || inv.method,
          reference: receipt.reference,
          paidAt: receipt.paidAt || inv.paidAt,
        },
        school: payload.school || {},
        lang,
      });
      saveBlob(blob, `${receipt.invoiceNo || inv.invoiceNo || 'fee'}-receipt.pdf`);
      showToast(
        lang === 'ur'
          ? `${receipt.invoiceNo || inv.invoiceNo} کی برانڈڈ رسید ڈاؤن لوڈ ہو گئی`
          : `Branded receipt downloaded for ${receipt.invoiceNo || inv.invoiceNo}`
      );
    } catch {
      showToast(
        lang === 'ur'
          ? 'رسید تیار نہیں ہو سکی۔ دوبارہ کوشش کریں۔'
          : 'Receipt could not be generated. Please try again.'
      );
    } finally {
      setReceiptBusy(false);
    }
  };

  const columns = [
    { key: 'invoiceNo', label: lang === 'ur' ? 'رسید نمبر' : 'Invoice ID' },
    { key: 'studentName', label: lang === 'ur' ? 'طالب علم' : 'Student' },
    { key: 'className', label: lang === 'ur' ? 'جماعت' : 'Class' },
    {
      key: 'month',
      label: lang === 'ur' ? 'مہینہ' : 'Month',
      render: (r) => formatMonth(r.dueDate || r.month, lang),
    },
    {
      key: 'amount',
      label: lang === 'ur' ? 'رقم' : 'Amount',
      numeric: true,
      render: (r) => <span className="num">{formatMoney(r.amount, lang)}</span>,
    },
    {
      key: 'status',
      label: lang === 'ur' ? 'حالت' : 'Status',
      render: (r) => (
        <Badge tone={r.status === 'Paid' ? 'green' : r.status === 'Overdue' ? 'red' : 'amber'}>
          {statusLabel(r.status, lang)}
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
        ) : canRecordPayments ? (
          <Button size="sm" onClick={() => setPayInvoice(r)}>
            <Icon name="wallet" size={14} /> {lang === 'ur' ? 'ادائیگی درج کریں' : 'Record Payment'}
          </Button>
        ) : (
          <Button
            size="sm"
            disabled={onlineBusy}
            onClick={() => startOnlineCheckout(r)}
          >
            <Icon name="wallet" size={14} />
            {onlineBusy
              ? lang === 'ur' ? 'شروع ہو رہا ہے…' : 'Starting…'
              : onlineConfig?.configured
                ? lang === 'ur' ? 'آن لائن ادا کریں' : 'Pay Online'
                : lang === 'ur' ? 'آن لائن ادائیگی' : 'Online Payment'}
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
            ? 'ماہانہ فیس چالان دیکھیں، اسکول لیجر میں ادائیگی درج کریں اور ادائیگی کا خلاصہ ڈاؤن لوڈ کریں۔'
            : 'View monthly fee vouchers, record payments in the school ledger, and download a payment summary.'}
        </p>
      </div>

      <div className="grid grid-3" style={{ marginBottom: 24 }}>
        <StatCard
          label={lang === 'ur' ? 'موصول شدہ فیس' : 'Total Collected'}
          value={formatMoney(totals.collected, lang)}
          delta={lang === 'ur' ? 'لیجر میں درج' : 'Recorded on ledger'}
          icon="checkCircle"
          tile="tile-green"
        />
        <StatCard
          label={lang === 'ur' ? 'واجب الادا رقم' : 'Outstanding Dues'}
          value={formatMoney(totals.pending, lang)}
          delta={lang === 'ur' ? 'غیر ادا شدہ چالان' : 'Unpaid invoices'}
          deltaType={totals.pending > 0 ? 'down' : 'up'}
          icon="wallet"
          tile="tile-amber"
        />
        <StatCard
          label={lang === 'ur' ? 'تاخیر شدہ چالان' : 'Overdue Accounts'}
          value={totals.overdueCount}
          delta={lang === 'ur' ? 'مقررہ تاریخ سے زائد' : 'Past due date'}
          deltaType={totals.overdueCount > 0 ? 'down' : 'up'}
          icon="alertTriangle"
          tile="tile-red"
        />
      </div>

      {onlineNote && (
        <p className="alert amber" role="status" style={{ marginBottom: 16 }}>
          {onlineNote}
        </p>
      )}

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
                <strong className="num">{formatMoney(payInvoice.amount, lang)}</strong>
              </div>
            </div>
            <p style={{ color: 'var(--muted)', fontSize: '0.85rem', marginBottom: 12 }}>
              {onlineConfig?.configured
                ? (lang === 'ur'
                    ? 'آن لائن کارڈ ادائیگی دستیاب ہے۔ تصدیق Stripe کے محفوظ چیک آؤٹ کے بعد ہی لیجر میں درج ہوگی۔'
                    : 'Online card payment is available and settles only after Stripe verifies the checkout session. Desk entries below record payments already collected at school.')
                : (lang === 'ur'
                    ? 'یہ اندراج اسکول لیجر میں ادائیگی درج کرتا ہے۔ آن لائن کارڈ گیٹ وے اس ڈیپلائمنٹ پر ترتیب نہیں دیا گیا۔'
                    : 'This records a payment in the school ledger. The online card gateway is not configured on this deployment.')}
            </p>
            {onlineConfig?.configured && (
              <div style={{ marginBottom: 14 }}>
                <Button
                  variant="green"
                  onClick={() => startOnlineCheckout(payInvoice)}
                  disabled={onlineBusy}
                >
                  <Icon name="wallet" size={16} />
                  {onlineBusy
                    ? (lang === 'ur' ? 'چیک آؤٹ شروع ہو رہا ہے…' : 'Starting checkout…')
                    : (lang === 'ur' ? 'آن لائن کارڈ سے ادا کریں' : 'Pay Online by Card')}
                </Button>
              </div>
            )}
            <FormField label={lang === 'ur' ? 'ادائیگی کا طریقہ' : 'Payment Method'} htmlFor="pay-method">
              <Select id="pay-method" value={method} onChange={(e) => setMethod(e.target.value)}>
                <option value="JazzCash">{lang === 'ur' ? 'جاز کیش' : 'JazzCash'}</option>
                <option value="Easypaisa">{lang === 'ur' ? 'ایزی پیسہ' : 'Easypaisa'}</option>
                <option value="Bank Transfer">{lang === 'ur' ? 'بینک ٹرانسفر (HBL)' : 'Bank Transfer (HBL)'}</option>
                <option value="Cash Desk">{lang === 'ur' ? 'اسکول دفتر میں نقد' : 'Cash at School Office'}</option>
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
                        : `Payment recorded in the ledger for ${payInvoice.studentName} via ${method}`
                    );
                  } catch {
                    showToast(lang === 'ur' ? 'ادائیگی مکمل نہیں ہو سکی' : 'Payment could not be completed');
                  }
                }}
              >
                <Icon name="check" size={16} />
                {lang === 'ur' ? 'ادائیگی درج کریں' : 'Record Payment'}
              </Button>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={Boolean(receiptInvoice)}
        onClose={() => setReceiptInvoice(null)}
        title={lang === 'ur' ? 'فیس ادائیگی کی رسید' : 'Fee Payment Receipt'}
      >
        {receiptInvoice && (
          <div>
            <div className="receipt-box">
              <div className="receipt-row">
                <span>{lang === 'ur' ? 'انوائس نمبر' : 'Invoice No.'}</span>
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
                <strong>{formatMonth(receiptInvoice.dueDate || receiptInvoice.month, lang)}</strong>
              </div>
              <div className="receipt-row">
                <span>{lang === 'ur' ? 'طریقہ' : 'Method'}</span>
                <strong>{statusLabel(receiptInvoice.method, lang)}</strong>
              </div>
              <div className="receipt-row">
                <span>{lang === 'ur' ? 'ادا شدہ رقم' : 'Amount Paid'}</span>
                <strong className="num">{formatMoney(receiptInvoice.amount, lang)}</strong>
              </div>
            </div>
            <div className="actions-row no-print" style={{ justifyContent: 'flex-end', marginTop: 16 }}>
              <Button variant="ghost" onClick={() => window.print()}>
                {lang === 'ur' ? 'پرنٹ' : 'Print'}
              </Button>
              <Button onClick={() => downloadReceipt(receiptInvoice)} disabled={receiptBusy}>
                <Icon name="download" size={16} />
                {receiptBusy
                  ? lang === 'ur' ? 'رسید تیار ہو رہی ہے…' : 'Preparing receipt…'
                  : lang === 'ur' ? 'رسید پی ڈی ایف ڈاؤن لوڈ' : 'Download Receipt PDF'}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
