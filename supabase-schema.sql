-- Run this once in your Supabase project's SQL editor
-- (Dashboard → SQL → New query → paste → Run).

create extension if not exists "pgcrypto";

create table if not exists public.leaderboard (
  id            uuid primary key default gen_random_uuid(),
  daily_id      text        not null,                       -- 'YYYY-MM-DD'
  handle        text        not null,
  score         int         not null,
  correct_count int         not null,
  total_rounds  int         not null,
  created_at    timestamptz not null default now(),
  -- light sanity guards (cheap anti-abuse)
  check (length(handle) between 1 and 30),
  check (score between 0 and 5000),
  check (total_rounds between 1 and 20),
  check (correct_count between 0 and total_rounds)
);

create index if not exists leaderboard_daily_idx on public.leaderboard(daily_id);
create index if not exists leaderboard_score_idx on public.leaderboard(score desc);
create index if not exists leaderboard_created_idx on public.leaderboard(created_at desc);

-- RLS: anyone with the anon key can read & insert (no auth required).
alter table public.leaderboard enable row level security;

drop policy if exists "anon read" on public.leaderboard;
create policy "anon read"
  on public.leaderboard
  for select
  using (true);

drop policy if exists "anon insert" on public.leaderboard;
create policy "anon insert"
  on public.leaderboard
  for insert
  with check (true);
