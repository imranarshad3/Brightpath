import 'server-only';
import { supabaseAdmin } from './supabase/admin';

/**
 * Multi-channel notification delivery (email via Resend, WhatsApp Cloud API,
 * generic push webhook). Providers are only treated as enabled when their
 * credentials are configured; every configured attempt is written to
 * `notification_deliveries` for admin review.
 */

const TIMEOUT_MS = 6000;

export function getDeliveryProviderStatus() {
  return {
    email: Boolean(process.env.RESEND_API_KEY && process.env.NOTIFICATION_EMAIL_FROM),
    whatsapp: Boolean(
      process.env.WHATSAPP_ACCESS_TOKEN &&
        process.env.WHATSAPP_PHONE_NUMBER_ID
    ),
    push: Boolean(process.env.PUSH_WEBHOOK_URL),
    providers: {
      email: 'resend',
      whatsapp: 'meta_whatsapp',
      push: 'webhook',
    },
  };
}

function normalizeWhatsAppNumber(raw, defaultCountryCode) {
  const digits = String(raw || '').replace(/[^\d+]/g, '');
  if (!digits) return null;
  if (digits.startsWith('+')) return digits.slice(1);
  if (digits.startsWith('00')) return digits.slice(2);
  const cc = String(defaultCountryCode || '92').replace(/\D/g, '') || '92';
  if (digits.startsWith(cc) && digits.length >= cc.length + 8) return digits;
  if (digits.startsWith('0')) return `${cc}${digits.slice(1)}`;
  return `${cc}${digits}`;
}

async function fetchWithTimeout(url, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function sendEmail({ notification, profile }) {
  if (!profile?.email) return { skipped: true, error: 'missing_destination' };
  const from = process.env.NOTIFICATION_EMAIL_FROM;
  const apiKey = process.env.RESEND_API_KEY;
  if (!from || !apiKey) return { skipped: true, error: 'provider_not_configured' };

  const subject = notification.title || 'BrightPath School Update';
  const lines = [notification.body, notification.body_ur].filter(Boolean);
  const html = `<div style="font-family:system-ui,sans-serif;line-height:1.5">
    <h2 style="margin:0 0 8px">${escapeHtml(notification.title || '')}</h2>
    ${lines.map((line) => `<p style="margin:0 0 8px">${escapeHtml(String(line))}</p>`).join('')}
    <p style="color:#6b7280;font-size:12px">BrightPath School &amp; LMS</p>
  </div>`;

  const res = await fetchWithTimeout('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from,
      to: [profile.email],
      subject,
      html,
      text: `${subject}\n\n${lines.join('\n')}`,
    }),
  });
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    return { skipped: false, ok: false, error: payload.message || `resend_${res.status}` };
  }
  return { skipped: false, ok: true, providerMessageId: payload.id || null };
}

async function sendWhatsApp({ notification, profile }) {
  const token = process.env.WHATSAPP_ACCESS_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  if (!token || !phoneNumberId) return { skipped: true, error: 'provider_not_configured' };
  const to = normalizeWhatsAppNumber(profile?.phone, process.env.WHATSAPP_DEFAULT_COUNTRY_CODE);
  if (!to) return { skipped: true, error: 'missing_destination' };

  const text = [notification.title, notification.body].filter(Boolean).join('\n');
  const res = await fetchWithTimeout(
    `https://graph.facebook.com/v20.0/${encodeURIComponent(phoneNumberId)}/messages`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to,
        type: 'text',
        text: { preview_url: false, body: text.slice(0, 4000) },
      }),
    }
  );
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      skipped: false,
      ok: false,
      error: payload?.error?.message || `whatsapp_${res.status}`,
    };
  }
  return {
    skipped: false,
    ok: true,
    providerMessageId: payload?.messages?.[0]?.id || null,
  };
}

async function sendPush({ notification, profile }) {
  const url = process.env.PUSH_WEBHOOK_URL;
  if (!url) return { skipped: true, error: 'provider_not_configured' };
  const headers = { 'Content-Type': 'application/json' };
  if (process.env.PUSH_WEBHOOK_TOKEN) {
    headers.Authorization = `Bearer ${process.env.PUSH_WEBHOOK_TOKEN}`;
  }
  const res = await fetchWithTimeout(url, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      userId: profile.id,
      notificationId: notification.id,
      title: notification.title,
      body: notification.body,
      titleUr: notification.title_ur || null,
      bodyUr: notification.body_ur || null,
      type: notification.type || 'info',
      relatedId: notification.related_id || null,
      createdAt: notification.created_at,
    }),
  });
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    return { skipped: false, ok: false, error: payload.message || `push_${res.status}` };
  }
  return { skipped: false, ok: true, providerMessageId: payload.id || payload.messageId || null };
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function recordDelivery(db, row) {
  try {
    await db.from('notification_deliveries').insert(row);
  } catch (err) {
    console.warn('notification delivery log warning:', err?.message || err);
  }
}

/**
 * Attempt delivery for a notification on every configured channel.
 * Returns the recorded delivery rows. Never throws.
 */
export async function deliverNotification({ notification, profile } = {}) {
  if (!notification || !profile?.id) return [];
  const status = getDeliveryProviderStatus();
  const enabled = [
    ['email', status.email, sendEmail],
    ['whatsapp', status.whatsapp, sendWhatsApp],
    ['push', status.push, sendPush],
  ].filter(([, on]) => on);

  if (!enabled.length) return [];
  const db = supabaseAdmin();
  const results = [];

  await Promise.all(
    enabled.map(async ([channel, , sender]) => {
      let outcome;
      try {
        outcome = await sender({ notification, profile });
      } catch (err) {
        outcome = { skipped: false, ok: false, error: err?.name === 'AbortError' ? 'timeout' : err?.message || 'send_failed' };
      }
      const row = {
        notification_id: notification.id,
        user_id: profile.id,
        channel,
        destination:
          channel === 'email'
            ? profile.email || null
            : channel === 'whatsapp'
              ? profile.phone || null
              : `user:${profile.id}`,
        status: outcome.skipped ? 'skipped' : outcome.ok ? 'sent' : 'failed',
        provider:
          channel === 'email' ? 'resend' : channel === 'whatsapp' ? 'meta_whatsapp' : 'webhook',
        provider_message_id: outcome.providerMessageId || null,
        error: outcome.error || null,
      };
      await recordDelivery(db, row);
      results.push(row);
    })
  );

  return results;
}
