-- ════════════════════════════════════════════════════════════════════
--  CKODE FOR CHANGE — update: team members editable in the dashboard
--
--  Run this ONCE in Supabase → SQL Editor → New query → paste → Run.
--  (New projects get this automatically from setup.sql.) Safe to run again.
-- ════════════════════════════════════════════════════════════════════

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
