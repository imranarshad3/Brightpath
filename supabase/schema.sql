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
  role          text not null default 'student' check (role in ('student', 'parent', 'teacher', 'admin')),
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
  created_at     timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Indexes
-- ---------------------------------------------------------------------------

create index if not exists idx_profiles_clerk   on public.profiles (clerk_user_id);
create index if not exists idx_homework_section on public.homework (section, class_name);
create index if not exists idx_submissions_stu  on public.homework_submissions (student_id);
create index if not exists idx_results_student  on public.results (student_id);
create index if not exists idx_attendance_stu   on public.attendance (student_id, date desc);
create index if not exists idx_fees_student     on public.fees (student_id, due_date desc);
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
