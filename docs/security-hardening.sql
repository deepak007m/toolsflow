-- Run once in Supabase SQL Editor (project toolsflow). Caps spam payload size;
-- RLS already verified insert-only for anon (select returns [], delete affects 0).
alter table public.feedback add constraint feedback_message_len check (char_length(message) <= 2000);
alter table public.feedback add constraint feedback_email_len check (email is null or char_length(email) <= 254);
revoke select, update, delete on public.feedback, public.events from anon, authenticated;
