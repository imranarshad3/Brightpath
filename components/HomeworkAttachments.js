'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from './AppProvider';
import { Badge, Button, Card, FormField, Input } from './ui';
import { openSignedDownload } from './MessagingPanel';
import { statusLabel } from '@/lib/format';

export function AttachmentLinks({ attachments = [], compact = false }) {
  const { lang, showToast } = useApp();
  const ur = lang === 'ur';
  const [openingId, setOpeningId] = useState('');

  if (!attachments?.length) return null;

  const open = async (att) => {
    setOpeningId(att.id);
    try {
      await openSignedDownload(att.downloadUrl);
    } catch {
      showToast(ur ? 'فائل کھولی نہیں جا سکی' : 'File could not be opened');
    } finally {
      setOpeningId('');
    }
  };

  return (
    <div className="actions-row" style={{ flexWrap: 'wrap', gap: 6 }}>
      {!compact && (
        <span style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>
          {ur ? 'منسلک فائلیں:' : 'Attachments:'}
        </span>
      )}
      {attachments.map((att) => (
        <Button
          key={att.id || att.fileName}
          size="sm"
          variant="ghost"
          disabled={openingId === att.id}
          onClick={() => open(att)}
        >
          {openingId === att.id ? (ur ? 'کھل رہی ہے…' : 'Opening…') : att.fileName}
        </Button>
      ))}
    </div>
  );
}

/**
 * Teacher-facing manager: upload files to a homework assignment, list existing
 * attachments, and remove them. Deletion removes both the storage object and
 * the database row through the authenticated API.
 */
export default function HomeworkAttachmentManager({ homework = [] }) {
  const { lang, tr, showToast } = useApp();
  const router = useRouter();
  const ur = lang === 'ur';
  const [files, setFiles] = useState({});
  const [busyId, setBusyId] = useState('');
  const [items, setItems] = useState(homework);

  useEffect(() => {
    setItems(homework);
  }, [homework]);

  const upload = async (hw) => {
    const file = files[hw.id];
    if (!file) {
      showToast(ur ? 'پہلے فائل منتخب کریں۔' : 'Choose a file first.');
      return;
    }
    setBusyId(`up-${hw.id}`);
    try {
      const form = new FormData();
      form.append('file', file);
      const res = await fetch(`/api/homework/${hw.id}/attachments`, { method: 'POST', body: form });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(payload.error || 'upload_failed');
      const attachment = payload.attachment;
      setItems((prev) =>
        prev.map((row) =>
          row.id === hw.id ? { ...row, attachments: [...(row.attachments || []), attachment] } : row
        )
      );
      setFiles((prev) => ({ ...prev, [hw.id]: null }));
      showToast(ur ? 'فائل ہوم ورک کے ساتھ منسلک ہو گئی' : `Attached ${attachment.fileName}`);
      router.refresh();
    } catch (err) {
      const code = err.message || '';
      const message =
        code === 'file_too_large'
          ? ur ? 'فائل 10 MB سے بڑی ہے۔' : 'File is larger than 10 MB.'
          : code === 'invalid_file_type'
            ? ur ? 'یہ فائل کی قسم قابلِ قبول نہیں۔' : 'This file type is not accepted.'
            : ur ? 'فائل منسلک نہیں ہو سکی۔' : 'File could not be attached.';
      showToast(message);
    } finally {
      setBusyId('');
    }
  };

  const remove = async (hw, attachment) => {
    setBusyId(`del-${attachment.id}`);
    try {
      const res = await fetch(
        `/api/homework/${hw.id}/attachments?attachmentId=${encodeURIComponent(attachment.id)}`,
        { method: 'DELETE' }
      );
      if (!res.ok) throw new Error('delete_failed');
      setItems((prev) =>
        prev.map((row) =>
          row.id === hw.id
            ? { ...row, attachments: (row.attachments || []).filter((a) => a.id !== attachment.id) }
            : row
        )
      );
      showToast(ur ? 'منسلک فائل ہٹا دی گئی' : 'Attachment removed');
      router.refresh();
    } catch {
      showToast(ur ? 'منسلک فائل ہٹا نہیں سکی' : 'Attachment could not be removed');
    } finally {
      setBusyId('');
    }
  };

  const download = async (attachment) => {
    try {
      await openSignedDownload(attachment.downloadUrl);
    } catch {
      showToast(ur ? 'فائل کھولی نہیں جا سکی' : 'File could not be opened');
    }
  };

  if (!items.length) return null;

  return (
    <Card style={{ marginTop: 20 }}>
      <div className="card-head">
        <div>
          <h3>{ur ? 'ہوم ورک کے منسلکات' : 'Homework Attachments'}</h3>
          <p style={{ color: 'var(--muted)', margin: '4px 0 0', fontSize: '0.85rem' }}>
            {ur
              ? 'ہر اسائنمنٹ کے ساتھ PDF، تصاویر یا دستاویزات منسلک کریں (زیادہ سے زیادہ 10 MB)۔'
              : 'Attach worksheets, images, or documents to each assignment (up to 10 MB per file).'}
          </p>
        </div>
        <Badge tone="purple">{items.reduce((sum, h) => sum + (h.attachments?.length || 0), 0)} {ur ? 'فائلیں' : 'files'}</Badge>
      </div>
      <div className="list-stack">
        {items.map((hw) => (
          <div key={hw.id} className="portal-soft" style={{ padding: 12 }}>
            <div className="row-item" style={{ alignItems: 'center' }}>
              <div>
                <strong>{hw.subject} — {tr(hw.title)}</strong>
                <span style={{ display: 'block', color: 'var(--muted)', fontSize: '0.8rem' }}>
                  {hw.className}
                </span>
              </div>
              <Badge tone="blue">{(hw.attachments || []).length}</Badge>
            </div>
            {(hw.attachments || []).length > 0 && (
              <div className="list-stack" style={{ marginTop: 8, gap: 6 }}>
                {(hw.attachments || []).map((att) => (
                  <div key={att.id} className="row-item" style={{ alignItems: 'center' }}>
                    <span>{att.fileName}</span>
                    <div className="actions-row">
                      <Button size="sm" variant="ghost" onClick={() => download(att)}>
                        {ur ? 'کھولیں' : 'Open'}
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        disabled={busyId === `del-${att.id}`}
                        onClick={() => remove(hw, att)}
                      >
                        {ur ? 'ہٹائیں' : 'Remove'}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            {(hw.submissions || []).length > 0 && (
              <div style={{ marginTop: 10 }}>
                <strong style={{ fontSize: '0.84rem' }}>
                  {ur ? 'طلبہ کے جمع کردہ کام' : 'Student submissions'} ({hw.submittedCount || 0}/{(hw.submissions || []).length})
                </strong>
                <div className="list-stack" style={{ marginTop: 6, gap: 6 }}>
                  {(hw.submissions || []).map((sub) => (
                    <div key={sub.id || sub.studentId} className="row-item" style={{ alignItems: 'center' }}>
                      <span>{sub.studentName}</span>
                      <div className="actions-row">
                        <Badge tone={sub.status === 'Submitted' ? 'green' : 'amber'}>
                          {statusLabel(sub.status, lang)}
                        </Badge>
                        {sub.file && (
                          <Button size="sm" variant="ghost" onClick={() => download(sub.file)}>
                            {ur ? 'فائل کھولیں' : 'Open file'} · {sub.file.fileName}
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            <div className="actions-row" style={{ marginTop: 10, flexWrap: 'wrap', alignItems: 'flex-end' }}>
              <FormField label={ur ? 'فائل منتخب کریں' : 'Choose file'} htmlFor={`hw-file-${hw.id}`}>
                <Input
                  id={`hw-file-${hw.id}`}
                  type="file"
                  onChange={(e) => setFiles((prev) => ({ ...prev, [hw.id]: e.target.files?.[0] || null }))}
                />
              </FormField>
              <Button size="sm" disabled={busyId === `up-${hw.id}` || !files[hw.id]} onClick={() => upload(hw)}>
                {busyId === `up-${hw.id}`
                  ? ur ? 'اپلوڈ ہو رہی ہے…' : 'Uploading…'
                  : ur ? 'فائل منسلک کریں' : 'Upload Attachment'}
              </Button>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
