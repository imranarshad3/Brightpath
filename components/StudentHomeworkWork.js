'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from './AppProvider';
import Icon from './Icons';
import { Badge, Button } from './ui';
import { formatDate, statusLabel } from '@/lib/format';

export async function openSignedFile(downloadUrl) {
  const res = await fetch(downloadUrl, { cache: 'no-store' });
  const payload = await res.json().catch(() => ({}));
  if (!res.ok || !payload.signedUrl) throw new Error(payload.error || 'download_failed');
  window.open(payload.signedUrl, '_blank', 'noopener,noreferrer');
  return payload;
}

/**
 * Student-facing homework list with teacher attachment downloads, file upload
 * submission (multipart to /api/homework/:id/submit), and undo-submit.
 */
export default function StudentHomeworkWork({ items = [], emptyLabel, onUpdated }) {
  const { lang, tr, showToast } = useApp();
  const router = useRouter();
  const ur = lang === 'ur';
  const [rows, setRows] = useState(items || []);
  const [files, setFiles] = useState({});
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setRows(items || []);
  }, [items]);

  const submit = async (row) => {
    setBusyId(row.id);
    setError('');
    try {
      const form = new FormData();
      const file = files[row.id];
      if (file) form.append('file', file);
      const res = await fetch(`/api/homework/${row.id}/submit`, {
        method: 'POST',
        body: form,
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(payload.error || 'submission_failed');
      const stars = Number(payload.submission?.stars ?? 20) || 0;
      setRows((prev) =>
        prev.map((r) =>
          r.id === row.id
            ? {
                ...r,
                status: 'Submitted',
                stars,
                submissionFile: file ? { fileName: file.name } : r.submissionFile,
              }
            : r
        )
      );
      setFiles((prev) => ({ ...prev, [row.id]: null }));
      showToast(
        ur
          ? file
            ? 'ہوم ورک فائل کے ساتھ جمع کر دیا گیا!'
            : 'ہوم ورک جمع کر دیا گیا!'
          : file
            ? 'Homework submitted with attachment!'
            : 'Homework submitted!'
      );
      if (onUpdated) onUpdated(row.id, 'Submitted');
      router.refresh();
    } catch (err) {
      const code = err.message || '';
      const friendly =
        code === 'file_too_large'
          ? ur
            ? 'فائل 10MB سے بڑی نہیں ہو سکتی۔'
            : 'File must be 10MB or smaller.'
          : code === 'invalid_file_type'
            ? ur
              ? 'یہ فائل قسم قابل قبول نہیں۔'
              : 'This file type is not accepted (PDF, image, Word or TXT).'
            : ur
              ? 'ہوم ورک جمع نہیں ہو سکا۔'
              : 'Homework could not be submitted.';
      setError(friendly);
      showToast(friendly);
    } finally {
      setBusyId(null);
    }
  };

  const undo = async (row) => {
    setBusyId(row.id);
    setError('');
    try {
      const res = await fetch(`/api/homework/${row.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'Pending' }),
      });
      if (!res.ok) throw new Error('update_failed');
      setRows((prev) =>
        prev.map((r) => (r.id === row.id ? { ...r, status: 'Pending', stars: 0 } : r))
      );
      showToast(ur ? 'ہوم ورک دوبارہ زیرِ التوا کر دیا گیا' : 'Marked back as Pending');
      if (onUpdated) onUpdated(row.id, 'Pending');
      router.refresh();
    } catch {
      const friendly = ur ? 'ہوم ورک اپ ڈیٹ نہیں ہو سکا۔' : 'Could not update homework.';
      setError(friendly);
      showToast(friendly);
    } finally {
      setBusyId(null);
    }
  };

  const openFile = async (url) => {
    try {
      await openSignedFile(url);
    } catch {
      showToast(ur ? 'فائل کھولی نہیں جا سکی' : 'File could not be opened');
    }
  };

  if (!rows.length) {
    return (
      <p style={{ color: 'var(--muted)', margin: 0 }}>
        {emptyLabel || (ur ? 'ابھی کوئی ہوم ورک تفویض نہیں ہوا۔' : 'No homework has been assigned yet.')}
      </p>
    );
  }

  return (
    <div className="list-stack">
      {error && (
        <p className="alert red" role="alert">
          {error}
        </p>
      )}
      {rows.map((row) => {
        const done = row.status === 'Submitted';
        const attachments = row.attachments || [];
        return (
          <div key={row.id} className="portal-soft homework-item" style={{ padding: 14 }}>
            <div className="row-item" style={{ alignItems: 'flex-start', gap: 10 }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <strong>
                  {row.subject}: {tr(row.title)}
                </strong>
                <small style={{ display: 'block', color: 'var(--muted)', marginTop: 4 }}>
                  {row.className ? `${row.className} • ` : ''}
                  {ur ? 'آخری تاریخ: ' : 'Due: '}
                  {formatDate(row.dueDate || row.due, lang)}
                </small>

                {attachments.length > 0 && (
                  <div className="actions-row" style={{ flexWrap: 'wrap', marginTop: 8 }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>
                      {ur ? 'استاد کی فائلیں:' : 'Teacher files:'}
                    </span>
                    {attachments.map((att) => (
                      <Button
                        key={att.id || att.fileName}
                        size="sm"
                        variant="ghost"
                        onClick={() => openFile(att.downloadUrl)}
                      >
                        <Icon name="download" size={13} /> {att.fileName}
                      </Button>
                    ))}
                  </div>
                )}

                {row.submissionFile && (
                  <div style={{ marginTop: 8 }}>
                    {row.submissionFile.downloadUrl ? (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => openFile(row.submissionFile.downloadUrl)}
                      >
                        <Icon name="fileText" size={13} />{' '}
                        {ur ? 'جمع کردہ فائل: ' : 'Submitted file: '}
                        {row.submissionFile.fileName}
                      </Button>
                    ) : (
                      <small style={{ color: 'var(--muted)' }}>
                        {ur ? 'جمع کردہ فائل: ' : 'Submitted file: '}
                        {row.submissionFile.fileName}
                      </small>
                    )}
                  </div>
                )}
              </div>

              <div className="actions-row homework-actions" style={{ justifyContent: 'var(--homework-actions-align, flex-end)' }}>
                <Badge tone={done ? 'green' : 'amber'}>{statusLabel(row.status, lang)}</Badge>
                {done ? (
                  <Button size="sm" variant="ghost" disabled={busyId === row.id} onClick={() => undo(row)}>
                    {busyId === row.id
                      ? ur
                        ? 'اپ ڈیٹ…'
                        : 'Updating…'
                      : ur
                        ? 'واپس لیں'
                        : 'Undo Submit'}
                  </Button>
                ) : (
                  <>
                    <label
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        fontSize: '0.8rem',
                        color: 'var(--muted)',
                      }}
                    >
                      {ur ? 'فائل (اختیاری)' : 'File (optional)'}
                      <input
                        type="file"
                        aria-label={ur ? 'ہوم ورک فائل' : 'Homework attachment'}
                        accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx,.txt"
                        onChange={(e) =>
                          setFiles((prev) => ({ ...prev, [row.id]: e.target.files?.[0] || null }))
                        }
                        style={{ maxWidth: 170 }}
                      />
                    </label>
                    <Button
                      size="sm"
                      disabled={busyId === row.id}
                      onClick={() => submit(row)}
                    >
                      <Icon name="star" size={14} />
                      {busyId === row.id
                        ? ur
                          ? 'جمع ہو رہا ہے…'
                          : 'Submitting…'
                        : files[row.id]
                          ? ur
                            ? 'اپلوڈ اور جمع کریں'
                            : 'Upload & Submit'
                          : ur
                            ? 'مکمل کریں'
                            : 'Submit Work'}
                    </Button>
                  </>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
