-- ════════════════════════════════════════════════════════════════════
--  CKODE FOR CHANGE — WhatsApp update
--
--  Remembers whether an applicant uses WhatsApp on their number, so the
--  dashboard can message them there as well as by SMS.
--  How to use: Supabase → SQL Editor → New query → paste this file → Run.
--  Run it after 04_courses.sql. Safe to run more than once.
-- ════════════════════════════════════════════════════════════════════

alter table public.applications add column if not exists whatsapp boolean not null default false;
