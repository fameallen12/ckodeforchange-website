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
  type        text not null check (type in ('registration', 'mentor', 'contact', 'newsletter')),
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
