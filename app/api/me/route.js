import { NextResponse } from 'next/server';
import { getCurrentProfile } from '../../../lib/auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const profile = await getCurrentProfile();
    if (!profile) {
      return NextResponse.json({ error: 'unauthenticated' }, { status: 401 });
    }
    return NextResponse.json({ profile });
  } catch (err) {
    console.error('GET /api/me', err);
    return NextResponse.json({ error: 'profile_unavailable' }, { status: 500 });
  }
}
