import 'server-only';
import { supabaseAdmin } from './supabase/admin';

/**
 * Extract request metadata for audit trails. Safe when called without a
 * Request (e.g. internal jobs or unit tests).
 */
export function auditRequestMeta(request) {
  if (!request || typeof request.headers?.get !== 'function') {
    return { ip: null, userAgent: null };
  }
  const forwarded = request.headers.get('x-forwarded-for');
  const ip = (forwarded ? forwarded.split(',')[0].trim() : null) || request.headers.get('x-real-ip') || null;
  const userAgent = request.headers.get('user-agent') || null;
  return { ip, userAgent };
}

/**
 * Write an audit trail row. Never throws: audit logging must not turn a
 * successful school operation into a failed request.
 */
export async function logAudit({
  profile = null,
  action,
  entityType = null,
  entityId = null,
  summary = null,
  metadata = {},
  request = null,
} = {}) {
  if (!action || typeof action !== 'string') return null;
  try {
    const db = supabaseAdmin();
    const { ip, userAgent } = auditRequestMeta(request);
    const insert = {
      actor_id: profile?.id || null,
      actor_role: profile?.role || null,
      action,
      entity_type: entityType,
      entity_id: entityId != null ? String(entityId) : null,
      summary: summary ? String(summary).slice(0, 500) : null,
      metadata: metadata && typeof metadata === 'object' ? metadata : {},
      ip,
      user_agent: userAgent ? String(userAgent).slice(0, 300) : null,
    };
    const { data, error } = await db.from('audit_logs').insert(insert).select().single();
    if (error) {
      console.warn('audit log warning:', error.message || error);
      return null;
    }
    return data;
  } catch (err) {
    console.warn('audit log warning:', err?.message || err);
    return null;
  }
}

/**
 * Read audit logs for leadership. Filters are optional and bounded.
 */
export async function getAuditLogs({
  limit = 100,
  action = null,
  actorId = null,
  entityType = null,
  entityId = null,
  from = null,
  to = null,
} = {}) {
  const db = supabaseAdmin();
  const safeLimit = Number.isFinite(Number(limit))
    ? Math.min(Math.max(Math.trunc(Number(limit)), 1), 200)
    : 100;

  let query = db.from('audit_logs').select('*').order('created_at', { ascending: false }).limit(safeLimit);
  if (action) query = query.eq('action', String(action));
  if (actorId) query = query.eq('actor_id', String(actorId));
  if (entityType) query = query.eq('entity_type', String(entityType));
  if (entityId) query = query.eq('entity_id', String(entityId));
  if (from) query = query.gte('created_at', String(from));
  if (to) query = query.lte('created_at', String(to));

  const { data, error } = await query;
  if (error) throw error;

  const rows = data || [];
  const actorIds = [...new Set(rows.map((r) => r.actor_id).filter(Boolean))];
  let actors = new Map();
  if (actorIds.length) {
    const { data: profiles, error: profileError } = await db
      .from('profiles')
      .select('id, full_name, email, role')
      .in('id', actorIds);
    if (profileError) throw profileError;
    actors = new Map((profiles || []).map((p) => [p.id, p]));
  }

  return rows.map((row) => ({
    ...row,
    actorName: actors.get(row.actor_id)?.full_name || null,
    actorEmail: actors.get(row.actor_id)?.email || null,
  }));
}
