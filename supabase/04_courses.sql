-- ════════════════════════════════════════════════════════════════════
--  CKODE FOR CHANGE — Courses update
--
--  Adds courses/workshops, course applications and the SMS alerts list.
--  How to use: Supabase → SQL Editor → New query → paste this file → Run.
--  Safe to run more than once. (It is also included in setup.sql.)
-- ════════════════════════════════════════════════════════════════════

-- ─── Courses ─────────────────────────────────────────────────────────
create table if not exists public.courses (
  id             uuid primary key default gen_random_uuid(),
  slug           text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title          text not null check (length(title) between 1 and 200),
  program        text,                               -- program id from lib/site.ts, e.g. 'web-development'
  summary        text not null default '',           -- shown on the course card
  description    text not null default '',           -- Markdown, shown on the course page
  outcomes       text not null default '',           -- "what you will learn", one per line
  audience       text not null default '',           -- who it is for
  cover_url      text,
  mode           text not null default 'in_person' check (mode in ('in_person', 'online')),
  town           text not null default '',           -- shown publicly, e.g. 'Kumasi'
  start_date     date,
  end_date       date,
  schedule       text not null default '',           -- e.g. 'Saturdays, 9:00 am – 1:00 pm'
  capacity       int check (capacity is null or capacity > 0),
  deadline       date,                               -- last day to apply
  min_age        int check (min_age is null or min_age between 0 and 120),
  max_age        int check (max_age is null or max_age between 0 and 120),
  ask_guardian   boolean not null default true,      -- ask under-18s for a parent/guardian
  ask_experience boolean not null default true,
  status         text not null default 'draft'
                 check (status in ('draft', 'coming_soon', 'open', 'closed', 'completed')),
  post_id        uuid references public.posts (id) on delete set null,  -- story after it ends
  sms_received   text not null default 'CKODE: Hi {name}, we received your application for {course}. We will text you after applications close on {deadline}.',
  sms_accepted   text not null default 'CKODE: Congrats {name}! You are accepted for {course}. Starts {date}, {time}, at {venue}. Reply YES to confirm your place.',
  sms_waitlisted text not null default 'CKODE: Hi {name}, {course} is full for now. You are on the waitlist and we will text you if a place opens.',
  sms_declined   text not null default 'CKODE: Hi {name}, thank you for applying to {course}. We could not offer you a place this time. We will text you about future courses.',
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create index if not exists courses_status_start_idx on public.courses (status, start_date);

drop trigger if exists courses_touch on public.courses;
create trigger courses_touch before update on public.courses
  for each row execute function public.touch_updated_at();

-- Private course details: the exact venue / meeting link. Only admins can read
-- it; accepted learners get it by SMS.
create table if not exists public.course_private (
  course_id  uuid primary key references public.courses (id) on delete cascade,
  venue      text not null default ''
);

-- ─── Applications ────────────────────────────────────────────────────
create table if not exists public.applications (
  id              uuid primary key default gen_random_uuid(),
  course_id       uuid not null references public.courses (id) on delete cascade,
  name            text not null check (length(name) between 2 and 120),
  phone           text not null check (length(phone) between 9 and 20),
  age             int check (age is null or age between 5 and 100),
  town            text check (length(town) <= 120),
  school          text check (length(school) <= 160),
  experience      text check (length(experience) <= 40),
  reason          text not null check (length(reason) between 50 and 1500),
  heard_from      text check (length(heard_from) <= 60),
  guardian_name   text check (length(guardian_name) <= 120),
  guardian_phone  text check (length(guardian_phone) <= 20),
  status          text not null default 'pending'
                  check (status in ('pending', 'accepted', 'waitlisted', 'declined')),
  note            text,                              -- private note for the team
  sms_status      text,                              -- last SMS: 'sent', 'failed' or 'off'
  sms_at          timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  unique (course_id, phone)                          -- one application per phone per course
);

create index if not exists applications_course_idx on public.applications (course_id, status, created_at);

drop trigger if exists applications_touch on public.applications;
create trigger applications_touch before update on public.applications
  for each row execute function public.touch_updated_at();

-- ─── SMS alerts list ("text me when a new course opens") ─────────────
create table if not exists public.sms_alerts (
  id          uuid primary key default gen_random_uuid(),
  phone       text not null check (length(phone) between 9 and 20),
  program     text not null default 'any',           -- program id, or 'any'
  created_at  timestamptz not null default now(),
  unique (phone, program)
);

-- ─── Places taken (public) ───────────────────────────────────────────
-- Visitors can't read applications, but the website shows "8 places left".
-- This returns only the number of accepted learners per course.
create or replace function public.course_places_taken()
returns table (course_id uuid, taken int)
language sql
stable
security definer
set search_path = public
as $$
  select a.course_id, count(*)::int
  from public.applications a
  join public.courses c on c.id = a.course_id
  where a.status = 'accepted' and c.status <> 'draft'
  group by a.course_id;
$$;

-- ─── Security rules ──────────────────────────────────────────────────
alter table public.courses        enable row level security;
alter table public.course_private enable row level security;
alter table public.applications   enable row level security;
alter table public.sms_alerts     enable row level security;

-- courses: everyone sees courses that aren't drafts; only admins change them
drop policy if exists "courses public read" on public.courses;
create policy "courses public read" on public.courses for select to anon, authenticated
  using (status <> 'draft' or public.is_admin());
drop policy if exists "courses admin insert" on public.courses;
create policy "courses admin insert" on public.courses for insert to authenticated with check (public.is_admin());
drop policy if exists "courses admin update" on public.courses;
create policy "courses admin update" on public.courses for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
drop policy if exists "courses admin delete" on public.courses;
create policy "courses admin delete" on public.courses for delete to authenticated using (public.is_admin());

-- course_private: admins only
drop policy if exists "course private admin" on public.course_private;
create policy "course private admin" on public.course_private for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- applications: anyone can apply to an open course before its deadline;
-- only admins can read or change applications
drop policy if exists "applications public insert" on public.applications;
create policy "applications public insert" on public.applications for insert to anon, authenticated
  with check (
    status = 'pending' and note is null and sms_status is null
    and exists (
      select 1 from public.courses c
      where c.id = course_id and c.status = 'open'
        and (c.deadline is null or c.deadline >= current_date)
    )
  );
drop policy if exists "applications admin read" on public.applications;
create policy "applications admin read" on public.applications for select to authenticated using (public.is_admin());
drop policy if exists "applications admin update" on public.applications;
create policy "applications admin update" on public.applications for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
drop policy if exists "applications admin delete" on public.applications;
create policy "applications admin delete" on public.applications for delete to authenticated using (public.is_admin());

-- sms_alerts: anyone can sign up; only admins can read or remove
drop policy if exists "sms alerts public insert" on public.sms_alerts;
create policy "sms alerts public insert" on public.sms_alerts for insert to anon, authenticated with check (true);
drop policy if exists "sms alerts admin read" on public.sms_alerts;
create policy "sms alerts admin read" on public.sms_alerts for select to authenticated using (public.is_admin());
drop policy if exists "sms alerts admin delete" on public.sms_alerts;
create policy "sms alerts admin delete" on public.sms_alerts for delete to authenticated using (public.is_admin());

grant select on public.courses to anon, authenticated;
grant insert, update, delete on public.courses to authenticated;
grant select, insert, update, delete on public.course_private to authenticated;
grant insert on public.applications, public.sms_alerts to anon, authenticated;
grant select, update, delete on public.applications to authenticated;
grant select, delete on public.sms_alerts to authenticated;
grant execute on function public.course_places_taken() to anon, authenticated;

