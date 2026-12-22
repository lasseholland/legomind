-- LegoMind CMS: run this entire script in Supabase Dashboard > SQL Editor.
create table if not exists public.cms_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.cms_records (
  id uuid primary key default gen_random_uuid(),
  collection text not null check (collection in ('news','team','competitions','awards','shirts','pages')),
  record jsonb not null,
  position integer not null default 0,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists cms_records_public_order on public.cms_records(collection, published, position);

create table if not exists public.cms_collections (
  collection text primary key check (collection in ('news','team','competitions','awards','shirts','pages')),
  enabled boolean not null default false,
  updated_at timestamptz not null default now()
);

create table if not exists public.cms_meta (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create or replace function public.is_legomind_admin()
returns boolean language sql stable security definer
set search_path = '' as $$
  select exists (select 1 from public.cms_admins where user_id = (select auth.uid()));
$$;
revoke all on function public.is_legomind_admin() from public;
grant execute on function public.is_legomind_admin() to anon, authenticated;

alter table public.cms_admins enable row level security;
alter table public.cms_records enable row level security;
alter table public.cms_meta enable row level security;
alter table public.cms_collections enable row level security;

drop policy if exists "Admins can read their own admin row" on public.cms_admins;
create policy "Admins can read their own admin row" on public.cms_admins
  for select to authenticated using (user_id = (select auth.uid()));
-- No client-side INSERT/UPDATE/DELETE policy on cms_admins: promote admins only via SQL Editor.

drop policy if exists "Anyone can read published CMS content" on public.cms_records;
create policy "Anyone can read published CMS content" on public.cms_records
  for select to anon, authenticated using (published = true);
drop policy if exists "Admins can read all CMS content" on public.cms_records;
create policy "Admins can read all CMS content" on public.cms_records
  for select to authenticated using (public.is_legomind_admin());
drop policy if exists "Admins can insert CMS content" on public.cms_records;
create policy "Admins can insert CMS content" on public.cms_records
  for insert to authenticated with check (public.is_legomind_admin());
drop policy if exists "Admins can update CMS content" on public.cms_records;
create policy "Admins can update CMS content" on public.cms_records
  for update to authenticated using (public.is_legomind_admin()) with check (public.is_legomind_admin());
drop policy if exists "Admins can delete CMS content" on public.cms_records;
create policy "Admins can delete CMS content" on public.cms_records
  for delete to authenticated using (public.is_legomind_admin());

grant select on public.cms_records to anon, authenticated;
grant insert, update, delete on public.cms_records to authenticated;
grant select on public.cms_admins to authenticated;
grant select, insert, update, delete on public.cms_meta to authenticated;
grant select on public.cms_collections to anon, authenticated;
grant insert, update, delete on public.cms_collections to authenticated;
drop policy if exists "Public can read enabled CMS collections" on public.cms_collections;
create policy "Public can read enabled CMS collections" on public.cms_collections
  for select to anon, authenticated using (enabled = true);
drop policy if exists "Admins can read all CMS collections" on public.cms_collections;
create policy "Admins can read all CMS collections" on public.cms_collections
  for select to authenticated using (public.is_legomind_admin());
drop policy if exists "Admins can manage CMS collections" on public.cms_collections;
create policy "Admins can manage CMS collections" on public.cms_collections
  for all to authenticated using (public.is_legomind_admin()) with check (public.is_legomind_admin());
drop policy if exists "Admins can manage CMS metadata" on public.cms_meta;
create policy "Admins can manage CMS metadata" on public.cms_meta
  for all to authenticated using (public.is_legomind_admin()) with check (public.is_legomind_admin());

-- Public image bucket. Admins may upload; everyone can view published images.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('legomind-media', 'legomind-media', true, 10485760, array['image/jpeg','image/png','image/webp','image/gif'])
on conflict (id) do update set public = true, file_size_limit = 10485760;

drop policy if exists "Public can view LegoMind media" on storage.objects;
create policy "Public can view LegoMind media" on storage.objects for select to anon, authenticated using (bucket_id = 'legomind-media');
drop policy if exists "Admins can upload LegoMind media" on storage.objects;
create policy "Admins can upload LegoMind media" on storage.objects for insert to authenticated with check (bucket_id = 'legomind-media' and public.is_legomind_admin());
drop policy if exists "Admins can update LegoMind media" on storage.objects;
create policy "Admins can update LegoMind media" on storage.objects for update to authenticated using (bucket_id = 'legomind-media' and public.is_legomind_admin()) with check (bucket_id = 'legomind-media' and public.is_legomind_admin());
drop policy if exists "Admins can delete LegoMind media" on storage.objects;
create policy "Admins can delete LegoMind media" on storage.objects for delete to authenticated using (bucket_id = 'legomind-media' and public.is_legomind_admin());

-- After creating the first account in Authentication > Users, promote it:
-- insert into public.cms_admins (user_id)
-- select id from auth.users where email = 'YOUR-ADMIN-EMAIL';
-- Repeat the same SQL for each additional team administrator.

-- Existing installations: allow the new CMS-managed pages collection.
alter table public.cms_records drop constraint if exists cms_records_collection_check;
alter table public.cms_records add constraint cms_records_collection_check check (collection in ('news','team','competitions','awards','shirts','pages'));
alter table public.cms_collections drop constraint if exists cms_collections_collection_check;
alter table public.cms_collections add constraint cms_collections_collection_check check (collection in ('news','team','competitions','awards','shirts','pages'));
