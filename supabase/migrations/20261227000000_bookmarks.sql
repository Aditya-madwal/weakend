-- Weakend bookmarks: one row per saved link, owned by the signed-in user.
-- Row Level Security makes each user's bookmarks visible only to them,
-- so the public anon key in the frontend cannot read or change anything on its own.

create table if not exists public.bookmarks (
  id         uuid primary key default gen_random_uuid(),
  owner      uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name       text not null check (char_length(name) between 1 and 200),
  link       text not null check (link ~* '^https?://[^\s]+$' and char_length(link) <= 2048),
  category   text not null default 'other' check (category in ('course', 'video', 'blog', 'other')),
  done       boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists bookmarks_owner_created_idx on public.bookmarks (owner, created_at desc);

-- Keep updated_at current.
create or replace function public.bookmarks_touch() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists bookmarks_touch on public.bookmarks;
create trigger bookmarks_touch before update on public.bookmarks
  for each row execute function public.bookmarks_touch();

-- Access: signed-in users only, and only their own rows.
alter table public.bookmarks enable row level security;

revoke all on public.bookmarks from anon, authenticated;
grant select, insert, update, delete on public.bookmarks to authenticated;

drop policy if exists "own bookmarks: read" on public.bookmarks;
drop policy if exists "own bookmarks: insert" on public.bookmarks;
drop policy if exists "own bookmarks: update" on public.bookmarks;
drop policy if exists "own bookmarks: delete" on public.bookmarks;

create policy "own bookmarks: read" on public.bookmarks
  for select to authenticated using ((select auth.uid()) = owner);
create policy "own bookmarks: insert" on public.bookmarks
  for insert to authenticated with check ((select auth.uid()) = owner);
create policy "own bookmarks: update" on public.bookmarks
  for update to authenticated using ((select auth.uid()) = owner) with check ((select auth.uid()) = owner);
create policy "own bookmarks: delete" on public.bookmarks
  for delete to authenticated using ((select auth.uid()) = owner);

-- Live sync between devices (Supabase Realtime respects the policies above).
do $$
begin
  if not exists (
    select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'bookmarks'
  ) then
    alter publication supabase_realtime add table public.bookmarks;
  end if;
end $$;
