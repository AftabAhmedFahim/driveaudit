-- Run this in your Supabase SQL editor
-- Go to: supabase.com → your project → SQL Editor → New query

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Connected drives table
create table if not exists connected_drives (
  id           uuid primary key default uuid_generate_v4(),
  user_id      uuid not null references auth.users(id) on delete cascade,
  provider     text not null default 'google',        -- 'google' | 'dropbox'
  account_email text not null,
  access_token  text not null,                        -- store as-is; use Vault in production
  refresh_token text not null,
  expires_at    timestamptz not null,
  created_at    timestamptz default now(),
  updated_at    timestamptz default now(),
  unique(user_id, account_email)
);

-- Row-level security: users can only see their own drives
alter table connected_drives enable row level security;

create policy "Users manage own drives"
  on connected_drives
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Auto-update updated_at
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger drives_updated_at
  before update on connected_drives
  for each row execute function update_updated_at();

-- Optional: scan_history table to log past audits
create table if not exists scan_history (
  id           uuid primary key default uuid_generate_v4(),
  user_id      uuid not null references auth.users(id) on delete cascade,
  drive_id     uuid references connected_drives(id) on delete set null,
  scanned_at   timestamptz default now(),
  file_count   int,
  total_bytes  bigint,
  waste_bytes  bigint,
  carbon_kg    float,
  duplicate_count int,
  old_file_count  int
);

alter table scan_history enable row level security;

create policy "Users view own scan history"
  on scan_history
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
