-- ============================================================================
-- BrightPath School & LMS — Supabase schema
-- Run in Supabase Dashboard → SQL Editor (project: shsapxhaoqsukzwsvdzy)
-- Idempotent: safe to re-run.
-- ============================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Reference data
-- ---------------------------------------------------------------------------

create table if not exists public.classes (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  section     text not null check (section in ('primary', 'middle', 'secondary')),
  teacher_id  text,
  created_at  timestamptz not null default now(),
  unique (name, section)
);

create table if not exists public.courses (
  id            uuid primary key default gen_random_uuid(),
  slug          text unique not null,
  title         text not null,
  title_ur      text,
  summary       text,
  section       text check (section in ('primary', 'middle', 'secondary')),
  level         text,
  price         integer,
  lessons_count integer not null default 0,
  tone          text,
  icon          text,
  created_at    timestamptz not null default now()
);

create table if not exists public.lessons (
  id           uuid primary key default gen_random_uuid(),
  course_id    uuid not null references public.courses (id) on delete cascade,
  title        text not null,
  title_ur     text,
  position     integer not null default 0,
  duration_min integer,
  body         text
);

-- ---------------------------------------------------------------------------
-- People
-- ---------------------------------------------------------------------------

create table if not exists public.profiles (
  id            uuid primary key default gen_random_uuid(),
  clerk_user_id text unique not null,
  role          text not null default 'student' check (role in ('student', 'parent', 'teacher', 'admin', 'principal', 'accountant')),
  full_name     text,
  email         text,
  phone         text,
  section       text check (section in ('primary', 'middle', 'secondary')),
  class_name    text,
  avatar_url    text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create table if not exists public.enrollments (
  id         uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles (id) on delete cascade,
  course_id  uuid not null references public.courses (id) on delete cascade,
  progress   integer not null default 0 check (progress between 0 and 100),
  created_at timestamptz not null default now(),
  unique (student_id, course_id)
);

-- ---------------------------------------------------------------------------
-- Academic records
-- ---------------------------------------------------------------------------

create table if not exists public.homework (
  id         uuid primary key default gen_random_uuid(),
  class_name text not null default 'Class 4-A',
  section    text not null check (section in ('Primary', 'Middle', 'Secondary')),
  subject    text not null,
  title      text not null,
  title_ur   text,
  due_date   date,
  created_by text,
  created_at timestamptz not null default now()
);

create table if not exists public.homework_submissions (
  id          uuid primary key default gen_random_uuid(),
  homework_id uuid not null references public.homework (id) on delete cascade,
  student_id  uuid not null references public.profiles (id) on delete cascade,
  status      text not null default 'Pending' check (status in ('Pending', 'Submitted')),
  stars       integer not null default 0,
  updated_at  timestamptz not null default now(),
  unique (homework_id, student_id)
);

create table if not exists public.results (
  id         uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles (id) on delete cascade,
  subject    text not null,
  exam       text,
  term       text,
  marks      integer,
  total      integer not null default 100,
  grade      text,
  created_at timestamptz not null default now()
);

create table if not exists public.attendance (
  id         uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles (id) on delete cascade,
  date       date not null,
  status     text not null check (status in ('Present', 'Absent', 'Late', 'Leave')),
  unique (student_id, date)
);

create table if not exists public.fees (
  id         uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles (id) on delete cascade,
  invoice_no text,
  amount     integer not null default 0,
  due_date   date,
  status     text not null default 'Pending' check (status in ('Paid', 'Pending', 'Overdue')),
  paid_at    timestamptz
);

-- ---------------------------------------------------------------------------
-- Communication
-- ---------------------------------------------------------------------------

create table if not exists public.notices (
  id           uuid primary key default gen_random_uuid(),
  title        text not null,
  title_ur     text,
  body         text,
  body_ur      text,
  category     text,
  pinned       boolean not null default false,
  published_at timestamptz not null default now()
);

create table if not exists public.messages (
  id           uuid primary key default gen_random_uuid(),
  sender_id    uuid references public.profiles (id) on delete set null,
  recipient_id uuid not null references public.profiles (id) on delete cascade,
  body         text not null,
  read_at      timestamptz,
  created_at   timestamptz not null default now()
);

create table if not exists public.admissions (
  id             uuid primary key default gen_random_uuid(),
  applicant_name text not null,
  guardian_name  text,
  email          text,
  phone          text,
  section        text,
  message        text,
  status         text not null default 'New' check (status in ('New', 'Contacted', 'Enrolled', 'Declined')),
  remarks        text,
  reviewed_by    uuid references public.profiles (id) on delete set null,
  reviewed_at    timestamptz,
  created_at     timestamptz not null default now()
);

alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles add constraint profiles_role_check
  check (role in ('student', 'parent', 'teacher', 'admin', 'principal', 'accountant'));

alter table public.admissions add column if not exists remarks text;
alter table public.admissions add column if not exists reviewed_by uuid references public.profiles (id) on delete set null;
alter table public.admissions add column if not exists reviewed_at timestamptz;

-- ---------------------------------------------------------------------------
-- Indexes
-- ---------------------------------------------------------------------------

create index if not exists idx_profiles_clerk   on public.profiles (clerk_user_id);
create index if not exists idx_homework_section on public.homework (section, class_name);
create index if not exists idx_submissions_stu  on public.homework_submissions (student_id);
create index if not exists idx_results_student  on public.results (student_id);
create unique index if not exists idx_results_student_sub_exam on public.results (student_id, subject, exam);
create index if not exists idx_attendance_stu   on public.attendance (student_id, date desc);
create index if not exists idx_fees_student     on public.fees (student_id, due_date desc);
create unique index if not exists idx_fees_student_invoice on public.fees (student_id, invoice_no);
create index if not exists idx_notices_pub      on public.notices (published_at desc);
create index if not exists idx_messages_recip   on public.messages (recipient_id, created_at desc);
create index if not exists idx_lessons_course   on public.lessons (course_id, position);

-- ---------------------------------------------------------------------------
-- updated_at trigger
-- ---------------------------------------------------------------------------

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_touch on public.profiles;
create trigger trg_profiles_touch
before update on public.profiles
for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------------
-- Row Level Security
-- The Next.js server talks to Supabase with the service_role key only, which
-- bypasses RLS. Clients holding the publishable key get read-only access to
-- public catalogue content and can submit admission enquiries.
-- ---------------------------------------------------------------------------

alter table public.classes              enable row level security;
alter table public.courses              enable row level security;
alter table public.lessons              enable row level security;
alter table public.profiles             enable row level security;
alter table public.enrollments          enable row level security;
alter table public.homework             enable row level security;
alter table public.homework_submissions enable row level security;
alter table public.results              enable row level security;
alter table public.attendance           enable row level security;
alter table public.fees                 enable row level security;
alter table public.notices              enable row level security;
alter table public.messages             enable row level security;
alter table public.admissions           enable row level security;

drop policy if exists "public read courses"  on public.courses;
create policy "public read courses"  on public.courses  for select using (true);

drop policy if exists "public read lessons"  on public.lessons;
create policy "public read lessons"  on public.lessons  for select using (true);

drop policy if exists "public read notices"  on public.notices;
create policy "public read notices"  on public.notices  for select using (true);

drop policy if exists "public read classes"  on public.classes;
create policy "public read classes"  on public.classes  for select using (true);

drop policy if exists "public create admission" on public.admissions;
create policy "public create admission" on public.admissions for insert with check (true);

-- ---------------------------------------------------------------------------
-- Portal feature tables (notifications, quizzes, fee receipts, calendar)
-- ---------------------------------------------------------------------------

create table if not exists public.notifications (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references public.profiles(id) on delete cascade,
  title      text not null,
  title_ur   text,
  body       text,
  body_ur    text,
  type       text not null default 'info',
  related_id text,
  read       boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists notifications_user_idx
  on public.notifications (user_id, created_at desc);

create table if not exists public.quiz_attempts (
  id              uuid primary key default gen_random_uuid(),
  student_id      uuid not null references public.profiles(id) on delete cascade,
  section         text not null check (section in ('Primary', 'Middle', 'Secondary')),
  score           int  not null default 0 check (score between 0 and 100),
  total_questions int  not null default 0,
  correct         int  not null default 0,
  time_taken      int  not null default 0,
  answers         jsonb not null default '{}'::jsonb,
  created_at      timestamptz not null default now()
);

create index if not exists quiz_attempts_student_idx
  on public.quiz_attempts (student_id, created_at desc);

create table if not exists public.fee_transactions (
  id         uuid primary key default gen_random_uuid(),
  fee_id     uuid references public.fees(id) on delete set null,
  student_id uuid not null references public.profiles(id) on delete cascade,
  amount     numeric(12,2) not null,
  method     text not null default 'Cash',
  reference  text,
  status     text not null default 'Completed',
  paid_at    timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index if not exists fee_transactions_student_idx
  on public.fee_transactions (student_id, created_at desc);

create table if not exists public.file_uploads (
  id          uuid primary key default gen_random_uuid(),
  student_id  uuid not null references public.profiles(id) on delete cascade,
  homework_id uuid references public.homework(id) on delete set null,
  file_name   text not null,
  file_path   text not null unique,
  file_size   bigint,
  mime_type   text,
  created_at  timestamptz not null default now()
);

create table if not exists public.academic_events (
  id             uuid primary key default gen_random_uuid(),
  title          text not null,
  title_ur       text,
  description    text,
  description_ur text,
  event_date     date not null,
  start_time     time,
  end_time       time,
  category       text not null default 'general',
  section        text not null default 'All',
  created_at     timestamptz not null default now()
);

create index if not exists academic_events_date_idx
  on public.academic_events (event_date);

alter table public.notifications     enable row level security;
alter table public.quiz_attempts     enable row level security;
alter table public.fee_transactions  enable row level security;
alter table public.file_uploads      enable row level security;
alter table public.academic_events   enable row level security;

drop policy if exists "public read academic events" on public.academic_events;
create policy "public read academic events" on public.academic_events for select using (true);

grant usage on schema public to anon, authenticated;
grant select on public.academic_events to anon, authenticated;
grant all on public.notifications, public.quiz_attempts, public.fee_transactions,
             public.file_uploads, public.academic_events to service_role;

-- ---------------------------------------------------------------------------
-- Seeded academic calendar (idempotent)
-- ---------------------------------------------------------------------------

create unique index if not exists academic_events_title_date_key
  on public.academic_events (title, event_date);

insert into public.academic_events
  (title, title_ur, description, event_date, start_time, end_time, category, section)
values
  ('Parent-Teacher Meeting (PTM)', 'والدین اور اساتذہ کی ملاقات', 'Review mid-term progress and attendance reports', '2026-12-12', '09:00', '13:30', 'ptm', 'All'),
  ('Annual Examinations 2026 Begin', 'سالانہ امتحانات 2026 شروع', 'Final term exams for Play Group to Class 10', '2026-12-18', '09:00', '12:00', 'exam', 'All'),
  ('Winter Vacation', 'موسمِ سرما کی تعطیلات', 'School closed from Dec 24 to Jan 4', '2026-12-24', '00:00', '23:59', 'holiday', 'All'),
  ('Science & Robotics Exhibition', 'سائنس اور روبوٹکس نمائش', 'Inter-school STEM Fair participation', '2026-11-20', '10:00', '15:00', 'event', 'All'),
  ('Fee Submission Deadline', 'فیس جمع کرانے کی آخری تاریخ', 'December fee challan due date', '2026-12-10', '16:00', '16:00', 'general', 'All'),
  ('Annual Sports Day', 'سالانہ کھیلوں کا دن', 'Track and field finals at the main ground', '2027-01-16', '08:30', '14:00', 'sports', 'All'),
  ('Result Announcement', 'نتائج کا اعلان', 'Term results published to student and parent portals', '2027-01-08', '10:00', '11:00', 'exam', 'All')
on conflict (title, event_date) do nothing;

-- ===== Portal data model, round 2 (mirrors supabase/migrations/20261215_portal_data.sql) =====

-- ===========================================================================
-- Portal data model, round 2
--
-- Everything the portals display should resolve to a real row: which parent
-- owns which child, which teacher owns which class, and the weekly timetable.
-- ===========================================================================

-- Parent ↔ child ------------------------------------------------------------

create table if not exists public.student_guardians (
  id         uuid primary key default gen_random_uuid(),
  parent_id  uuid not null references public.profiles (id) on delete cascade,
  student_id uuid not null references public.profiles (id) on delete cascade,
  relation   text not null default 'Guardian',
  created_at timestamptz not null default now(),
  unique (parent_id, student_id)
);

create index if not exists student_guardians_parent_idx  on public.student_guardians (parent_id);
create index if not exists student_guardians_student_idx on public.student_guardians (student_id);

alter table public.student_guardians enable row level security;
grant all on public.student_guardians to service_role;

-- Class teacher -------------------------------------------------------------

-- classes.teacher_id was free text and never filled; make it a real reference.
alter table public.classes alter column teacher_id type uuid using nullif(teacher_id, '')::uuid;

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'classes_teacher_id_fkey'
  ) then
    alter table public.classes
      add constraint classes_teacher_id_fkey
      foreign key (teacher_id) references public.profiles (id) on delete set null;
  end if;
end $$;

-- Author of a homework assignment -------------------------------------------

alter table public.homework
  add column if not exists teacher_id uuid references public.profiles (id) on delete set null;

create index if not exists homework_teacher_idx on public.homework (teacher_id);

-- Weekly timetable ----------------------------------------------------------

create table if not exists public.timetable_slots (
  id         uuid primary key default gen_random_uuid(),
  class_name text not null,
  section    text not null check (section in ('Primary', 'Middle', 'Secondary')),
  day        smallint not null check (day between 1 and 5),
  start_time time not null,
  end_time   time not null,
  subject    text not null,
  teacher_id uuid references public.profiles (id) on delete set null,
  room       text,
  unique (class_name, day, start_time)
);

create index if not exists timetable_class_idx on public.timetable_slots (class_name, day);

alter table public.timetable_slots enable row level security;
grant all on public.timetable_slots to service_role;

-- Query support for the dashboard aggregates --------------------------------

create index if not exists profiles_role_idx   on public.profiles (role);
create index if not exists results_student_idx on public.results (student_id);
create index if not exists attendance_student_date_idx on public.attendance (student_id, date desc);
create index if not exists fees_student_idx    on public.fees (student_id, due_date desc);
create index if not exists homework_class_idx  on public.homework (class_name, section);
