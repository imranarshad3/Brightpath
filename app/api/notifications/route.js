import { NextResponse } from 'next/server';
import { getMyNotifications, markNotificationsRead, markAllNotificationsRead, getUnreadNotificationCount } from '../../../lib/notifications';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const unreadOnly = searchParams.get('unread') === 'true';
    const limit = parseInt(searchParams.get('limit') || '50', 10);

    const notifications = await getMyNotifications({ limit, unreadOnly });
    const unreadCount = await getUnreadNotificationCount();

    return NextResponse.json({ notifications, unreadCount });
  } catch (err) {
    console.error('GET /api/notifications', err);
    return NextResponse.json({ error: 'notifications_unavailable' }, { status: 500 });
  }
}

export async function PATCH(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const { ids, all } = body;

    if (all) {
      await markAllNotificationsRead();
    } else if (Array.isArray(ids) && ids.length > 0) {
      await markNotificationsRead({ ids });
    } else {
      return NextResponse.json({ error: 'invalid_request' }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('PATCH /api/notifications', err);
    return NextResponse.json({ error: 'update_failed' }, { status: 500 });
  }
}
