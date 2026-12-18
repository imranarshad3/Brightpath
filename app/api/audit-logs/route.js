import { NextResponse } from 'next/server';
import { getCurrentProfile } from '@/lib/auth';
import { canViewAuditLogs } from '@/lib/permissions';
import { getAuditLogs } from '@/lib/audit';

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
    const rawLimit = Number.parseInt(searchParams.get('limit') || '100', 10);
    const logs = await getAuditLogs({
      limit: Number.isFinite(rawLimit) ? rawLimit : 100,
      action: searchParams.get('action') || null,
      actorId: searchParams.get('actorId') || null,
      entityType: searchParams.get('entityType') || null,
      entityId: searchParams.get('entityId') || null,
      from: searchParams.get('from') || null,
      to: searchParams.get('to') || null,
    });

    return NextResponse.json({ logs });
  } catch (err) {
    console.error('GET /api/audit-logs', err);
    return NextResponse.json({ error: 'audit_logs_unavailable' }, { status: 500 });
  }
}
