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
  ('ckodeforchange@gmail.com''certacitodheflash@gmail.com' )            -- ★ change / add admin emails here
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
