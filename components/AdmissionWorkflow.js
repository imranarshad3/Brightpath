'use client';
import { useState, useEffect } from 'react';
import { useApp } from './AppProvider';
import { Card, Table, Badge, Button, FilterChips, FormField, Input, Select, Modal } from './ui';
import Icon from './Icons';
import { formatDate, sectionShortLabel, statusLabel } from '@/lib/format';

export default function AdmissionWorkflow() {
  const { lang, tr } = useApp();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('New');
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    fetch('/api/admissions', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : { admissions: [] }))
      .then((d) => {
        setApplications(Array.isArray(d.admissions) ? d.admissions : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const statusColors = {
    New: 'amber',
    Contacted: 'blue',
    Enrolled: 'green',
    Declined: 'red',
  };

  const filtered = applications.filter((a) => a.status === filter);

  const statusOptions = [
    { value: 'New', label: lang === 'ur' ? 'نئی' : 'New' },
    { value: 'Contacted', label: lang === 'ur' ? 'رابطہ ہو گیا ہے' : 'Contacted' },
    { value: 'Enrolled', label: lang === 'ur' ? 'داخلہ مکمل' : 'Enrolled' },
    { value: 'Declined', label: lang === 'ur' ? 'مسترد' : 'Declined' },
  ];

  return (
    <div className="admission-workflow-page">
      <div className="page-head">
        <h1>{lang === 'ur' ? 'داخلے کا عمل' : 'Admission Workflow'}</h1>
        <p>{lang === 'ur' ? 'نئے سیشن کے اندراج کا انتظام' : 'Manage new admission applications from inquiry to enrollment'}</p>
      </div>

      <div className="stat-row">
        <div className="stat-card">
          <div className="stat-value">{applications.length}</div>
          <div className="stat-label">{lang === 'ur' ? 'تمام درخواستیں' : 'Total Applications'}</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{applications.filter((a) => a.status === 'New').length}</div>
          <div className="stat-label">{lang === 'ur' ? 'نئی درخواستیں' : 'New Applications'}</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{applications.filter((a) => a.status === 'Enrolled').length}</div>
          <div className="stat-label">{lang === 'ur' ? 'داخلے شدہ' : 'Enrolled'}</div>
        </div>
      </div>

      <div className="toolbar">
        <FilterChips items={statusOptions} active={filter} onSelect={setFilter} ariaLabel={lang === 'ur' ? 'درخواستیں فلٹر کریں' : 'Filter applications'} />
        <Button onClick={() => setSelected(null)}>
          {lang === 'ur' ? 'نیا داخلہ' : 'New Application'}
        </Button>
      </div>

      <Card>
        {loading ? (
          <div className="loading">{lang === 'ur' ? 'لوڈ ہو رہا ہے…' : 'Loading...'}</div>
        ) : filtered.length === 0 ? (
          <div className="empty-apps">
            <p>{lang === 'ur' ? 'کوئی درخواست نہیں ملی' : 'No applications found'}</p>
          </div>
        ) : (
          <Table
            columns={[
              { key: 'applicant_name', label: lang === 'ur' ? 'درخواست گزار' : 'Applicant' },
              { key: 'guardian_name', label: lang === 'ur' ? 'والد / سرپرست' : 'Guardian' },
              { key: 'email', label: lang === 'ur' ? 'ای میل' : 'Email' },
              { key: 'phone', label: lang === 'ur' ? 'فون' : 'Phone' },
              { key: 'section', label: lang === 'ur' ? 'سیکشن' : 'Section', render: (r) => sectionShortLabel(r.section, lang) },
              {
                key: 'status',
                label: lang === 'ur' ? 'حالت' : 'Status',
                render: (r) => {
                  const opt = statusOptions.find((o) => o.value === r.status);
                  return <Badge tone={statusColors[r.status] || 'neutral'}>{opt?.label || r.status}</Badge>;
                },
              },
              {
                key: 'action',
                label: lang === 'ur' ? 'عمل' : 'Action',
                render: (r) => (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setSelected(r)}
                  >
                    {lang === 'ur' ? 'تفصیل' : 'Details'}
                  </Button>
                ),
              },
            ]}
            rows={filtered}
          />
        )}
      </Card>

      {selected && (
        <Modal
          open={Boolean(selected)}
          onClose={() => setSelected(null)}
          title={lang === 'ur' ? 'داخلے کی درخواست' : 'Admission Application'}
        >
          <div className="admission-detail">
            <div className="detail-grid">
              <div className="detail-row">
                <strong>{lang === 'ur' ? 'درخواست گزار کا نام' : 'Applicant Name'}:</strong>
                <span>{selected.applicant_name}</span>
              </div>
              <div className="detail-row">
                <strong>{lang === 'ur' ? 'والد / سرپرست کا نام' : 'Guardian Name'}:</strong>
                <span>{selected.guardian_name}</span>
              </div>
              <div className="detail-row">
                <strong>{lang === 'ur' ? 'ای میل' : 'Email'}:</strong>
                <span>{selected.email}</span>
              </div>
              <div className="detail-row">
                <strong>{lang === 'ur' ? 'فون' : 'Phone'}:</strong>
                <span>{selected.phone}</span>
              </div>
              <div className="detail-row">
                <strong>{lang === 'ur' ? 'سیکشن' : 'Section'}:</strong>
                <span>{sectionShortLabel(selected.section, lang)}</span>
              </div>
              <div className="detail-row">
                <strong>{lang === 'ur' ? 'پیغام' : 'Message'}:</strong>
                <span>{selected.message}</span>
              </div>
              <div className="detail-row">
                <strong>{lang === 'ur' ? 'تاریخ' : 'Created'}:</strong>
                <span>{formatDate(selected.created_at, lang)}</span>
              </div>
              <div className="detail-row">
                <strong>{lang === 'ur' ? 'حالت' : 'Status'}:</strong>
                <Badge tone={statusColors[selected.status] || 'neutral'}>{statusOptions.find((o) => o.value === selected.status)?.label || selected.status}</Badge>
              </div>
            </div>

            <div className="actions-row" style={{ marginTop: 20 }}>
              <FormField label={lang === 'ur' ? 'نئی حالت' : 'New Status'} htmlFor="adm-status">
                <Select
                  id="adm-status"
                  value={selected.status}
                  onChange={(e) => {
                    setSelected({ ...selected, status: e.target.value });
                  }}
                >
                  {statusOptions.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </Select>
              </FormField>
              <FormField label={lang === 'ur' ? 'تبصرے' : 'Remarks'} htmlFor="adm-remarks">
                <Input
                  id="adm-remarks"
                  value={selected.remarks || ''}
                  onChange={(e) => {
                    setSelected({ ...selected, remarks: e.target.value });
                  }}
                />
              </FormField>
              <div className="actions-row" style={{ justifyContent: 'flex-end', marginTop: 12 }}>
                <Button variant="ghost" onClick={() => setSelected(null)}>
                  {lang === 'ur' ? 'منسوخ' : 'Cancel'}
                </Button>
                <Button onClick={async () => {
                  try {
                    const res = await fetch(`/api/admissions/${selected.id}`, {
                      method: 'PATCH',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ status: selected.status, remarks: selected.remarks }),
                    });
                    if (!res.ok) return;
                    setApplications((prev) => prev.map((a) => (a.id === selected.id ? selected : a)));
                    setSelected(null);
                  } catch {
                    // Keep modal open on network failure.
                  }
                }}>
                  {lang === 'ur' ? 'محفوظ کریں' : 'Save Changes'}
                </Button>
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
