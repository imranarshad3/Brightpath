import { NextResponse } from 'next/server';
import { getCurrentProfile } from '@/lib/auth';
import { canViewAuditLogs } from '@/lib/permissions';
import { getNotificationDeliveries } from '@/lib/notifications';
import { getDeliveryProviderStatus } from '@/lib/notificationDelivery';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    const profile = await getCurrentProfile();
    if (!profile) {
      return NextResponse.json({ error: 'unauthenticated' }, { status: 401 });
    }
    if (!canViewAuditLogs(profile.role)) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const deliveries = await getNotificationDeliveries({
      limit: searchParams.get('limit') || 100,
      status: searchParams.get('status') || null,
      channel: searchParams.get('channel') || null,
    });
    return NextResponse.json({
      providers: getDeliveryProviderStatus(),
      deliveries,
    });
  } catch (err) {
    console.error('GET /api/notifications/deliveries', err);
    return NextResponse.json({ error: 'deliveries_unavailable' }, { status: 500 });
  }
}
