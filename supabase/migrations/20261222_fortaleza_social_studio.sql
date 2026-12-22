-- Fortaleza Social Studio — Isolated multi-tenant tables (zero changes to existing GYM_MANAGER tables)

create table if not exists public.social_studio_oauth_states (
  state text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);
alter table public.social_studio_oauth_states enable row level security;
revoke all on public.social_studio_oauth_states from anon, authenticated;

create table if not exists public.social_studio_tiktok_connections (
  user_id uuid primary key references auth.users(id) on delete cascade,
  open_id text not null,
  display_name text,
  avatar_url text,
  scope text,
  access_token text not null,
  refresh_token text,
  expires_at timestamptz not null,
  updated_at timestamptz not null default now()
);
alter table public.social_studio_tiktok_connections enable row level security;
revoke all on public.social_studio_tiktok_connections from anon, authenticated;

create table if not exists public.social_studio_upload_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  publish_id text not null,
  filename text,
  mode text not null default 'inbox',
  status text not null default 'PROCESSING',
  created_at timestamptz not null default now()
);
create index if not exists idx_social_studio_upload_logs_user_created
  on public.social_studio_upload_logs (user_id, created_at desc);
alter table public.social_studio_upload_logs enable row level security;
revoke all on public.social_studio_upload_logs from anon, authenticated;
grant select, delete on public.social_studio_upload_logs to authenticated;

drop policy if exists "Users read own studio upload logs" on public.social_studio_upload_logs;
create policy "Users read own studio upload logs"
  on public.social_studio_upload_logs for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users delete own studio upload logs" on public.social_studio_upload_logs;
create policy "Users delete own studio upload logs"
  on public.social_studio_upload_logs for delete
  to authenticated
  using ((select auth.uid()) = user_id);
