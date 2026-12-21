-- ════════════════════════════════════════════════════════════════════
--  CKODE FOR CHANGE — update: home page video slideshow
--
--  Run this ONCE in Supabase → SQL Editor → New query → paste → Run.
--  (New projects get this automatically from setup.sql.) Safe to run again.
-- ════════════════════════════════════════════════════════════════════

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
