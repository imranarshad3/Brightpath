import 'server-only';
import { supabaseAdmin } from './supabase/admin';

export const MAX_MESSAGE_BODY = 2000;
export const MAX_MESSAGE_SUBJECT = 140;
export const MAX_ATTACHMENT_BYTES = 10 * 1024 * 1024;

export const MESSAGE_MIME_TO_EXT = {
  'application/pdf': 'pdf',
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'application/msword': 'doc',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
  'text/plain': 'txt',
};

export function threadKeyFor(a, b, studentId) {
  const sorted = [a || '', b || ''].sort().join(':');
  return `${sorted}:${studentId || 'general'}`;
}

export function shapeMessageRow(row, profileId, people = new Map(), studentNames = new Map()) {
  const otherId = row.sender_id === profileId ? row.recipient_id : row.sender_id;
  const other = people.get(otherId);
  return {
    id: row.id,
    threadKey: threadKeyFor(row.sender_id, row.recipient_id, row.student_id),
    senderId: row.sender_id,
    recipientId: row.recipient_id,
    senderName: people.get(row.sender_id)?.full_name || null,
    recipientName: people.get(row.recipient_id)?.full_name || null,
    otherId,
    otherName: other?.full_name || null,
    otherRole: other?.role || null,
    direction: row.sender_id === profileId ? 'sent' : 'received',
    subject: row.subject || null,
    studentId: row.student_id || null,
    studentName: row.student_id ? studentNames.get(row.student_id) || null : null,
    body: row.body,
    readAt: row.read_at || null,
    attachment: row.attachment_path
      ? {
          path: row.attachment_path,
          name: row.attachment_name || 'Attachment',
          mime: row.attachment_mime || null,
          size: row.attachment_size || null,
          downloadUrl: `/api/messages/attachment?path=${encodeURIComponent(row.attachment_path)}`,
        }
      : null,
    createdAt: row.created_at,
  };
}

/**
 * Load all conversations for a signed-in parent or teacher, grouped into
 * threads keyed by the two participants and the student context.
 */
export async function getMessagingOverview(profile, db = null) {
  const client = db || supabaseAdmin();
  if (!profile || !['parent', 'teacher'].includes(profile.role)) {
    return { messages: [], threads: [] };
  }

  const { data, error } = await client
    .from('messages')
    .select('*')
    .or(`sender_id.eq.${profile.id},recipient_id.eq.${profile.id}`)
    .order('created_at', { ascending: true })
    .limit(300);
  if (error) throw error;

  // Enforce participant scope in JS as well (defense in depth + mock friendly).
  const rows = (data || []).filter(
    (m) => m.sender_id === profile.id || m.recipient_id === profile.id
  );

  const peopleIds = [...new Set(rows.flatMap((m) => [m.sender_id, m.recipient_id]).filter(Boolean))];
  const studentIds = [...new Set(rows.map((m) => m.student_id).filter(Boolean))];

  const [peopleRes, studentsRes] = await Promise.all([
    peopleIds.length
      ? client.from('profiles').select('id, full_name, role, email').in('id', peopleIds)
      : Promise.resolve({ data: [] }),
    studentIds.length
      ? client.from('profiles').select('id, full_name, class_name').in('id', studentIds)
      : Promise.resolve({ data: [] }),
  ]);

  const people = new Map();
  for (const p of peopleRes.data || []) people.set(p.id, p);
  if (!people.has(profile.id)) {
    people.set(profile.id, {
      id: profile.id,
      full_name: profile.full_name,
      role: profile.role,
    });
  }
  const studentNames = new Map((studentsRes.data || []).map((s) => [s.id, s.full_name]));

  const messages = rows.map((row) => shapeMessageRow(row, profile.id, people, studentNames));

  const byThread = new Map();
  for (const msg of messages) {
    if (!byThread.has(msg.threadKey)) {
      byThread.set(msg.threadKey, {
        id: msg.threadKey,
        threadKey: msg.threadKey,
        otherId: msg.otherId,
        otherName: msg.otherName,
        otherRole: msg.otherRole,
        studentId: msg.studentId,
        studentName: msg.studentName,
        subject: msg.subject || null,
        unreadCount: 0,
        messages: [],
        lastMessage: null,
        lastAt: null,
      });
    }
    const thread = byThread.get(msg.threadKey);
    thread.messages.push(msg);
    if (!thread.subject && msg.subject) thread.subject = msg.subject;
    if (msg.direction === 'received' && !msg.readAt) thread.unreadCount += 1;
    thread.lastMessage = msg;
    thread.lastAt = msg.createdAt;
  }

  const threads = [...byThread.values()]
    .map((thread) => ({
      ...thread,
      subject:
        thread.subject ||
        (thread.studentName
          ? `Regarding ${thread.studentName}`
          : profile.role === 'parent'
            ? `Message to ${thread.otherName || 'class teacher'}`
            : `Message from ${thread.otherName || 'parent'}`),
    }))
    .sort((a, b) => String(b.lastAt || '').localeCompare(String(a.lastAt || '')));

  return { messages, threads };
}
