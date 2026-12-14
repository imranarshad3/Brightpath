'use server';
import { getCurrentProfile } from './auth';
import { supabaseAdmin } from './supabase/admin';

/**
 * Create a notification for a specific user (by profile id).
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
  return data;
}

/**
 * Create notifications for all users with a given role.
 */
export async function createNotificationForRole({ role, title, titleUr, body, bodyUr, type = 'info' }) {
  const db = supabaseAdmin();
  const { data: profiles, error: profError } = await db
    .from('profiles')
    .select('id')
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
  return data;
}

/**
 * Get notifications for the current user.
 */
export async function getMyNotifications({ limit = 50, unreadOnly = false } = {}) {
  const profile = await getCurrentProfile();
  if (!profile) return [];

  const db = supabaseAdmin();
  let query = db
    .from('notifications')
    .select('*')
    .eq('user_id', profile.id)
    .order('created_at', { ascending: false })
    .limit(limit);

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
export async function markNotificationsRead({ ids }) {
  const profile = await getCurrentProfile();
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
export async function markAllNotificationsRead() {
  const profile = await getCurrentProfile();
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
export async function getUnreadNotificationCount() {
  const profile = await getCurrentProfile();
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
