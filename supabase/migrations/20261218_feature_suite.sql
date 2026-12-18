-- ===========================================================================
-- BrightPath School & LMS — feature suite (round 3)
--
-- Exam datesheets, message upgrades, homework attachments, online fee gateway
-- sessions, notification delivery log, and audit logging.
--
-- Safe to re-run. Apply after schema.sql and 20261215_portal_data.sql.
-- ===========================================================================

-- ---------------------------------------------------------------------------
-- Exam schedule / datesheet
-- ---------------------------------------------------------------------------

create table if not exists public.exam_schedules (
  id             uuid primary key default gen_random_uuid(),
  exam_name      text not null,
  exam_name_ur   text,
  section        text not null default 'All' check (section in ('Primary', 'Middle', 'Secondary', 'All')),
  class_name     text,
  subject        text not null,
  subject_ur     text,
  exam_date      date not null,
  start_time     time,
  end_time       time,
  room           text,
  instructions   text,
  instructions_ur text,
  created_by     uuid references public.profiles (id) on delete set null,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create index if not exists exam_schedules_date_idx
  on public.exam_schedules (exam_date, start_time);
create index if not exists exam_schedules_section_idx
  on public.exam_schedules (section, exam_date);

drop trigger if exists trg_exam_schedules_touch on public.exam_schedules;
create trigger trg_exam_schedules_touch
before update on public.exam_schedules
for each row execute function public.touch_updated_at();

alter table public.exam_schedules enable row level security;
grant all on public.exam_schedules to service_role;

drop policy if exists "staff manage exam schedules" on public.exam_schedules;
create policy "staff manage exam schedules" on public.exam_schedules
  for all using (exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role in ('admin', 'principal')
  ));

drop policy if exists "community read exam schedules" on public.exam_schedules;
create policy "community read exam schedules" on public.exam_schedules
  for select using (exists (
    select 1 from public.profiles p where p.id = auth.uid()
  ));

-- ---------------------------------------------------------------------------
-- Message upgrades: subject + student context
-- ---------------------------------------------------------------------------

alter table public.messages add column if not exists subject text;
alter table public.messages add column if not exists student_id uuid references public.profiles (id) on delete set null;
alter table public.messages add column if not exists attachment_path text;
alter table public.messages add column if not exists attachment_name text;
alter table public.messages add column if not exists attachment_mime text;
alter table public.messages add column if not exists attachment_size bigint;

create index if not exists messages_thread_idx
  on public.messages (sender_id, recipient_id, created_at desc);
create index if not exists messages_student_idx
  on public.messages (student_id, created_at desc);

-- ---------------------------------------------------------------------------
-- Homework attachments (teacher-uploaded resources)
-- ---------------------------------------------------------------------------

create table if not exists public.homework_attachments (
  id          uuid primary key default gen_random_uuid(),
  homework_id uuid not null references public.homework (id) on delete cascade,
  uploaded_by uuid references public.profiles (id) on delete set null,
  file_name   text not null,
  file_path   text not null unique,
  file_size   bigint,
  mime_type   text,
  created_at  timestamptz not null default now()
);

create index if not exists homework_attachments_hw_idx
  on public.homework_attachments (homework_id);

alter table public.homework_attachments enable row level security;
grant all on public.homework_attachments to service_role;

drop policy if exists "staff manage homework attachments" on public.homework_attachments;
create policy "staff manage homework attachments" on public.homework_attachments
  for all using (exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role in ('admin', 'principal', 'teacher')
  ));

drop policy if exists "community read homework attachments" on public.homework_attachments;
create policy "community read homework attachments" on public.homework_attachments
  for select using (exists (
    select 1 from public.profiles p where p.id = auth.uid()
  ));

-- ---------------------------------------------------------------------------
-- Online fee gateway sessions (Stripe Checkout)
-- ---------------------------------------------------------------------------

create table if not exists public.fee_payments (
  id                  uuid primary key default gen_random_uuid(),
  fee_id              uuid not null references public.fees (id) on delete cascade,
  student_id          uuid not null references public.profiles (id) on delete cascade,
  initiated_by        uuid references public.profiles (id) on delete set null,
  provider            text not null default 'stripe',
  provider_session_id text not null unique,
  amount              numeric(12,2) not null,
  currency            text not null default 'pkr',
  status              text not null default 'Pending'
                      check (status in ('Pending', 'Completed', 'Expired', 'Cancelled', 'Failed')),
  checkout_url        text,
  provider_payment_id text,
  metadata            jsonb not null default '{}'::jsonb,
  paid_at             timestamptz,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

create index if not exists fee_payments_fee_idx on public.fee_payments (fee_id, created_at desc);
create index if not exists fee_payments_student_idx on public.fee_payments (student_id, created_at desc);
create index if not exists fee_payments_status_idx on public.fee_payments (status);

drop trigger if exists trg_fee_payments_touch on public.fee_payments;
create trigger trg_fee_payments_touch
before update on public.fee_payments
for each row execute function public.touch_updated_at();

alter table public.fee_payments enable row level security;
grant all on public.fee_payments to service_role;

drop policy if exists "finance read fee payments" on public.fee_payments;
create policy "finance read fee payments" on public.fee_payments
  for select using (exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role in ('admin', 'principal', 'accountant')
  ));

drop policy if exists "users read own fee payments" on public.fee_payments;
create policy "users read own fee payments" on public.fee_payments
  for select using (auth.uid() = student_id or auth.uid() = initiated_by);

-- ---------------------------------------------------------------------------
-- Notification delivery log (email / WhatsApp / push)
-- ---------------------------------------------------------------------------

create table if not exists public.notification_deliveries (
  id                  uuid primary key default gen_random_uuid(),
  notification_id     uuid references public.notifications (id) on delete cascade,
  user_id             uuid references public.profiles (id) on delete cascade,
  channel             text not null check (channel in ('email', 'whatsapp', 'push')),
  destination         text,
  status              text not null default 'skipped'
                      check (status in ('sent', 'failed', 'skipped')),
  provider            text,
  provider_message_id text,
  error               text,
  created_at          timestamptz not null default now()
);

create index if not exists notification_deliveries_created_idx
  on public.notification_deliveries (created_at desc);
create index if not exists notification_deliveries_notification_idx
  on public.notification_deliveries (notification_id);
create index if not exists notification_deliveries_status_idx
  on public.notification_deliveries (status);

alter table public.notification_deliveries enable row level security;
grant all on public.notification_deliveries to service_role;

drop policy if exists "staff read notification deliveries" on public.notification_deliveries;
create policy "staff read notification deliveries" on public.notification_deliveries
  for select using (exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role in ('admin', 'principal')
  ));

-- ---------------------------------------------------------------------------
-- Audit log
-- ---------------------------------------------------------------------------

create table if not exists public.audit_logs (
  id          uuid primary key default gen_random_uuid(),
  actor_id    uuid references public.profiles (id) on delete set null,
  actor_role  text,
  action      text not null,
  entity_type text,
  entity_id   text,
  summary     text,
  metadata    jsonb not null default '{}'::jsonb,
  ip          text,
  user_agent  text,
  created_at  timestamptz not null default now()
);

create index if not exists audit_logs_created_idx on public.audit_logs (created_at desc);
create index if not exists audit_logs_actor_idx on public.audit_logs (actor_id, created_at desc);
create index if not exists audit_logs_entity_idx on public.audit_logs (entity_type, entity_id);
create index if not exists audit_logs_action_idx on public.audit_logs (action, created_at desc);

alter table public.audit_logs enable row level security;
grant all on public.audit_logs to service_role;

drop policy if exists "leadership read audit logs" on public.audit_logs;
create policy "leadership read audit logs" on public.audit_logs
  for select using (exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role in ('admin', 'principal')
  ));

-- ---------------------------------------------------------------------------
-- Storage buckets (create in Supabase Dashboard → Storage if not present)
--   homework-submissions : private, 10 MB limit
--   homework-attachments : private, 10 MB limit
--   message-attachments  : private, 10 MB limit
-- ---------------------------------------------------------------------------
