import { NextResponse } from 'next/server';
import { getCurrentProfile } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const profile = await getCurrentProfile();
    if (!profile) {
      return NextResponse.json({ error: 'unauthenticated' }, { status: 401 });
    }

    const db = supabaseAdmin();
    let academicSummary = null;

    if (profile.role === 'student') {
      const [resultsRes, attendanceRes, feesRes, hwSubmissionsRes] = await Promise.all([
        db.from('results').select('*').eq('student_id', profile.id).order('created_at', { ascending: false }),
        db.from('attendance').select('*').eq('student_id', profile.id).order('date', { ascending: false }),
        db.from('fees').select('*').eq('student_id', profile.id).order('due_date', { ascending: false }),
        db.from('homework_submissions').select('*, homework(*)').eq('student_id', profile.id),
      ]);

      const attendanceRows = attendanceRes.data || [];
      const presentCount = attendanceRows.filter((a) => a.status === 'Present').length;
      const attendancePercentage = attendanceRows.length > 0 ? Math.round((presentCount / attendanceRows.length) * 100) : null;

      const feeRows = feesRes.data || [];
      const pendingFees = feeRows.filter((f) => f.status !== 'Paid').reduce((sum, f) => sum + (f.amount || 0), 0);

      const hwRows = hwSubmissionsRes.data || [];
      const totalStars = hwRows.reduce((sum, h) => sum + (h.stars || 0), 0);

      academicSummary = {
        results: resultsRes.data || [],
        attendance: attendanceRows,
        attendancePercentage,
        fees: feeRows,
        pendingFees,
        homeworkSubmissions: hwRows,
        totalStars,
      };
    }

    return NextResponse.json({ profile, academicSummary });
  } catch (err) {
    console.error('GET /api/me', err);
    return NextResponse.json({ error: 'profile_unavailable' }, { status: 500 });
  }
}

export async function PATCH(request) {
  try {
    const profile = await getCurrentProfile();
    if (!profile) {
      return NextResponse.json({ error: 'unauthenticated' }, { status: 401 });
    }

    const body = await request.json().catch(() => ({}));
    const patch = {};
    if (body.fullName !== undefined) {
      const name = String(body.fullName).trim();
      if (!name) return NextResponse.json({ error: 'name_required' }, { status: 400 });
      patch.full_name = name;
    }
    if (body.phone !== undefined) patch.phone = String(body.phone).trim() || null;
    patch.updated_at = new Date().toISOString();

    const { data, error } = await supabaseAdmin()
      .from('profiles')
      .update(patch)
      .eq('id', profile.id)
      .select()
      .single();
    if (error) throw error;

    return NextResponse.json({ profile: data });
  } catch (err) {
    console.error('PATCH /api/me', err);
    return NextResponse.json({ error: 'update_failed' }, { status: 500 });
  }
}
