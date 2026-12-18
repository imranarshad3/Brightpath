import 'server-only';
import { getCurrentProfile } from './auth';
import { supabaseAdmin } from './supabase/admin';
import { deliverNotification } from './notificationDelivery';

/**
 * Create a notification for a specific user (by profile id) and attempt
 * delivery on configured external channels. Delivery failures never break
 * the in-app notification.
 */
export async function createNotification({ userId, title, titleUr, body, bodyUr, type = 'info', relatedId }) {
  const db = supabaseAdmin();
  const { data, error } = await db
    .from('notifications')
    .insert({
      user_id: userId,
      title,
      title_ur: titleUr || null,
      body,
      body_ur: bodyUr || null,
      type,
      related_id: relatedId || null,
    })
    .select()
    .single();

  if (error) throw error;

  try {
    const { data: recipient, error: recipientError } = await db
      .from('profiles')
      .select('id, email, phone, full_name')
      .eq('id', userId)
      .maybeSingle();
    if (!recipientError && recipient) {
      await deliverNotification({ notification: data, profile: recipient });
    }
  } catch (err) {
    console.warn('notification delivery warning:', err?.message || err);
  }

  return data;
}

/**
 * Create notifications for all users with a given role and attempt delivery.
 */
export async function createNotificationForRole({ role, title, titleUr, body, bodyUr, type = 'info' }) {
  const db = supabaseAdmin();
  const { data: profiles, error: profError } = await db
    .from('profiles')
    .select('id, email, phone, full_name')
    .eq('role', role);

  if (profError) throw profError;
  if (!profiles || profiles.length === 0) return [];

  const inserts = profiles.map((p) => ({
    user_id: p.id,
    title,
    title_ur: titleUr || null,
    body,
    body_ur: bodyUr || null,
    type,
  }));

  const { data, error } = await db.from('notifications').insert(inserts).select();
  if (error) throw error;

  try {
    const profileById = new Map(profiles.map((p) => [p.id, p]));
    await Promise.all(
      (data || []).map((notification) =>
        deliverNotification({
          notification,
          profile: profileById.get(notification.user_id),
        }).catch((err) => {
          console.warn('notification delivery warning:', err?.message || err);
          return [];
        })
      )
    );
  } catch (err) {
    console.warn('notification delivery warning:', err?.message || err);
  }

  return data;
}

/**
 * Get notifications for the current user (or a pre-resolved profile).
 */
export async function getMyNotifications({ profile: providedProfile, limit = 50, unreadOnly = false } = {}) {
  const profile = providedProfile ?? (await getCurrentProfile());
  if (!profile) return [];

  const safeLimit = Number.isFinite(limit) ? Math.min(Math.max(Math.trunc(limit), 1), 100) : 50;
  const db = supabaseAdmin();
  let query = db
    .from('notifications')
    .select('*')
    .eq('user_id', profile.id)
    .order('created_at', { ascending: false })
    .limit(safeLimit);

  if (unreadOnly) {
    query = query.eq('read', false);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

/**
 * Mark notifications as read.
 */
export async function markNotificationsRead({ profile: providedProfile, ids }) {
  if (!Array.isArray(ids) || ids.length === 0) return;
  const profile = providedProfile ?? (await getCurrentProfile());
  if (!profile) return;

  const db = supabaseAdmin();
  const { error } = await db
    .from('notifications')
    .update({ read: true })
    .eq('user_id', profile.id)
    .in('id', ids);

  if (error) throw error;
}

/**
 * Mark all notifications as read for current user.
 */
export async function markAllNotificationsRead({ profile: providedProfile } = {}) {
  const profile = providedProfile ?? (await getCurrentProfile());
  if (!profile) return;

  const db = supabaseAdmin();
  const { error } = await db
    .from('notifications')
    .update({ read: true })
    .eq('user_id', profile.id)
    .eq('read', false);

  if (error) throw error;
}

/**
 * Get unread count for current user.
 */
export async function getUnreadNotificationCount({ profile: providedProfile } = {}) {
  const profile = providedProfile ?? (await getCurrentProfile());
  if (!profile) return 0;

  const db = supabaseAdmin();
  const { count, error } = await db
    .from('notifications')
    .select('*', { head: true, count: 'exact' })
    .eq('user_id', profile.id)
    .eq('read', false);

  if (error) throw error;
  return count || 0;
}

/**
 * Recent notification delivery log rows for leadership review.
 */
export async function getNotificationDeliveries({ limit = 100, status = null, channel = null } = {}) {
  const db = supabaseAdmin();
  const safeLimit = Number.isFinite(Number(limit))
    ? Math.min(Math.max(Math.trunc(Number(limit)), 1), 200)
    : 100;
  let query = db
    .from('notification_deliveries')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(safeLimit);
  if (status) query = query.eq('status', String(status));
  if (channel) query = query.eq('channel', String(channel));

  const { data, error } = await query;
  if (error) throw error;

  const rows = data || [];
  const userIds = [...new Set(rows.map((r) => r.user_id).filter(Boolean))];
  const notifIds = [...new Set(rows.map((r) => r.notification_id).filter(Boolean))];
  const [profilesRes, notifRes] = await Promise.all([
    userIds.length
      ? db.from('profiles').select('id, full_name, email, role').in('id', userIds)
      : Promise.resolve({ data: [] }),
    notifIds.length
      ? db.from('notifications').select('id, title, type').in('id', notifIds)
      : Promise.resolve({ data: [] }),
  ]);
  const profileMap = new Map((profilesRes.data || []).map((p) => [p.id, p]));
  const notifMap = new Map((notifRes.data || []).map((n) => [n.id, n]));

  return rows.map((row) => ({
    ...row,
    userName: profileMap.get(row.user_id)?.full_name || null,
    userEmail: profileMap.get(row.user_id)?.email || null,
    userRole: profileMap.get(row.user_id)?.role || null,
    notificationTitle: notifMap.get(row.notification_id)?.title || null,
  }));
}
