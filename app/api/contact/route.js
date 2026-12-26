import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { logAudit } from '@/lib/audit';

export const dynamic = 'force-dynamic';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Public contact form on /contact. Messages land in `contact_messages`,
 * where admin and principal can read them.
 */
export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const phone = String(body.phone || '').trim();
    const subject = String(body.subject || '').trim();
    const message = String(body.message || body.body || '').trim();

    if (name.length < 2) {
      return NextResponse.json({ error: 'name_required' }, { status: 422 });
    }
    if (message.length < 10) {
      return NextResponse.json({ error: 'message_required' }, { status: 422 });
    }
    if (email && !EMAIL_RE.test(email)) {
      return NextResponse.json({ error: 'email_invalid' }, { status: 422 });
    }

    const { data, error } = await supabaseAdmin()
      .from('contact_messages')
      .insert({
        name,
        email: email || null,
        phone: phone || null,
        subject: subject || null,
        message,
      })
      .select('id, created_at')
      .single();

    if (error) throw error;

    await logAudit({
      profile: null,
      action: 'contact.message',
      entityType: 'contact_message',
      entityId: data.id,
      summary: `New contact message from ${name}`,
    }).catch(() => {});

    return NextResponse.json({ status: 'received' }, { status: 201 });
  } catch (err) {
    console.error('POST /api/contact', err);
    return NextResponse.json({ error: 'message_failed' }, { status: 500 });
  }
}
