-- TaskFlow Supabase PostgreSQL Schema
-- Safe to run multiple times (idempotent) in the Supabase SQL Editor.

create extension if not exists "pgcrypto";

-- 1. Tasks table (creates if missing, and adds TaskFlow columns if upgrading)
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  priority text not null default 'medium' check (priority in ('low', 'medium', 'high')),
  status text not null default 'pending' check (status in ('pending', 'in_progress', 'completed')),
  due_date timestamptz null,
  category text not null default 'Product',
  tags text[] not null default '{}',
  user_id uuid null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  completed_at timestamptz null
);

alter table public.tasks add column if not exists tags text[] not null default '{}';
alter table public.tasks add column if not exists completed_at timestamptz null;
alter table public.tasks add column if not exists user_id uuid null;

create index if not exists idx_tasks_status on public.tasks (status);
create index if not exists idx_tasks_priority on public.tasks (priority);
create index if not exists idx_tasks_due_date on public.tasks (due_date);
create index if not exists idx_tasks_category on public.tasks (category);

-- 2. Categories table
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  color text not null default '#6366F1',
  created_at timestamptz not null default now()
);

-- 3. User profiles table
create table if not exists public.user_profiles (
  id uuid primary key,
  name text not null default 'Alex Morgan',
  email text not null default 'alex.morgan@taskflow.app',
  role text not null default 'Product Lead',
  avatar_url text not null default '/src/assets/images/avatar_alex_morgan_1796110592447.jpg',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. User settings table
create table if not exists public.user_settings (
  id uuid primary key,
  default_priority text not null default 'medium' check (default_priority in ('low', 'medium', 'high')),
  theme text not null default 'light' check (theme in ('light', 'dark')),
  density text not null default 'comfortable' check (density in ('comfortable', 'compact')),
  default_view text not null default 'list' check (default_view in ('list', 'grid')),
  show_completed_in_dashboard boolean not null default true,
  email_digest boolean not null default true,
  due_reminders boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5. Enable Row Level Security (backend uses SUPABASE_SERVICE_ROLE_KEY which bypasses RLS)
alter table public.tasks enable row level security;
alter table public.categories enable row level security;
alter table public.user_profiles enable row level security;
alter table public.user_settings enable row level security;

-- Optional authenticated user policies (for Supabase Auth JWT requests)
do $$
begin
  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'tasks' and policyname = 'Authenticated users can manage tasks'
  ) then
    create policy "Authenticated users can manage tasks"
      on public.tasks
      for all
      to authenticated
      using (user_id is null or auth.uid() = user_id)
      with check (user_id is null or auth.uid() = user_id);
  end if;

  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'categories' and policyname = 'Authenticated users can read categories'
  ) then
    create policy "Authenticated users can read categories"
      on public.categories
      for select
      to authenticated
      using (true);
  end if;

  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'user_profiles' and policyname = 'Users manage own profile'
  ) then
    create policy "Users manage own profile"
      on public.user_profiles
      for all
      to authenticated
      using (auth.uid() = id)
      with check (auth.uid() = id);
  end if;

  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'user_settings' and policyname = 'Users manage own settings'
  ) then
    create policy "Users manage own settings"
      on public.user_settings
      for all
      to authenticated
      using (auth.uid() = id)
      with check (auth.uid() = id);
  end if;
end $$;

-- 6. Seed default categories and default workspace profile/settings
insert into public.categories (name, color)
values
  ('Product', '#6366F1'),
  ('Engineering', '#0EA5E9'),
  ('Design', '#EC4899'),
  ('Marketing', '#F59E0B'),
  ('Operations', '#10B981'),
  ('Personal', '#8B5CF6')
on conflict (name) do nothing;

insert into public.user_profiles (id, name, email, role)
values (
  '00000000-0000-0000-0000-000000000001',
  'Alex Morgan',
  'alex.morgan@taskflow.app',
  'Product Lead'
)
on conflict (id) do nothing;

insert into public.user_settings (id)
values ('00000000-0000-0000-0000-000000000001')
on conflict (id) do nothing;
