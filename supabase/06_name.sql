-- ════════════════════════════════════════════════════════════════════
--  CKODE FOR CHANGE — name update
--
--  Where the name was shortened to "CKODE" on its own, it becomes
--  "Ckode For Change" (in blog posts). The full name "CKODE FOR CHANGE" is
--  left as it is. Course messages start with "C4C:" instead of "CKODE:".
--  How to use: Supabase → SQL Editor → New query → paste this file → Run.
--  Safe to run more than once. Your SMS sender ID is not changed, and email
--  addresses and links (ckodeforchange@…, ckode-for-change) are left alone.
-- ════════════════════════════════════════════════════════════════════

-- Blog posts: "CKODE" on its own (not followed by "for change", not part of a link)
update public.posts set
  title   = regexp_replace(title,   '(?<![/@._-])\mckode\M(?![-_.@/]|\s+for\s+change)', 'Ckode For Change', 'gi'),
  summary = regexp_replace(summary, '(?<![/@._-])\mckode\M(?![-_.@/]|\s+for\s+change)', 'Ckode For Change', 'gi'),
  body    = regexp_replace(body,    '(?<![/@._-])\mckode\M(?![-_.@/]|\s+for\s+change)', 'Ckode For Change', 'gi')
where title ~* 'ckode' or summary ~* 'ckode' or body ~* 'ckode';

-- Course messages: "CKODE: …" → "C4C: …" (only if the courses tables exist)
do $$
begin
  if to_regclass('public.courses') is not null then
    alter table public.courses
      alter column sms_received   set default 'C4C: Hi {name}, we received your application for {course}. We will text you after applications close on {deadline}.',
      alter column sms_accepted   set default 'C4C: Congrats {name}! You are accepted for {course}. Starts {date}, {time}, at {venue}. Reply YES to confirm your place.',
      alter column sms_waitlisted set default 'C4C: Hi {name}, {course} is full for now. You are on the waitlist and we will text you if a place opens.',
      alter column sms_declined   set default 'C4C: Hi {name}, thank you for applying to {course}. We could not offer you a place this time. We will text you about future courses.';
    update public.courses set
      sms_received   = regexp_replace(sms_received,   '^CKODE:', 'C4C:'),
      sms_accepted   = regexp_replace(sms_accepted,   '^CKODE:', 'C4C:'),
      sms_waitlisted = regexp_replace(sms_waitlisted, '^CKODE:', 'C4C:'),
      sms_declined   = regexp_replace(sms_declined,   '^CKODE:', 'C4C:');
  end if;
end $$;
