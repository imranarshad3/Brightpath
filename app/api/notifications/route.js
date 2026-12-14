import { NextResponse } from 'next/server';
import { getCurrentProfile } from '@/lib/auth';
import {
  getMyNotifications,
  markNotificationsRead,
  markAllNotificationsRead,
  getUnreadNotificationCount,
} from '@/lib/notifications';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    const profile = await getCurrentProfile();
    if (!profile) {
      return NextResponse.json({ error: 'unauthenticated' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const unreadOnly = searchParams.get('unread') === 'true';
    const rawLimit = Number.parseInt(searchParams.get('limit') || '50', 10);
    const limit = Number.isFinite(rawLimit) ? Math.min(Math.max(rawLimit, 1), 100) : 50;

    const [notifications, unreadCount] = await Promise.all([
      getMyNotifications({ profile, limit, unreadOnly }),
      getUnreadNotificationCount({ profile }),
    ]);

    return NextResponse.json({ notifications, unreadCount });
  } catch (err) {
    console.error('GET /api/notifications', err);
    return NextResponse.json({ error: 'notifications_unavailable' }, { status: 500 });
  }
}

export async function PATCH(request) {
  try {
    const profile = await getCurrentProfile();
    if (!profile) {
      return NextResponse.json({ error: 'unauthenticated' }, { status: 401 });
    }

    const body = await request.json().catch(() => ({}));
    const { ids, all } = body;

    if (all === true) {
      await markAllNotificationsRead({ profile });
    } else if (
      Array.isArray(ids) &&
      ids.length > 0 &&
      ids.every((id) => typeof id === 'string' && id.trim().length > 0)
    ) {
      await markNotificationsRead({ profile, ids });
    } else {
      return NextResponse.json({ error: 'invalid_request' }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('PATCH /api/notifications', err);
    return NextResponse.json({ error: 'update_failed' }, { status: 500 });
  }
}
