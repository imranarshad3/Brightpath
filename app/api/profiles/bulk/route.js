import { NextResponse } from 'next/server';
import { getCurrentProfile } from '@/lib/auth';
import { canManageProfiles } from '@/lib/permissions';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { logAudit } from '@/lib/audit';
import {
  parseCsvObjects,
  normalizeProfileImportRow,
  toCsv,
} from '@/lib/csv';

export const dynamic = 'force-dynamic';

const MAX_ROWS = 500;
const EXPORT_COLUMNS = [
  { key: 'role', label: 'role' },
  { key: 'full_name', label: 'full_name' },
  { key: 'email', label: 'email' },
  { key: 'phone', label: 'phone' },
  { key: 'section', label: 'section' },
  { key: 'class_name', label: 'class_name' },
];

async function readImportPayload(request) {
  const contentType = request.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    const body = await request.json().catch(() => ({}));
    return { csv: String(body.csv || ''), dryRun: Boolean(body.dryRun) };
  }
  const csv = await request.text();
  const { searchParams } = new URL(request.url);
  return { csv, dryRun: searchParams.get('dryRun') === 'true' };
}

export async function GET(request) {
  try {
    const profile = await getCurrentProfile();
    if (!profile) {
      return NextResponse.json({ error: 'unauthenticated' }, { status: 401 });
    }
    if (!canManageProfiles(profile.role)) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const roleFilter = String(searchParams.get('role') || '').trim().toLowerCase();

    const db = supabaseAdmin();
    let query = db
      .from('profiles')
      .select('role, full_name, email, phone, section, class_name, created_at')
      .order('created_at', { ascending: false });
    if (roleFilter) query = query.eq('role', roleFilter);

    const { data, error } = await query;
    if (error) throw error;

    const csv = toCsv(data || [], EXPORT_COLUMNS);
    const stamp = new Date().toISOString().slice(0, 10);
    return new NextResponse(`\uFEFF${csv}`, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="brightpath-profiles-${stamp}.csv"`,
        'Cache-Control': 'no-store',
      },
    });
  } catch (err) {
    console.error('GET /api/profiles/bulk', err);
    return NextResponse.json({ error: 'export_failed' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const profile = await getCurrentProfile();
    if (!profile) {
      return NextResponse.json({ error: 'unauthenticated' }, { status: 401 });
    }
    if (!canManageProfiles(profile.role)) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }

    const { csv, dryRun } = await readImportPayload(request);
    const parsed = parseCsvObjects(csv);
    if (!parsed.length) {
      return NextResponse.json({ error: 'csv_required' }, { status: 400 });
    }
    if (parsed.length > MAX_ROWS) {
      return NextResponse.json({ error: 'too_many_rows', max: MAX_ROWS }, { status: 422 });
    }

    const invalid = [];
    const valid = [];
    parsed.forEach((row, index) => {
      const normalized = normalizeProfileImportRow(row, index);
      if (normalized.errors.length) {
        invalid.push({
          rowNumber: normalized.rowNumber,
          errors: normalized.errors,
        });
      } else {
        valid.push({ rowNumber: normalized.rowNumber, value: normalized.value });
      }
    });

    if (dryRun) {
      return NextResponse.json({
        dryRun: true,
        total: parsed.length,
        valid: valid.length,
        invalid,
      });
    }

    const db = supabaseAdmin();
    const { data: existing, error: existingError } = await db
      .from('profiles')
      .select('email');
    if (existingError) throw existingError;

    const seenEmails = new Set(
      (existing || [])
        .map((row) => String(row.email || '').trim().toLowerCase())
        .filter(Boolean)
    );

    const created = [];
    const skipped = [];
    for (const entry of valid) {
      const value = entry.value;
      const emailKey = value.email ? value.email.toLowerCase() : '';
      if (emailKey && seenEmails.has(emailKey)) {
        skipped.push({ rowNumber: entry.rowNumber, error: 'duplicate_email' });
        continue;
      }

      const insert = {
        clerk_user_id: `manual:${value.role}:${crypto.randomUUID()}`,
        role: value.role,
        full_name: value.full_name,
        email: value.email,
        phone: value.phone,
        section: value.section,
        class_name: value.class_name,
      };

      const { data, error } = await db
        .from('profiles')
        .insert(insert)
        .select()
        .single();
      if (error) {
        skipped.push({ rowNumber: entry.rowNumber, error: 'insert_failed' });
        continue;
      }
      if (emailKey) seenEmails.add(emailKey);
      created.push(data);
    }

    await logAudit({
      profile,
      action: 'profiles.bulk_imported',
      entityType: 'profile',
      summary: `Imported ${created.length} of ${parsed.length} profile rows from CSV`,
      metadata: {
        total: parsed.length,
        created: created.length,
        skipped: skipped.length,
        invalid: invalid.length,
      },
      request,
    });

    return NextResponse.json({
      success: true,
      total: parsed.length,
      created: created.length,
      skipped,
      invalid,
      profiles: created,
    });
  } catch (err) {
    console.error('POST /api/profiles/bulk', err);
    return NextResponse.json({ error: 'import_failed' }, { status: 500 });
  }
}
