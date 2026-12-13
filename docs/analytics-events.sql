-- ToolsFlow first-party analytics events.
-- Run once in Supabase SQL Editor (project: toolsflow / abfztosghleviopjofvf).
-- Anonymous counts only: no IP column, no user id, no cookies.
-- Anon role can INSERT only; reading requires the dashboard/service role.

create table if not exists public.events (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  event text not null check (event in (
    'pageview','passport_download','print_sheet_download','coffee_click','share_click'
  )),
  page text not null check (char_length(page) <= 200),
  country text check (country is null or char_length(country) <= 80),
  lang text check (lang is null or char_length(lang) <= 10),
  referrer text check (referrer is null or char_length(referrer) <= 120)
);

alter table public.events enable row level security;

drop policy if exists "anon insert events" on public.events;
create policy "anon insert events"
  on public.events for insert
  to anon
  with check (true);

-- Handy rollups (run in SQL editor):
-- select date_trunc('day', created_at) d, event, count(*) from public.events group by 1,2 order by 1 desc;
-- select page, count(*) from public.events where event='pageview' group by 1 order by 2 desc limit 30;
-- select country, count(*) from public.events where event='passport_download' group by 1 order by 2 desc;
