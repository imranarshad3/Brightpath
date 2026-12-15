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
