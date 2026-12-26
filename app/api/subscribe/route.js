import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Public newsletter opt-in from the marketing pages.
 * Stores the address only — nothing else about the visitor is collected.
 */
export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const email = String(body.email || '').trim().toLowerCase();

    if (!EMAIL_RE.test(email) || email.length > 254) {
      return NextResponse.json({ error: 'email_invalid' }, { status: 422 });
    }

    const { error } = await supabaseAdmin()
      .from('newsletter_subscribers')
      .insert({ email, source: 'website' });

    if (error) {
      // Unique violation — already subscribed, treat as success for the visitor.
      if (error.code === '23505') {
        return NextResponse.json({ status: 'already_subscribed' }, { status: 409 });
      }
      throw error;
    }

    return NextResponse.json({ status: 'subscribed' }, { status: 201 });
  } catch (err) {
    console.error('POST /api/subscribe', err);
    return NextResponse.json({ error: 'subscribe_failed' }, { status: 500 });
  }
}
