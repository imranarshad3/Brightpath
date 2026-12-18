'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from './AppProvider';
import { Badge, Button, Card, FormField, Input, Modal, Select, Table, Textarea } from './ui';
import { formatDate } from '@/lib/format';

const EMPTY_FORM = {
  examName: '',
  examNameUr: '',
  subject: '',
  subjectUr: '',
  examDate: '',
  startTime: '',
  endTime: '',
  section: 'All',
  className: '',
  room: '',
  instructions: '',
  instructionsUr: '',
};

function biText(value, lang) {
  if (!value) return '';
  if (typeof value === 'string') return value;
  return (lang === 'ur' ? value.ur || value.en : value.en || value.ur) || '';
}

export default function ExamSchedulePanel({
  initialExams = [],
  canManage = false,
  heading,
  compact = false,
}) {
  const { lang, showToast } = useApp();
  const router = useRouter();
  const ur = lang === 'ur';
  const [exams, setExams] = useState(initialExams || []);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setError('');
    setModalOpen(true);
  };

  const openEdit = (exam) => {
    setEditing(exam);
    setForm({
      examName: exam.examNameRaw || exam.examName?.en || '',
      examNameUr: exam.examName?.ur || '',
      subject: exam.subjectRaw || exam.subject?.en || '',
      subjectUr: exam.subject?.ur || '',
      examDate: exam.examDate || '',
      startTime: exam.startTime || '',
      endTime: exam.endTime || '',
      section: exam.section || 'All',
      className: exam.className || '',
      room: exam.room || '',
      instructions: exam.instructions?.en || '',
      instructionsUr: exam.instructions?.ur || '',
    });
    setError('');
    setModalOpen(true);
  };

  const save = async (e) => {
    e.preventDefault();
    if (!form.examName.trim() || !form.subject.trim() || !form.examDate) {
      setError(ur ? 'امتحان کا نام، مضمون اور تاریخ درج کریں۔' : 'Exam name, subject and date are required.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const res = await fetch('/api/exams', {
        method: editing ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editing ? { ...form, id: editing.id } : form),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(payload.error || 'save_failed');
      const saved = payload.exam;
      setExams((prev) => {
        const next = editing
          ? prev.map((row) => (row.id === saved.id ? saved : row))
          : [...prev, saved];
        return next.sort((a, b) =>
          `${a.examDate || ''} ${a.startTime || ''}`.localeCompare(`${b.examDate || ''} ${b.startTime || ''}`)
        );
      });
      setModalOpen(false);
      showToast(ur ? 'امتحانی شیڈول محفوظ ہو گیا' : 'Exam datesheet entry saved');
      router.refresh();
    } catch (err) {
      setError(
        ur
          ? 'امتحانی شیڈول محفوظ نہیں ہو سکا۔'
          : `Could not save the exam entry${err.message ? ` (${err.message})` : ''}.`
      );
    } finally {
      setSaving(false);
    }
  };

  const remove = async (exam) => {
    setDeletingId(exam.id);
    try {
      const res = await fetch(`/api/exams?id=${encodeURIComponent(exam.id)}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('delete_failed');
      setExams((prev) => prev.filter((row) => row.id !== exam.id));
      showToast(ur ? 'امتحانی شیٹ حذف ہو گئی' : 'Exam entry removed');
      router.refresh();
    } catch {
      showToast(ur ? 'امتحانی شیٹ حذف نہیں ہو سکی' : 'Exam entry could not be removed');
    } finally {
      setDeletingId(null);
    }
  };

  const columns = [
    {
      key: 'examDate',
      label: ur ? 'تاریخ' : 'Date',
      render: (r) => <span className="num">{formatDate(r.examDate, lang)}</span>,
    },
    {
      key: 'time',
      label: ur ? 'وقت' : 'Time',
      render: (r) =>
        r.startTime ? (
          <span className="num">
            {r.startTime}
            {r.endTime ? ` – ${r.endTime}` : ''}
          </span>
        ) : (
          '—'
        ),
    },
    {
      key: 'examName',
      label: ur ? 'امتحان' : 'Exam',
      render: (r) => (
        <strong>
          {biText(r.examName, lang)}
          {ur && r.examName?.en && r.examName?.ur && r.examName.ur !== r.examName.en ? (
            <span style={{ display: 'block', color: 'var(--muted)', fontSize: '0.78rem' }}>
              {r.examName.en}
            </span>
          ) : null}
        </strong>
      ),
    },
    {
      key: 'subject',
      label: ur ? 'مضمون' : 'Subject',
      render: (r) => biText(r.subject, lang),
    },
    {
      key: 'section',
      label: ur ? 'سیکشن' : 'Section',
      render: (r) => (
        <Badge tone={r.section === 'All' ? 'purple' : r.section === 'Primary' ? 'amber' : r.section === 'Middle' ? 'blue' : 'green'}>
          {r.section === 'All' ? (ur ? 'تمام' : 'All') : r.section}
        </Badge>
      ),
    },
    { key: 'className', label: ur ? 'جماعت' : 'Class', render: (r) => r.className || (ur ? 'تمام جماعتیں' : 'All classes') },
    { key: 'room', label: ur ? 'کمرہ' : 'Room', render: (r) => r.room || '—' },
  ];

  if (canManage) {
    columns.push({
      key: 'actions',
      label: ur ? 'عمل' : 'Actions',
      render: (r) => (
        <div className="actions-row">
          <Button size="sm" variant="ghost" onClick={() => openEdit(r)}>
            {ur ? 'ترمیم' : 'Edit'}
          </Button>
          <Button size="sm" variant="danger" disabled={deletingId === r.id} onClick={() => remove(r)}>
            {deletingId === r.id ? (ur ? 'حذف…' : 'Removing…') : ur ? 'حذف' : 'Delete'}
          </Button>
        </div>
      ),
    });
  }

  return (
    <Card>
      <div className="card-head">
        <h3>{heading || (ur ? 'امتحانی شیڈول / ڈیٹ شیٹ' : 'Examination Datesheet')}</h3>
        {canManage && (
          <Button size="sm" onClick={openCreate}>
            {ur ? 'نیا امتحانی پرچہ' : 'Add Exam Paper'}
          </Button>
        )}
      </div>
      {!exams.length ? (
        <p style={{ color: 'var(--muted)', margin: 0 }}>
          {ur
            ? 'ابھی کوئی امتحانی شیڈول شائع نہیں ہوا۔ شیڈول جاری ہونے پر یہاں دکھایا جائے گا۔'
            : 'No examination datesheet has been published yet. Entries appear here as soon as they are scheduled.'}
        </p>
      ) : (
        <>
          <Table columns={columns} rows={exams} />
          {!compact && exams.some((e) => e.instructions?.en || e.instructions?.ur) && (
            <div className="list-stack" style={{ marginTop: 16 }}>
              {exams
                .filter((e) => e.instructions?.en || e.instructions?.ur)
                .map((e) => (
                  <div key={`ins-${e.id}`} className="portal-soft" style={{ padding: 12 }}>
                    <strong>{biText(e.examName, lang)}</strong>
                    <p style={{ margin: '4px 0 0', color: 'var(--muted)', fontSize: '0.84rem' }}>
                      {biText(e.instructions, lang)}
                    </p>
                  </div>
                ))}
            </div>
          )}
        </>
      )}

      {canManage && (
        <Modal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          title={editing ? (ur ? 'امتحانی پرچہ میں ترمیم' : 'Edit Exam Paper') : ur ? 'نیا امتحانی پرچہ' : 'Add Exam Paper'}
        >
          <form onSubmit={save}>
            <div className="grid grid-2">
              <FormField label={ur ? 'امتحان کا نام (انگریزی)' : 'Exam Name (English)'} htmlFor="ex-name" required>
                <Input
                  id="ex-name"
                  value={form.examName}
                  onChange={(e) => setForm({ ...form, examName: e.target.value })}
                />
              </FormField>
              <FormField label={ur ? 'امتحان کا نام (اردو)' : 'Exam Name (Urdu)'} htmlFor="ex-name-ur">
                <Input
                  id="ex-name-ur"
                  value={form.examNameUr}
                  onChange={(e) => setForm({ ...form, examNameUr: e.target.value })}
                />
              </FormField>
            </div>
            <div className="grid grid-2">
              <FormField label={ur ? 'مضمون (انگریزی)' : 'Subject (English)'} htmlFor="ex-sub" required>
                <Input
                  id="ex-sub"
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                />
              </FormField>
              <FormField label={ur ? 'مضمون (اردو)' : 'Subject (Urdu)'} htmlFor="ex-sub-ur">
                <Input
                  id="ex-sub-ur"
                  value={form.subjectUr}
                  onChange={(e) => setForm({ ...form, subjectUr: e.target.value })}
                />
              </FormField>
            </div>
            <div className="grid grid-2">
              <FormField label={ur ? 'تاریخ' : 'Exam Date'} htmlFor="ex-date" required>
                <Input
                  id="ex-date"
                  type="date"
                  value={form.examDate}
                  onChange={(e) => setForm({ ...form, examDate: e.target.value })}
                />
              </FormField>
              <FormField label={ur ? 'سیکشن' : 'Section'} htmlFor="ex-sec">
                <Select
                  id="ex-sec"
                  value={form.section}
                  onChange={(e) => setForm({ ...form, section: e.target.value })}
                >
                  <option value="All">{ur ? 'تمام (پورا کیمپس)' : 'All (Campus-Wide)'}</option>
                  <option value="Primary">Primary</option>
                  <option value="Middle">Middle</option>
                  <option value="Secondary">Secondary</option>
                </Select>
              </FormField>
            </div>
            <div className="grid grid-2">
              <FormField label={ur ? 'شروع کا وقت' : 'Start Time'} htmlFor="ex-start">
                <Input
                  id="ex-start"
                  type="time"
                  value={form.startTime}
                  onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                />
              </FormField>
              <FormField label={ur ? 'اختتام کا وقت' : 'End Time'} htmlFor="ex-end">
                <Input
                  id="ex-end"
                  type="time"
                  value={form.endTime}
                  onChange={(e) => setForm({ ...form, endTime: e.target.value })}
                />
              </FormField>
            </div>
            <div className="grid grid-2">
              <FormField label={ur ? 'جماعت (اختیاری)' : 'Class (optional)'} htmlFor="ex-class">
                <Input
                  id="ex-class"
                  value={form.className}
                  onChange={(e) => setForm({ ...form, className: e.target.value })}
                  placeholder={ur ? 'مثلاً Class 9-A' : 'e.g., Class 9-A'}
                />
              </FormField>
              <FormField label={ur ? 'کمرہ / ہال' : 'Room / Hall'} htmlFor="ex-room">
                <Input
                  id="ex-room"
                  value={form.room}
                  onChange={(e) => setForm({ ...form, room: e.target.value })}
                />
              </FormField>
            </div>
            <FormField label={ur ? 'ہدایات (انگریزی)' : 'Instructions (English)'} htmlFor="ex-ins">
              <Textarea
                id="ex-ins"
                rows={2}
                value={form.instructions}
                onChange={(e) => setForm({ ...form, instructions: e.target.value })}
              />
            </FormField>
            <FormField label={ur ? 'ہدایات (اردو)' : 'Instructions (Urdu)'} htmlFor="ex-ins-ur">
              <Textarea
                id="ex-ins-ur"
                rows={2}
                value={form.instructionsUr}
                onChange={(e) => setForm({ ...form, instructionsUr: e.target.value })}
              />
            </FormField>
            {error && (
              <p className="alert red" role="alert">
                {error}
              </p>
            )}
            <div className="actions-row" style={{ justifyContent: 'flex-end' }}>
              <Button variant="ghost" type="button" onClick={() => setModalOpen(false)} disabled={saving}>
                {ur ? 'منسوخ' : 'Cancel'}
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? (ur ? 'محفوظ ہو رہا ہے…' : 'Saving…') : ur ? 'محفوظ کریں' : 'Save Exam'}
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </Card>
  );
}
