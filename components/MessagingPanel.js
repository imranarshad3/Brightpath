'use client';
import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from './AppProvider';
import { Badge, Button, Card, FormField, Input, Select, Textarea } from './ui';

export async function openSignedDownload(url) {
  const res = await fetch(url, { cache: 'no-store' });
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(payload.error || 'download_failed');
  if (!payload.signedUrl) throw new Error('download_failed');
  window.open(payload.signedUrl, '_blank', 'noopener,noreferrer');
  return payload;
}

export default function MessagingPanel({
  mode = 'teacher',
  initialThreads = [],
  contacts = [],
  children = [],
}) {
  const { lang, showToast } = useApp();
  const router = useRouter();
  const ur = lang === 'ur';
  const [threads, setThreads] = useState(initialThreads || []);
  const [expandedId, setExpandedId] = useState(initialThreads?.[0]?.id || null);
  const [busyKey, setBusyKey] = useState('');
  const [error, setError] = useState('');
  const [composer, setComposer] = useState({
    target: mode === 'parent' ? children[0]?.id || '' : contacts[0] ? `${contacts[0].id}:${contacts[0].children?.[0]?.id || ''}` : '',
    subject: '',
    body: '',
  });
  const [composerFile, setComposerFile] = useState(null);
  const [reply, setReply] = useState({});
  const [replyFiles, setReplyFiles] = useState({});

  const parentOptions = useMemo(() => children.map((c) => ({
    value: c.id,
    label: `${c.name} — ${c.className || ''}${c.teacher ? ` (${c.teacher})` : ''}`,
  })), [children]);

  const contactOptions = useMemo(
    () =>
      contacts.flatMap((contact) =>
        (contact.children || []).map((child) => ({
          value: `${contact.id}:${child.id}`,
          label: `${contact.name} — ${ur ? 'بچہ' : 'child'}: ${child.name} (${child.className || ''})`,
        }))
      ),
    [contacts, ur]
  );

  const targetOptions = mode === 'parent' ? parentOptions : contactOptions;

  const send = async ({ target, subject, body, file, thread = null, key }) => {
    const text = String(body || '').trim();
    if (!text && !file) {
      setError(ur ? 'پیغام یا فائل درکار ہے۔' : 'Write a message or attach a file.');
      return false;
    }
    if (!thread && !target) {
      setError(
        mode === 'parent'
          ? ur
            ? 'پہلے بچہ منتخب کریں (کلاس ٹیچر مقرر ہونا ضروری ہے)۔'
            : 'Select a child first (their class must have an assigned teacher).'
          : ur
            ? 'وصول کنندہ والدین منتخب کریں۔'
            : 'Select a parent recipient first.'
      );
      return false;
    }
    setBusyKey(key);
    setError('');
    try {
      const form = new FormData();
      form.append('body', text);
      if (subject) form.append('subject', subject);
      if (mode === 'parent') {
        form.append('childId', String(thread?.studentId || target || ''));
      } else {
        let recipientId = thread?.otherId || '';
        let studentId = thread?.studentId || '';
        if (!thread) {
          const [contactId, childId] = String(target || '').split(':');
          recipientId = contactId || '';
          studentId = childId || '';
        }
        form.append('recipientId', recipientId);
        if (studentId) form.append('studentId', studentId);
      }
      if (file) form.append('file', file);
      const res = await fetch('/api/messages', { method: 'POST', body: form });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(payload.error || 'message_failed');
      const message = payload.message;
      if (message) {
        if (message.threadKey) setExpandedId(message.threadKey);
        setThreads((prev) => {
          const idx = prev.findIndex((t) => t.threadKey === message.threadKey);
          if (idx >= 0) {
            const next = [...prev];
            const threadRow = next[idx];
            next[idx] = {
              ...threadRow,
              subject: threadRow.subject || message.subject || threadRow.subject,
              messages: [...(threadRow.messages || []), message],
              lastMessage: message,
              lastAt: message.createdAt,
            };
            return next;
          }
          const newThread = {
            id: message.threadKey,
            threadKey: message.threadKey,
            otherId: message.otherId,
            otherName: message.otherName,
            otherRole: message.otherRole,
            studentId: message.studentId,
            studentName: message.studentName,
            subject: message.subject || (ur ? 'نیا پیغام' : 'New conversation'),
            unreadCount: 0,
            messages: [message],
            lastMessage: message,
            lastAt: message.createdAt,
          };
          return [newThread, ...prev];
        });
      }
      showToast(ur ? 'پیغام بھیج دیا گیا' : 'Message sent');
      router.refresh();
      return true;
    } catch (err) {
      const code = err.message || '';
      const friendly =
        code === 'no_class_teacher'
          ? ur
            ? 'اس جماعت میں کلاس ٹیچر مقرر نہیں۔'
            : 'No class teacher is assigned to this class yet.'
          : code === 'parent_not_linked'
            ? ur
              ? 'یہ والدین آپ کی کلاس سے منسلک نہیں۔'
              : 'This parent is not linked to your assigned classes.'
            : ur
              ? 'پیغام نہیں بھیجا جا سکا۔'
              : 'Message could not be sent.';
      setError(friendly);
      return false;
    } finally {
      setBusyKey('');
    }
  };

  const markThreadRead = async (thread) => {
    setBusyKey(`read-${thread.id}`);
    try {
      const res = await fetch('/api/messages', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ withProfileId: thread.otherId, studentId: thread.studentId || undefined }),
      });
      if (!res.ok) throw new Error('update_failed');
      setThreads((prev) =>
        prev.map((t) =>
          t.id === thread.id
            ? {
                ...t,
                unreadCount: 0,
                messages: (t.messages || []).map((m) =>
                  m.direction === 'received' && !m.readAt
                    ? { ...m, readAt: new Date().toISOString() }
                    : m
                ),
              }
            : t
        )
      );
      showToast(ur ? 'پیغامات پڑھے ہوئے نشان زد ہو گئے' : 'Conversation marked as read');
    } catch {
      showToast(ur ? 'پیغام اپ ڈیٹ نہیں ہو سکا' : 'Conversation could not be updated');
    } finally {
      setBusyKey('');
    }
  };

  const downloadAttachment = async (attachment) => {
    try {
      await openSignedDownload(attachment.downloadUrl);
    } catch {
      showToast(ur ? 'منسلک فائل کھولی نہیں جا سکی' : 'Attachment could not be opened');
    }
  };

  const submitNew = async (e) => {
    e.preventDefault();
    const ok = await send({
      target: composer.target,
      subject: composer.subject,
      body: composer.body,
      file: composerFile,
      key: 'new',
    });
    if (ok) {
      setComposer((prev) => ({ ...prev, subject: '', body: '' }));
      setComposerFile(null);
    }
  };

  const submitReply = async (e, thread) => {
    e.preventDefault();
    const draft = reply[thread.id] || '';
    const ok = await send({
      thread,
      body: draft,
      file: replyFiles[thread.id] || null,
      key: `reply-${thread.id}`,
    });
    if (ok) {
      setReply((prev) => ({ ...prev, [thread.id]: '' }));
      setReplyFiles((prev) => ({ ...prev, [thread.id]: null }));
    }
  };

  return (
    <Card>
      <div className="card-head">
        <div>
          <h3>{mode === 'parent' ? (ur ? 'اساتذہ سے گفتگو' : 'Teacher Conversations') : ur ? 'والدین سے گفتگو' : 'Parent Conversations'}</h3>
          <p style={{ color: 'var(--muted)', margin: '4px 0 0', fontSize: '0.85rem' }}>
            {ur
              ? 'موضوع کے ساتھ گفتگو کے دھاگے، فائل منسلک کریں اور غیر پڑھے پیغامات کا ریکارڈ رکھیں۔'
              : 'Threaded conversations with subjects, file attachments, and unread tracking.'}
          </p>
        </div>
        <Badge tone={threads.some((t) => t.unreadCount > 0) ? 'amber' : 'green'}>
          {threads.reduce((sum, t) => sum + (t.unreadCount || 0), 0)} {ur ? 'غیر پڑھے' : 'unread'}
        </Badge>
      </div>

      {error && (
        <p className="alert red" role="alert">
          {error}
        </p>
      )}

      {!threads.length ? (
        <p style={{ color: 'var(--muted)', margin: 0 }}>
          {ur ? 'ابھی کوئی گفتگو نہیں۔ نیچے نیا پیغام بھیجیں۔' : 'No conversations yet. Start one below.'}
        </p>
      ) : (
        <div className="list-stack" style={{ marginBottom: 20 }}>
          {threads.map((thread) => {
            const open = expandedId === thread.id;
            return (
              <div key={thread.id} className="portal-soft" style={{ padding: 14 }}>
                <div className="row-item" style={{ alignItems: 'center', gap: 10 }}>
                  <button
                    type="button"
                    className="text-link"
                    style={{ background: 'none', border: 0, cursor: 'pointer', textAlign: 'start', padding: 0 }}
                    onClick={() => setExpandedId(open ? null : thread.id)}
                    aria-expanded={open}
                  >
                    <strong>{thread.otherName || (ur ? 'گفتگو' : 'Conversation')}</strong>
                    <span style={{ display: 'block', color: 'var(--muted)', fontSize: '0.8rem' }}>
                      {thread.subject}
                      {thread.studentName ? ` · ${ur ? 'طالب علم' : 'Student'}: ${thread.studentName}` : ''}
                    </span>
                  </button>
                  <div className="actions-row">
                    {thread.unreadCount > 0 && (
                      <Badge tone="amber">
                        {thread.unreadCount} {ur ? 'نئے' : 'new'}
                      </Badge>
                    )}
                    {thread.unreadCount > 0 && (
                      <Button size="sm" variant="ghost" disabled={busyKey === `read-${thread.id}`} onClick={() => markThreadRead(thread)}>
                        {ur ? 'پڑھا ہوا نشان زد کریں' : 'Mark read'}
                      </Button>
                    )}
                    <Button size="sm" variant="ghost" onClick={() => setExpandedId(open ? null : thread.id)}>
                      {open ? (ur ? 'بند کریں' : 'Hide') : ur ? 'دیکھیں' : 'View'}
                    </Button>
                  </div>
                </div>

                {open && (
                  <div style={{ marginTop: 12 }}>
                    <div className="list-stack" style={{ gap: 8, marginBottom: 12 }}>
                      {(thread.messages || []).map((m) => (
                        <div
                          key={m.id}
                          style={{
                            padding: '8px 10px',
                            borderRadius: 10,
                            background: m.direction === 'sent' ? 'rgba(99,102,241,0.08)' : 'var(--surface, #fff)',
                            border: '1px solid var(--border, #e5e7eb)',
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                            <strong style={{ fontSize: '0.85rem' }}>
                              {m.direction === 'sent' ? (ur ? 'آپ' : 'You') : m.senderName || thread.otherName || (ur ? 'وصول کنندہ' : 'Recipient')}
                            </strong>
                            <small style={{ color: 'var(--muted)' }}>
                              {m.createdAt ? new Date(m.createdAt).toLocaleString(ur ? 'ur-PK' : 'en-GB') : ''}
                            </small>
                          </div>
                          {m.body && (
                            <p style={{ margin: '4px 0', whiteSpace: 'pre-wrap', fontSize: '0.9rem' }}>{m.body}</p>
                          )}
                          {m.attachment && (
                            <Button size="sm" variant="ghost" onClick={() => downloadAttachment(m.attachment)}>
                              {ur ? 'منسلک فائل ڈاؤن لوڈ کریں' : 'Open attachment'}: {m.attachment.name}
                            </Button>
                          )}
                        </div>
                      ))}
                    </div>
                    <form onSubmit={(e) => submitReply(e, thread)}>
                      <FormField label={ur ? 'جواب لکھیں' : 'Reply'} htmlFor={`reply-${thread.id}`}>
                        <Textarea
                          id={`reply-${thread.id}`}
                          rows={2}
                          value={reply[thread.id] || ''}
                          onChange={(e) => setReply((prev) => ({ ...prev, [thread.id]: e.target.value }))}
                        />
                      </FormField>
                      <div className="actions-row" style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
                        <label style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>
                          {ur ? 'فائل منسلک کریں (اختیاری)' : 'Attach file (optional)'}
                          <input
                            type="file"
                            aria-label={ur ? 'منسلک فائل' : 'Attachment'}
                            onChange={(e) => setReplyFiles((prev) => ({ ...prev, [thread.id]: e.target.files?.[0] || null }))}
                            style={{ marginInlineStart: 8 }}
                          />
                        </label>
                        <Button type="submit" size="sm" disabled={busyKey === `reply-${thread.id}`}>
                          {busyKey === `reply-${thread.id}`
                            ? ur ? 'بھیجا جا رہا ہے…' : 'Sending…'
                            : ur ? 'جواب بھیجیں' : 'Send Reply'}
                        </Button>
                      </div>
                    </form>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <form onSubmit={submitNew} style={{ borderTop: '1px solid var(--border, #e5e7eb)', paddingTop: 16 }}>
        <h4 style={{ margin: '0 0 10px' }}>{ur ? 'نیا پیغام' : 'New Message'}</h4>
        {!targetOptions.length ? (
          <p style={{ color: 'var(--muted)', margin: 0 }}>
            {mode === 'parent'
              ? ur
                ? 'آپ کے بچوں کا ریکارڈ موجود نہیں، پیغام نہیں بھیجا جا سکتا۔'
                : 'No linked children were found, so a message cannot be addressed.'
              : ur
                ? 'آپ کی کلاسوں کے والدین موجود نہیں۔'
                : 'No parent contacts are linked to your classes yet.'}
          </p>
        ) : (
          <>
            <div className="grid grid-2">
              <FormField label={mode === 'parent' ? (ur ? 'بچہ' : 'Child') : ur ? 'والدین / بچہ' : 'Parent / Child'} htmlFor="msg-target">
                <Select
                  id="msg-target"
                  value={composer.target}
                  onChange={(e) => setComposer({ ...composer, target: e.target.value })}
                >
                  {targetOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </Select>
              </FormField>
              <FormField label={ur ? 'موضوع (اختیاری)' : 'Subject (optional)'} htmlFor="msg-subject">
                <Input
                  id="msg-subject"
                  value={composer.subject}
                  maxLength={140}
                  onChange={(e) => setComposer({ ...composer, subject: e.target.value })}
                />
              </FormField>
            </div>
            <FormField label={ur ? 'پیغام' : 'Message'} htmlFor="msg-body">
              <Textarea
                id="msg-body"
                rows={2}
                value={composer.body}
                maxLength={2000}
                onChange={(e) => setComposer({ ...composer, body: e.target.value })}
              />
            </FormField>
            <div className="actions-row" style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
              <label style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>
                {ur ? 'فائل منسلک کریں' : 'Attach file'}
                <input
                  type="file"
                  aria-label={ur ? 'فائل منسلک کریں' : 'Attach file'}
                  onChange={(e) => setComposerFile(e.target.files?.[0] || null)}
                  style={{ marginInlineStart: 8 }}
                />
              </label>
              <Button type="submit" size="sm" disabled={busyKey === 'new'}>
                {busyKey === 'new' ? (ur ? 'بھیجا جا رہا ہے…' : 'Sending…') : ur ? 'پیغام بھیجیں' : 'Send Message'}
              </Button>
            </div>
          </>
        )}
      </form>
    </Card>
  );
}
