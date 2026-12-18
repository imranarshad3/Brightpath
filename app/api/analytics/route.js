import { NextResponse } from 'next/server';
import { getCurrentProfile } from '@/lib/auth';
import { canViewAnalytics } from '@/lib/permissions';
import { getCampusAnalytics } from '@/lib/analytics';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const profile = await getCurrentProfile();
    if (!profile) {
      return NextResponse.json({ error: 'unauthenticated' }, { status: 401 });
    }
    if (!canViewAnalytics(profile.role)) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }

    const analytics = await getCampusAnalytics(profile);
    return NextResponse.json({ analytics });
  } catch (err) {
    console.error('GET /api/analytics', err);
    return NextResponse.json({ error: 'analytics_unavailable' }, { status: 500 });
  }
}
