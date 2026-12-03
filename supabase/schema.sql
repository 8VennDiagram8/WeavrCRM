-- WeavrCRM — Supabase schema
-- Run this in the Supabase SQL editor (or via the Supabase CLI) before connecting the app.

create table if not exists public.contacts (
  id text primary key,
  name text not null,
  company text not null,
  email text default '',
  phone text default '',
  status text default 'Lead',
  tag text default 'New',
  address text default '',
  tags jsonb not null default '[]'::jsonb,
  notes text default '',
  assets jsonb not null default '[]'::jsonb,
  billing_history jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.leads (
  id text primary key,
  name text not null,
  company text not null,
  value numeric not null default 0,
  stage text not null default 'New',
  owner text default 'AK',
  created_at timestamptz not null default now()
);

create table if not exists public.tasks (
  id text primary key,
  title text not null,
  priority text not null default 'medium',
  due text default 'Today',
  done boolean not null default false,
  assignee text default '',
  value numeric not null default 0,
  customer text default '',
  created_at timestamptz not null default now()
);

create table if not exists public.inbox_messages (
  id text primary key,
  sender text not null,
  subject text not null,
  preview text default '',
  body text default '',
  time text default '',
  unread boolean not null default true,
  category text default 'Inbox',
  created_at timestamptz not null default now()
);

create table if not exists public.chat_threads (
  id text primary key,
  name text not null,
  status text default 'online',
  messages jsonb not null default '[]'::jsonb,
  -- Email of the member who started the conversation (used by admin controls).
  owner_email text default '',
  updated_at timestamptz not null default now()
);

create table if not exists public.appointments (
  id text primary key,
  title text not null,
  with_person text default '',
  date date not null,
  time text default '',
  type text default 'meeting',
  color text default '',
  value numeric not null default 0,
  status text default 'Scheduled',
  performance text default 'Pending',
  location text default '',
  created_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id text primary key,
  text text not null,
  time text default '',
  icon text default 'mail',
  created_at timestamptz not null default now()
);

create table if not exists public.training_courses (
  id text primary key,
  title text not null,
  description text default '',
  progress integer not null default 0,
  color text default '#c6ff00',
  icon text default 'book',
  created_at timestamptz not null default now()
);

create table if not exists public.budgets (
  id text primary key,
  name text not null,
  spent numeric not null default 0,
  total numeric not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.workspace_members (
  id text primary key,
  name text not null,
  email text not null,
  role text not null default 'Member',
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- Backfill for databases created before chat ownership was tracked.
alter table public.chat_threads add column if not exists owner_email text default '';

-- Workspace administrator. Privileges are keyed off this email in the app
-- (src/lib/admin.ts) as well as the role label here; keep both in sync.
insert into public.workspace_members (id, name, email, role, active)
values ('member-venjrd@gmail.com', 'venjrd', 'venjrd@gmail.com', 'Admin', true)
on conflict (id) do update
  set role = 'Admin', active = true, name = excluded.name, email = excluded.email;

update public.workspace_members
set role = 'Admin'
where lower(email) = 'venjrd@gmail.com';

create table if not exists public.user_feedback (
  id text primary key,
  author text not null,
  type text not null default 'Idea',
  message text not null,
  status text not null default 'New',
  created_at timestamptz not null default now()
);

create table if not exists public.email_verifications (
  email text primary key,
  code text not null,
  expires_at timestamptz not null,
  verified boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.process_logs (
  id text primary key,
  job text not null,
  started_at timestamptz not null,
  ended_at timestamptz,
  duration_ms numeric,
  created_at timestamptz not null default now()
);

create table if not exists public.vendors (
  id text primary key,
  name text not null,
  contact text default '',
  email text default '',
  phone text default '',
  category text default '',
  created_at timestamptz not null default now()
);

create table if not exists public.services (
  id text primary key,
  name text not null,
  description text default '',
  price numeric not null default 0,
  duration text default '',
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.curricula (
  id text primary key,
  name text not null,
  description text default '',
  level text default '',
  created_at timestamptz not null default now()
);

create table if not exists public.lessons (
  id text primary key,
  title text not null,
  course text default '',
  duration text default '',
  completed boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.training_categories (
  id text primary key,
  name text not null,
  description text default '',
  created_at timestamptz not null default now()
);

create table if not exists public.assignments (
  id text primary key,
  title text not null,
  member text default '',
  due text default '',
  status text default 'Assigned',
  created_at timestamptz not null default now()
);

create table if not exists public.lead_requests (
  id text primary key,
  name text not null,
  contact text default '',
  status text default 'New',
  source text default '',
  date text default '',
  created_at timestamptz not null default now()
);

create table if not exists public.quotes (
  id text primary key,
  name text not null,
  contact text default '',
  status text default 'Draft',
  value numeric not null default 0,
  date text default '',
  created_at timestamptz not null default now()
);

create table if not exists public.work_sessions (
  id text primary key,
  check_in timestamptz not null,
  check_out timestamptz,
  hours numeric,
  proof_name text,
  proof_url text,
  created_at timestamptz not null default now()
);

-- Row Level Security — only signed-in users can read or write workspace data.
-- This is a single shared workspace. For multi-tenant use, add a user_id column
-- to each table and scope policies with using (user_id = auth.uid()).
do $$
declare
  t text;
begin
  foreach t in array array[
    'contacts', 'leads', 'tasks', 'inbox_messages', 'chat_threads',
    'appointments', 'notifications', 'training_courses', 'budgets',
    'workspace_members', 'user_feedback', 'process_logs', 'vendors', 'services',
    'curricula', 'lessons', 'training_categories', 'assignments',
    'lead_requests', 'quotes', 'work_sessions'
  ] loop
    execute format('alter table public.%I enable row level security', t);
    execute format(
      'drop policy if exists "demo full access" on public.%I', t
    );
    execute format(
      'drop policy if exists "authenticated access" on public.%I', t
    );
    execute format(
      'create policy "authenticated access" on public.%I for all to authenticated using (true) with check (true)', t
    );
  end loop;
end $$;
