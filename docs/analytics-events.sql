-- ToolsFlow first-party analytics events.
-- Run once in Supabase SQL Editor (project: toolsflow / abfztosghleviopjofvf).
-- Anonymous counts only: no IP column, no user id, no cookies.
-- Anon role can INSERT only; reading requires the dashboard/service role.
-- Stats are PRIVATE: nothing on the public site displays these numbers.

create table if not exists public.events (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  event text not null check (event in (
    'pageview','passport_download','print_sheet_download','coffee_click','share_click',
    'passport_country','tool_used','install_prompt_shown','install_prompt_clicked','app_installed'
  )),
  page text not null check (char_length(page) <= 200),
  country text check (country is null or char_length(country) <= 80),
  tool text check (tool is null or char_length(tool) <= 80),
  lang text check (lang is null or char_length(lang) <= 10),
  referrer text check (referrer is null or char_length(referrer) <= 120)
);

alter table public.events enable row level security;

drop policy if exists "anon insert events" on public.events;
create policy "anon insert events"
  on public.events for insert
  to anon
  with check (true);

-- ── Migration for the already-created table (run once, 14 Dec 2026) ──────
-- Adds the tool slug column and allows the new event names. Until this is
-- run, inserts for the new events fail silently in the browser; existing
-- events (pageview, passport_download, …) keep working either way.
--
-- alter table public.events add column if not exists tool text
--   check (tool is null or char_length(tool) <= 80);
-- alter table public.events drop constraint if exists events_event_check;
-- alter table public.events add constraint events_event_check check (event in (
--   'pageview','passport_download','print_sheet_download','coffee_click','share_click',
--   'passport_country','tool_used','install_prompt_shown','install_prompt_clicked','app_installed'
-- ));

-- ── Private dashboard queries (Supabase SQL Editor only) ─────────────────
-- How to read your stats: supabase.com/dashboard/project/abfztosghleviopjofvf
-- → SQL Editor → paste a query → Run. Never expose these on the site.
--
-- Daily totals by event:
-- select date_trunc('day', created_at) as day, event, count(*)
-- from public.events group by 1, 2 order by 1 desc, 3 desc;
--
-- Top pages (7 days):
-- select page, count(*) from public.events
-- where event = 'pageview' and created_at > now() - interval '7 days'
-- group by 1 order by 2 desc limit 30;
--
-- Tool usage ranking:
-- select tool, count(*) from public.events where event = 'tool_used'
-- group by 1 order by 2 desc;
--
-- Passport funnel by country (views → downloads):
-- select country,
--   count(*) filter (where event = 'passport_country') as country_views,
--   count(*) filter (where event = 'passport_download') as downloads,
--   count(*) filter (where event = 'print_sheet_download') as print_sheets
-- from public.events where country is not null
-- group by 1 order by downloads desc;
--
-- Install funnel (shown → clicked → installed):
-- select event, count(*) from public.events
-- where event in ('install_prompt_shown','install_prompt_clicked','app_installed')
-- group by 1;
--
-- Coffee + share clicks by day:
-- select date_trunc('day', created_at) as day, event, count(*)
-- from public.events where event in ('coffee_click','share_click')
-- group by 1, 2 order by 1 desc;
--
-- Referrers:
-- select referrer, count(*) from public.events
-- where event = 'pageview' and referrer is not null
-- group by 1 order by 2 desc limit 20;
