-- Weakend is a single-user site: bookmarks no longer require signing in.
-- The app's publishable (anon) key can read and write this one table directly.
-- Note: anyone who has the site and its public key can do the same, so a row cap
-- limits abuse. To bring back per-user privacy, revert to the policies in
-- 20261227000000_bookmarks.sql.

alter table public.bookmarks alter column owner drop not null;
alter table public.bookmarks alter column owner set default null;

drop policy if exists "own bookmarks: read" on public.bookmarks;
drop policy if exists "own bookmarks: insert" on public.bookmarks;
drop policy if exists "own bookmarks: update" on public.bookmarks;
drop policy if exists "own bookmarks: delete" on public.bookmarks;
drop policy if exists "bookmarks: public read" on public.bookmarks;
drop policy if exists "bookmarks: public write" on public.bookmarks;

grant select, insert, update, delete on public.bookmarks to anon, authenticated;

create policy "bookmarks: public read" on public.bookmarks
  for select to anon, authenticated using (true);
create policy "bookmarks: public write" on public.bookmarks
  for all to anon, authenticated using (true) with check (true);

-- Cap the table so a leaked key can't flood it.
create or replace function public.bookmarks_cap() returns trigger
language plpgsql set search_path = '' as $$
begin
  if (select count(*) from public.bookmarks) >= 5000 then
    raise exception 'Bookmark limit reached (5000).';
  end if;
  return new;
end $$;

drop trigger if exists bookmarks_cap on public.bookmarks;
create trigger bookmarks_cap before insert on public.bookmarks
  for each row execute function public.bookmarks_cap();
