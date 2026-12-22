-- ════════════════════════════════════════════════════════════════════
--  CKODE FOR CHANGE — database setup for the admin dashboard
--
--  How to use: Supabase → your project → SQL Editor → New query →
--  paste this whole file → Run. Safe to run again later.
--
--  ► Before running, change the email on the line marked ★ below to
--    the email(s) of the people who should be admins.
-- ════════════════════════════════════════════════════════════════════

-- ─── Admins ──────────────────────────────────────────────────────────
-- Only people whose email is in this list can use the dashboard, even if
-- someone else manages to create an account.
create table if not exists public.admins (
  email text primary key,
  added_at timestamptz not null default now()
);

insert into public.admins (email) values
  ('ckodeforchange@gmail.com'),           -- ★ change / add admin emails here
  ('certacitodheflash@gmail.com')         --   (one per line, comma between lines)
on conflict do nothing;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admins
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

-- ─── Blog posts ──────────────────────────────────────────────────────
create table if not exists public.posts (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title       text not null check (length(title) between 1 and 200),
  summary     text not null default '',
  body        text not null default '',
  status      text not null default 'completed' check (status in ('completed', 'ongoing', 'upcoming')),
  date        date not null default current_date,
  location    text,
  cover_url   text,
  published   boolean not null default false,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists posts_published_date_idx on public.posts (published, date desc);

-- ─── Gallery photos ──────────────────────────────────────────────────
create table if not exists public.photos (
  id          uuid primary key default gen_random_uuid(),
  url         text not null,
  path        text,                        -- file path in storage (used when deleting)
  alt         text not null default '',
  caption     text,
  post_id     uuid references public.posts (id) on delete set null,
  created_at  timestamptz not null default now()
);

create index if not exists photos_created_idx on public.photos (created_at desc);
create index if not exists photos_post_idx on public.photos (post_id);

-- ─── Form submissions ────────────────────────────────────────────────
create table if not exists public.submissions (
  id          uuid primary key default gen_random_uuid(),
  type        text not null check (type in ('registration', 'mentor', 'contact', 'newsletter', 'volunteer')),
  name        text check (length(name) <= 200),
  email       text check (length(email) <= 320),
  phone       text check (length(phone) <= 50),
  data        jsonb not null default '{}'::jsonb check (pg_column_size(data) <= 20000),
  status      text not null default 'new' check (status in ('new', 'reviewed', 'archived')),
  created_at  timestamptz not null default now()
);

create index if not exists submissions_type_created_idx on public.submissions (type, created_at desc);

-- Keep updated_at current on posts
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists posts_touch on public.posts;
create trigger posts_touch before update on public.posts
  for each row execute function public.touch_updated_at();

-- ─── Security rules (Row Level Security) ─────────────────────────────
alter table public.admins      enable row level security;
alter table public.posts       enable row level security;
alter table public.photos      enable row level security;
alter table public.submissions enable row level security;

-- admins: admins can see the list; changes are made here in SQL only
drop policy if exists "admins read" on public.admins;
create policy "admins read" on public.admins for select to authenticated using (public.is_admin());

-- posts: everyone sees published posts; admins see and change everything
drop policy if exists "posts public read" on public.posts;
create policy "posts public read" on public.posts for select to anon, authenticated
  using (published or public.is_admin());
drop policy if exists "posts admin insert" on public.posts;
create policy "posts admin insert" on public.posts for insert to authenticated with check (public.is_admin());
drop policy if exists "posts admin update" on public.posts;
create policy "posts admin update" on public.posts for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
drop policy if exists "posts admin delete" on public.posts;
create policy "posts admin delete" on public.posts for delete to authenticated using (public.is_admin());

-- photos: everyone can see them; admins change them
drop policy if exists "photos public read" on public.photos;
create policy "photos public read" on public.photos for select to anon, authenticated using (true);
drop policy if exists "photos admin insert" on public.photos;
create policy "photos admin insert" on public.photos for insert to authenticated with check (public.is_admin());
drop policy if exists "photos admin update" on public.photos;
create policy "photos admin update" on public.photos for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
drop policy if exists "photos admin delete" on public.photos;
create policy "photos admin delete" on public.photos for delete to authenticated using (public.is_admin());

-- submissions: anyone can send one (as "new"); only admins can read or change them
drop policy if exists "submissions public insert" on public.submissions;
create policy "submissions public insert" on public.submissions for insert to anon, authenticated
  with check (status = 'new');
drop policy if exists "submissions admin read" on public.submissions;
create policy "submissions admin read" on public.submissions for select to authenticated using (public.is_admin());
drop policy if exists "submissions admin update" on public.submissions;
create policy "submissions admin update" on public.submissions for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
drop policy if exists "submissions admin delete" on public.submissions;
create policy "submissions admin delete" on public.submissions for delete to authenticated using (public.is_admin());

grant usage on schema public to anon, authenticated;
grant select on public.posts, public.photos to anon, authenticated;
grant insert on public.submissions to anon, authenticated;
grant select, insert, update, delete on public.posts, public.photos, public.submissions to authenticated;
grant select on public.admins to authenticated;
grant execute on function public.is_admin() to anon, authenticated;

-- ─── Home page videos (YouTube) ──────────────────────────────────────
create table if not exists public.videos (
  id          uuid primary key default gen_random_uuid(),
  youtube_id  text not null check (youtube_id ~ '^[A-Za-z0-9_-]{11}$'),
  title       text not null check (length(title) between 1 and 200),
  sort_order  integer not null default 0,
  published   boolean not null default true,
  created_at  timestamptz not null default now()
);

create index if not exists videos_order_idx on public.videos (sort_order, created_at);

alter table public.videos enable row level security;

drop policy if exists "videos public read" on public.videos;
create policy "videos public read" on public.videos for select to anon, authenticated
  using (published or public.is_admin());
drop policy if exists "videos admin insert" on public.videos;
create policy "videos admin insert" on public.videos for insert to authenticated with check (public.is_admin());
drop policy if exists "videos admin update" on public.videos;
create policy "videos admin update" on public.videos for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
drop policy if exists "videos admin delete" on public.videos;
create policy "videos admin delete" on public.videos for delete to authenticated using (public.is_admin());

grant select on public.videos to anon, authenticated;
grant insert, update, delete on public.videos to authenticated;

-- First video (you can rename or replace it in the dashboard → Videos)
insert into public.videos (youtube_id, title, sort_order)
select 'UIS29--VeD8', 'CKODE FOR CHANGE in action', 0
where not exists (select 1 from public.videos where youtube_id = 'UIS29--VeD8');

-- ─── Team members ──────────────────────────────────────────────────────
create table if not exists public.team_members (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (length(name) between 1 and 120),
  role        text not null default '' check (length(role) <= 160),
  photo_url   text,
  photo_path  text,                        -- file path in storage, for photos uploaded in the dashboard
  sort_order  integer not null default 0,
  published   boolean not null default true,
  created_at  timestamptz not null default now()
);

create index if not exists team_members_order_idx on public.team_members (sort_order, created_at);

alter table public.team_members enable row level security;

drop policy if exists "team public read" on public.team_members;
create policy "team public read" on public.team_members for select to anon, authenticated
  using (published or public.is_admin());
drop policy if exists "team admin insert" on public.team_members;
create policy "team admin insert" on public.team_members for insert to authenticated with check (public.is_admin());
drop policy if exists "team admin update" on public.team_members;
create policy "team admin update" on public.team_members for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
drop policy if exists "team admin delete" on public.team_members;
create policy "team admin delete" on public.team_members for delete to authenticated using (public.is_admin());

grant select on public.team_members to anon, authenticated;
grant insert, update, delete on public.team_members to authenticated;

-- The current team (only added if the table is empty)
insert into public.team_members (name, role, photo_url, sort_order)
select * from (values
  ('Acheampong Phanuel', 'Co-founder',                     '/team/acheampong-phanuel.webp', 0),
  ('Prince Larbi',       'Robotics Team Lead',             '/team/prince-larbi.webp',       1),
  ('Eric Agornyah',      'Software Development Team Lead', '/team/eric-agornyah.webp',      2),
  ('Ahiati Prudence',    'Graphic Design Team Lead',       '/team/ahiati-prudence.webp',    3),
  ('Akoto Derrick',      'Outreach Coordinator',           '/team/akoto-derrick.webp',      4),
  ('Agbemasu Xorlali',   'Content Writer & Editor',        '/team/agbemasu-xorlali.webp',   5)
) as t(name, role, photo_url, sort_order)
where not exists (select 1 from public.team_members);

-- ─── Photo storage ───────────────────────────────────────────────────
-- A public "media" bucket for gallery photos and blog cover images (max 10 MB each).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
on conflict (id) do update
  set public = true,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "media admin read" on storage.objects;
create policy "media admin read" on storage.objects for select to authenticated
  using (bucket_id = 'media' and public.is_admin());
drop policy if exists "media admin upload" on storage.objects;
create policy "media admin upload" on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and public.is_admin());
drop policy if exists "media admin update" on storage.objects;
create policy "media admin update" on storage.objects for update to authenticated
  using (bucket_id = 'media' and public.is_admin());
drop policy if exists "media admin delete" on storage.objects;
create policy "media admin delete" on storage.objects for delete to authenticated
  using (bucket_id = 'media' and public.is_admin());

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
  sms_received   text not null default 'C4C: Hi {name}, we received your application for {course}. We will text you after applications close on {deadline}.',
  sms_accepted   text not null default 'C4C: Congrats {name}! You are accepted for {course}. Starts {date}, {time}, at {venue}. Reply YES to confirm your place.',
  sms_waitlisted text not null default 'C4C: Hi {name}, {course} is full for now. You are on the waitlist and we will text you if a place opens.',
  sms_declined   text not null default 'C4C: Hi {name}, thank you for applying to {course}. We could not offer you a place this time. We will text you about future courses.',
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


-- ─── WhatsApp (same as 05_whatsapp.sql) ──────────────────────────────
alter table public.applications add column if not exists whatsapp boolean not null default false;

-- ─── Volunteer roles (same as 07_roles.sql) ──────────────────────────
create table if not exists public.roles (
  id               uuid primary key default gen_random_uuid(),
  slug             text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title            text not null check (length(title) between 1 and 120),
  summary          text not null default '',      -- one or two sentences, shown on the list
  responsibilities text not null default '',      -- one per line
  requirements     text not null default '',      -- "You'd be a good fit if…", one per line
  perks            text not null default '',      -- "What you get", one per line
  commitment       text not null default '',      -- e.g. "3–5 hours a week · 6-month term"
  location         text not null default '',      -- e.g. "Remote" or "Kumasi, with some travel"
  status           text not null default 'open' check (status in ('open', 'closed')),
  sort_order       integer not null default 0,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

drop trigger if exists roles_touch on public.roles;
create trigger roles_touch before update on public.roles
  for each row execute function public.touch_updated_at();

alter table public.roles enable row level security;

-- Everyone sees open roles; admins see and change all of them
drop policy if exists "roles public read" on public.roles;
create policy "roles public read" on public.roles for select to anon, authenticated
  using (status = 'open' or public.is_admin());
drop policy if exists "roles admin insert" on public.roles;
create policy "roles admin insert" on public.roles for insert to authenticated with check (public.is_admin());
drop policy if exists "roles admin update" on public.roles;
create policy "roles admin update" on public.roles for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
drop policy if exists "roles admin delete" on public.roles;
create policy "roles admin delete" on public.roles for delete to authenticated using (public.is_admin());

grant select on public.roles to anon, authenticated;
grant insert, update, delete on public.roles to authenticated;

-- Volunteer applications are a new kind of form submission
alter table public.submissions drop constraint if exists submissions_type_check;
alter table public.submissions add constraint submissions_type_check
  check (type in ('registration', 'mentor', 'contact', 'newsletter', 'volunteer'));

-- The first two roles (edit them in the dashboard; nothing is added twice)
insert into public.roles (slug, title, summary, responsibilities, requirements, perks, commitment, location, sort_order)
values
(
  'course-coordinator',
  'Course Coordinator',
  'Help our courses run smoothly, from booking the venue to welcoming learners on the day.',
  E'Find and book venues with schools and community partners\nSet course dates with the programs team and post them on the website\nReview applications together with the course mentor\nMessage learners by SMS and WhatsApp from our dashboard\nBe there on course days: set-up, attendance and photos\nCollect numbers and feedback after each course',
  E'You are organised and you follow through\nYou are comfortable with WhatsApp, email and simple spreadsheets\nYou can get to course venues in your area\nYou care about young people getting a fair chance',
  E'A certificate and a recommendation letter from the founders\nA real title for your CV and LinkedIn, and a profile on our website\nFree access to our courses and any training partners give us\nTransport or data allowance on course days when a sponsor covers it\nFirst consideration when paid roles open up',
  'About 4–6 hours a week, more on course days · 6-month term',
  'Ghana · in person on course days',
  1
),
(
  'communications-volunteer',
  'Communications Volunteer',
  'Tell our story: write about our courses, take photos and video, and keep our social media alive.',
  E'Write a short blog post after each course\nTake or collect photos and short videos on course days\nPlan and post on WhatsApp, Instagram, LinkedIn and Telegram\nPut together our newsletter\nKeep the website gallery and videos up to date from the dashboard',
  E'You write clearly in English\nYou have used Canva, CapCut or similar tools, or are keen to learn\nYou know how social media works and enjoy it',
  E'A certificate and a recommendation letter from the founders\nReal published work for your portfolio\nA real title for your CV and LinkedIn, and a profile on our website\nFree access to our courses and any training partners give us\nFirst consideration when paid roles open up',
  'About 3–5 hours a week · 6-month term',
  'Remote, with some course days',
  2
)
on conflict (slug) do nothing;
