'use client';
import { useState } from 'react';
import { useApp } from './AppProvider';
import { Card, Table, Badge, FilterChips } from './ui';
import Icon from './Icons';

export default function FeeTransactionHistory() {
  const { lang, tr, fees } = useApp();
  const [filter, setFilter] = useState('All');

  const statusChips = [
    { value: 'All', label: lang === 'ur' ? 'تمام' : 'All' },
    { value: 'Paid', label: lang === 'ur' ? 'ادا شدہ' : 'Paid' },
    { value: 'Pending', label: lang === 'ur' ? 'واجب الادا' : 'Pending' },
    { value: 'Overdue', label: lang === 'ur' ? 'تاخیر شدہ' : 'Overdue' },
  ];

  const filtered = filter === 'All' ? fees : fees.filter((f) => f.status === filter);

  const columns = [
    { key: 'id', label: 'Invoice' },
    { key: 'studentName', label: lang === 'ur' ? 'طالب علم' : 'Student' },
    { key: 'className', label: lang === 'ur' ? 'جماعت' : 'Class' },
    { key: 'amount', label: lang === 'ur' ? 'رقم' : 'Amount', numeric: true, render: (r) => <span className="num">Rs. {r.amount.toLocaleString()}</span> },
    { key: 'paidAmount', label: lang === 'ur' ? 'ادا شدہ رقم' : 'Paid', numeric: true, render: (r) => <span className="num">Rs. {r.paidAmount.toLocaleString()}</span> },
    {
      key: 'status',
      label: lang === 'ur' ? 'حالت' : 'Status',
      render: (r) => <Badge tone={r.status === 'Paid' ? 'green' : r.status === 'Overdue' ? 'red' : 'amber'}>{r.status}</Badge>,
    },
    { key: 'date', label: lang === 'ur' ? 'تاریخ' : 'Date' },
    { key: 'method', label: lang === 'ur' ? 'زریعہ' : 'Method', render: (r) => r.method || '—' },
  ];

  return (
    <div className="fee-history-page">
      <div className="page-head">
        <h1>{lang === 'ur' ? 'فیس ٹرانزیکشن ہسٹری' : 'Fee Transaction History'}</h1>
        <p>{lang === 'ur' ? 'تمام فیس ادائیگیاں اور ٹرانزیکشن ریکارڈ' : 'All fee payments and transaction records'}</p>
      </div>

      <FilterChips items={statusChips} active={filter} onSelect={setFilter} ariaLabel="Filter by status" />

      <Card>
        <Table columns={columns} rows={filtered} />
      </Card>

      <div className="summary-stats">
        <div className="stat-card">
          <div className="stat-value">
            {lang === 'ur' ? 'کل بلنگ' : 'Total Billed'}
          </div>
          <div className="stat-label">
            Rs. {fees.reduce((s, f) => s + f.amount, 0).toLocaleString()}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-value">
            {lang === 'ur' ? 'جمع شدہ' : 'Collected'}
          </div>
          <div className="stat-label">
            Rs. {fees.reduce((s, f) => s + f.paidAmount, 0).toLocaleString()}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-value">
            {lang === 'ur' ? 'باقی' : 'Pending'}
          </div>
          <div className="stat-label">
            Rs. {fees.reduce((s, f) => s + (f.amount - f.paidAmount), 0).toLocaleString()}
          </div>
        </div>
      </div>
    </div>
  );
}
