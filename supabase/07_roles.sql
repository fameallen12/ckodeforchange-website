-- ════════════════════════════════════════════════════════════════════
--  CKODE FOR CHANGE — Volunteer roles update
--
--  Adds volunteer roles that you open and close from the dashboard
--  (Roles), shown on the website's "Join the team" page. Applications
--  arrive in the dashboard under Submissions → Volunteer applications.
--  How to use: Supabase → SQL Editor → New query → paste this file → Run.
--  Safe to run more than once.
-- ════════════════════════════════════════════════════════════════════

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
