-- ============================================================================
-- BrightPath School & LMS — Schema Extensions
-- Phase 1-3: Notifications, Quiz Attempts, File Uploads, School Settings
-- Run in Supabase Dashboard → SQL Editor
-- ============================================================================

-- ---------------------------------------------------------------------------
-- Notifications table
-- ---------------------------------------------------------------------------

create table if not exists public.notifications (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references public.profiles (id) on delete cascade,
  title        text not null,
  title_ur     text,
  body         text,
  body_ur      text,
  type         text not null default 'info' check (type in ('info', 'success', 'warning', 'error', 'homework', 'fee', 'exam', 'message')),
  related_id   uuid, -- optional reference to homework_id, fee_id, etc.
  read         boolean not null default false,
  created_at   timestamptz not null default now()
);

create index if not exists idx_notifications_user on public.notifications (user_id, created_at desc);
create index if not exists idx_notifications_unread on public.notifications (user_id, read, created_at desc);

-- ---------------------------------------------------------------------------
-- Quiz attempts table
-- ---------------------------------------------------------------------------

create table if not exists public.quiz_attempts (
  id            uuid primary key default gen_random_uuid(),
  student_id    uuid not null references public.profiles (id) on delete cascade,
  section       text not null check (section in ('Primary', 'Middle', 'Secondary')),
  score         integer not null default 0 check (score between 0 and 100),
  total_questions integer not null default 0,
  correct       integer not null default 0,
  time_taken    integer not null default 0, -- seconds
  answers       jsonb not null default '{}',
  created_at    timestamptz not null default now()
);

create index if not exists idx_quiz_attempts_student on public.quiz_attempts (student_id, created_at desc);
create index if not exists idx_quiz_attempts_section on public.quiz_attempts (section, created_at desc);

-- ---------------------------------------------------------------------------
-- File uploads (homework submissions, receipts, etc.)
-- ---------------------------------------------------------------------------

create table if not exists public.file_uploads (
  id           uuid primary key default gen_random_uuid(),
  student_id   uuid references public.profiles (id) on delete set null,
  homework_id  uuid references public.homework (id) on delete set null,
  file_name    text not null,
  file_path    text not null, -- Supabase Storage path
  file_size    integer not null default 0,
  mime_type    text,
  uploaded_at  timestamptz not null default now()
);

create index if not exists idx_file_uploads_student on public.file_uploads (student_id);
create index if not exists idx_file_uploads_homework on public.file_uploads (homework_id);

-- ---------------------------------------------------------------------------
-- School settings (multi-school ready, session config)
-- ---------------------------------------------------------------------------

create table if not exists public.school_settings (
  id              uuid primary key default gen_random_uuid(),
  school_name     text not null default 'BrightPath School',
  campus          text default 'Lahore',
  academic_year   text not null default '2026–2027',
  primary_color   text default '#6e4cf5',
  enable_online_payment boolean not null default false,
  payment_gateway  text check (payment_gateway in ('jazzcash', 'easypaisa', 'stripe', 'none')) default 'none',
  updated_at      timestamptz not null default now()
);

insert into public.school_settings (school_name, campus, academic_year, primary_color)
values ('BrightPath School', 'Lahore', '2026–2027', '#6e4cf5')
on conflict do nothing;

-- ---------------------------------------------------------------------------
-- RLS for new tables
-- ---------------------------------------------------------------------------

alter table public.notifications        enable row level security;
alter table public.quiz_attempts        enable row level security;
alter table public.file_uploads         enable row level security;
alter table public.school_settings      enable row level security;

-- Notifications: users can read their own
drop policy if exists "users read own notifications" on public.notifications;
create policy "users read own notifications" on public.notifications
  for select using (auth.uid()::text = (select id from public.profiles where clerk_user_id = auth.uid() limit 1));

-- Quiz attempts: students read own, teachers/admins read all
drop policy if exists "students read own quiz attempts" on public.quiz_attempts;
create policy "students read own quiz attempts" on public.quiz_attempts
  for select using (auth.uid()::text = (select id from public.profiles where clerk_user_id = auth.uid() limit 1));

drop policy if exists "teachers read quiz attempts" on public.quiz_attempts;
create policy "teachers read quiz attempts" on public.quiz_attempts
  for select using (
    exists (
      select 1 from public.profiles
      where clerk_user_id = auth.uid() and role in ('teacher', 'admin', 'principal')
    )
  );

-- File uploads: students read own, teachers/admins read all
drop policy if exists "users read own file uploads" on public.file_uploads;
create policy "users read own file uploads" on public.file_uploads
  for select using (
    auth.uid()::text = (select id from public.profiles where clerk_user_id = auth.uid() limit 1)
    or exists (
      select 1 from public.profiles
      where clerk_user_id = auth.uid() and role in ('teacher', 'admin', 'principal')
    )
  );

-- Public read school settings
drop policy if exists "public read school settings" on public.school_settings;
create policy "public read school settings" on public.school_settings for select using (true);

-- ---------------------------------------------------------------------------
-- Storage buckets for homework files
-- ---------------------------------------------------------------------------

-- Note: Create these buckets manually in Supabase Dashboard → Storage:
-- 1. homework-submissions (public: false, file size limit: 10MB)
-- 2. receipts (public: false, file size limit: 5MB)
-- 3. profile-avatars (public: true, file size limit: 2MB)
