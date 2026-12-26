-- ===========================================================================
-- BrightPath School & LMS — public sections (round 4)
--
-- Newsletter subscriptions and contact messages collected from the public
-- marketing pages (/contact, footer, notices). Written only by the server
-- through the service-role client used by /api/subscribe and /api/contact.
--
-- Safe to re-run. Apply after schema.sql and the earlier migrations.
-- ===========================================================================

-- ---------------------------------------------------------------------------
-- Newsletter subscribers
-- ---------------------------------------------------------------------------

create table if not exists public.newsletter_subscribers (
  id          uuid primary key default gen_random_uuid(),
  email       text not null,
  source      text not null default 'website',
  created_at  timestamptz not null default now(),
  unsubscribed_at timestamptz
);

create unique index if not exists newsletter_subscribers_email_key
  on public.newsletter_subscribers (lower(email));

create index if not exists newsletter_subscribers_created_idx
  on public.newsletter_subscribers (created_at desc);

alter table public.newsletter_subscribers enable row level security;
grant all on public.newsletter_subscribers to service_role;

drop policy if exists "staff read newsletter subscribers" on public.newsletter_subscribers;
create policy "staff read newsletter subscribers"
  for select using (exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role in ('admin', 'principal')
  ));

-- ---------------------------------------------------------------------------
-- Contact messages
-- ---------------------------------------------------------------------------

create table if not exists public.contact_messages (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  email       text,
  phone       text,
  subject     text,
  message     text not null,
  status      text not null default 'New' check (status in ('New', 'Replied', 'Archived')),
  created_at  timestamptz not null default now(),
  replied_at  timestamptz
);

create index if not exists contact_messages_created_idx
  on public.contact_messages (created_at desc);

create index if not exists contact_messages_status_idx
  on public.contact_messages (status, created_at desc);

alter table public.contact_messages enable row level security;
grant all on public.contact_messages to service_role;

drop policy if exists "staff read contact messages" on public.contact_messages;
create policy "staff read contact messages"
  for select using (exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role in ('admin', 'principal')
  ));
