import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import sitemap from '@/app/sitemap';
import robots from '@/app/robots';

const rootDir = process.cwd();
const read = (rel) => fs.readFileSync(path.resolve(rootDir, rel), 'utf8');

describe('Database schema parity & constraints', () => {
  const schema = read('supabase/schema.sql');
  const extensions = read('supabase/schema_extensions.sql');

  it('allows all six application roles in profiles.role check constraint', () => {
    for (const role of ['student', 'parent', 'teacher', 'admin', 'principal', 'accountant']) {
      expect(schema).toContain(`'${role}'`);
    }
    expect(schema).toContain('profiles_role_check');
  });

  it('defines unique indexes matching lib/auth.js seedStudentDemo upserts', () => {
    expect(schema).toMatch(/create unique index if not exists idx_results_student_sub_exam\s+on public\.results \(student_id, subject, exam\)/i);
    expect(schema).toMatch(/create unique index if not exists idx_fees_student_invoice\s+on public\.fees \(student_id, invoice_no\)/i);
  });

  it('includes admissions review columns referenced by PATCH /api/admissions/[id]', () => {
    expect(schema).toMatch(/admissions[\s\S]*remarks\s+text/i);
    expect(schema).toMatch(/admissions[\s\S]*reviewed_by\s+uuid/i);
    expect(schema).toMatch(/admissions[\s\S]*reviewed_at\s+timestamptz/i);
  });

  it('keeps schema_extensions.sql consistent with schema.sql and free of auth.uid() UUID casts', () => {
    expect(extensions).not.toContain('auth.uid()');
    expect(extensions).toMatch(/notifications[\s\S]*related_id\s+text/i);
    expect(extensions).toMatch(/file_uploads[\s\S]*created_at\s+timestamptz/i);
  });
});

describe('Middleware & SEO route contracts', () => {
  it('protects all private portals and notifications in middleware.js', () => {
    const mw = read('middleware.js');
    for (const prefix of [
      '/student(.*)',
      '/parent(.*)',
      '/admin(.*)',
      '/teacher(.*)',
      '/principal(.*)',
      '/accountant(.*)',
      '/profile(.*)',
      '/results(.*)',
      '/rewards(.*)',
      '/quiz(.*)',
      '/timetable(.*)',
      '/fees(.*)',
      '/notifications(.*)',
    ]) {
      expect(mw).toContain(`'${prefix}'`);
    }
  });

  it('generates valid sitemap URLs without redirecting /login or /register pages', () => {
    const origin = 'https://brightpath.example';
    vi.stubEnv('NEXT_PUBLIC_APP_URL', origin);
    try {
      const entries = sitemap();
      const urls = entries.map((entry) => entry.url);
      expect(urls).not.toContain(`${origin}/login`);
      expect(urls).not.toContain(`${origin}/register`);
      expect(urls).toContain(`${origin}/calendar`);
      expect(urls).toContain(`${origin}/lms`);
      expect(urls).toContain(`${origin}/courses/mathematics`);
      expect(entries.every((entry) => !entry.lastModified)).toBe(true);
      expect(robots().sitemap).toBe(`${origin}/sitemap.xml`);
    } finally {
      vi.unstubAllEnvs();
    }
  });
});
