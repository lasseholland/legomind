-- Run once in Supabase Dashboard > SQL Editor for an existing LegoMind CMS.
-- Adds the CMS collection used for the editable FLL Unearthed page and custom menu pages.
alter table public.cms_records drop constraint if exists cms_records_collection_check;
alter table public.cms_records add constraint cms_records_collection_check
  check (collection in ('news','team','competitions','awards','shirts','pages'));
alter table public.cms_collections drop constraint if exists cms_collections_collection_check;
alter table public.cms_collections add constraint cms_collections_collection_check
  check (collection in ('news','team','competitions','awards','shirts','pages'));
insert into public.cms_collections (collection, enabled)
values ('pages', true)
on conflict (collection) do update set enabled = true, updated_at = now();
