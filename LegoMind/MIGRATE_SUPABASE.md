# Moving LegoMind to a new Supabase project

Everything the site stores in Supabase lives in four places. The website code itself is static and does not move.

| What | Where it lives | How it moves |
|---|---|---|
| Page/news/team/... content (incl. drafts) | tables `cms_records`, `cms_collections`, `cms_meta` | script (or SQL) |
| Uploaded images | Storage bucket `legomind-media` | script (or manual) |
| Admin logins | Supabase Auth + table `cms_admins` | **recreate** (user IDs differ per project) |
| Connection settings | `js/cms-config.js` | edit one file |

Plan for about 20–30 minutes. Keep the old project running until the end, then nothing is lost if a step goes wrong.

---

## 1. Create the new project
1. supabase.com → **New project**. Choose a region close to your visitors (e.g. Frankfurt) and a strong database password.
2. When it is ready, open **Project Settings → API Keys** and note:
   - **Project URL** (`https://NEWREF.supabase.co`)
   - **anon / publishable key** (never the `service_role` / secret key)

## 2. Create the database structure
**SQL Editor → New query** → paste the whole of `supabase/schema.sql` → **Run**.

This creates the tables, Row Level Security policies, the public `legomind-media` bucket and its storage policies.
You do **not** need `migration-dynamic-pages.sql` — `schema.sql` already includes the `pages` collection.

## 3. Recreate the admin accounts
Passwords cannot be copied between projects, so create the accounts again.

1. **Authentication → Users → Add user → Create new user.** Tick *Auto Confirm User*. Use each person's e-mail and a new strong password.
2. In **SQL Editor** promote them (repeat per person):
   ```sql
   insert into public.cms_admins (user_id)
   select id from auth.users where email = 'person@example.com';
   ```
3. **Authentication → Sign In / Providers** (older UI: *Settings*): turn **off** "Allow new users to sign up". There is no public registration on this site.
4. **Authentication → URL Configuration**: set *Site URL* to your real domain. Not needed for password login, but avoids broken links if you ever use password-reset e-mails.

## 4. Copy the content and images

### Option A — the script (recommended)
It copies all records **including drafts**, every image (same paths), the "already seeded" flags, and rewrites image URLs so they point at the new project.
You need [Node.js](https://nodejs.org) 18 or newer.

```bash
cd LegoMind
npm install @supabase/supabase-js
cp tools/migrate.config.example.json tools/migrate.config.json    # Windows: copy …
# edit tools/migrate.config.json: old + new URL, anon key, and an ADMIN e-mail/password for each project
node tools/migrate-supabase.mjs --dry-run     # logs in and counts, changes nothing
node tools/migrate-supabase.mjs               # does the copy
```

- It refuses to write into a new project that already contains records. Add `--replace` to wipe the new CMS tables first.
- Only anon keys and admin logins are used; no secret keys. `tools/migrate.config.json` is git-ignored — delete it when you are done.
- Expected output ends with `NEW project now has N/N records`.

### Option B — by hand (no Node)
1. **Records.** In the *old* project's SQL Editor run this and copy the single result cell:
   ```sql
   select string_agg(stmt, E'\n') from (
     select format('insert into public.cms_records (id, collection, record, position, published, created_at, updated_at) values (%L, %L, %L::jsonb, %s, %L, %L, %L);',
            id, collection, record::text, position, published, created_at, updated_at) as stmt from public.cms_records
     union all
     select format('insert into public.cms_collections (collection, enabled) values (%L, %L) on conflict (collection) do update set enabled = excluded.enabled;', collection, enabled) from public.cms_collections
     union all
     select format('insert into public.cms_meta (key, value) values (%L, %L::jsonb) on conflict (key) do update set value = excluded.value;', key, value::text) from public.cms_meta
   ) s;
   ```
   Paste that output into the *new* project's SQL Editor and run it. (For large exports, `pg_dump --data-only --column-inserts -t public.cms_records -t public.cms_collections -t public.cms_meta` does the same.)
2. **Images.** In Storage, download the files from `legomind-media` in the old project and upload them to a bucket with the same name and the **same folder structure** in the new one (or use the Supabase CLI / an S3 client against Storage's S3 endpoint).
3. **Rewrite image URLs** in the new project's SQL Editor:
   ```sql
   update public.cms_records
   set record = replace(record::text, 'https://OLDREF.supabase.co', 'https://NEWREF.supabase.co')::jsonb;
   ```

### Option C — start fresh
Skip step 4. The first admin login imports the original content from `js/data.js`. You lose every edit and upload made through the CMS, so only choose this if the old project held nothing you want.

> Don't mix: if you copy `cms_records` but not `cms_meta`, the first admin login will see "not seeded yet" and import `data.js` **on top of** your data, creating duplicates.

## 5. Point the site at the new project
Edit `js/cms-config.js`:
```js
window.LM_CMS_CONFIG = {
  url: 'https://NEWREF.supabase.co',
  anonKey: 'NEW anon / publishable key'
};
```
The public site **and** the admin panel now both read this one file (the admin used to need the values typed into its setup card). Redeploy the whole folder (Cloudflare Pages: upload/push as usual).

Browsers that used the old admin keep a saved connection; the file takes priority over it, but if you ever need to clear it, use **Muuda ühendust** at the bottom of the admin sidebar.

## 6. Check it worked
- [ ] Public site loads and shows your content and images (open DevTools → Network: image URLs should contain `NEWREF`, none `OLDREF`).
- [ ] `/admin/` login works with a new admin account; every collection shows the expected record count.
- [ ] A draft you had before is still a draft (🟡 *MUSTAND*) and not visible on the public site.
- [ ] Upload a test image in a page, save, reload: it appears. Delete the test.
- [ ] Open the site in a private window while logged out: published content visible, no console errors.
- [ ] Sign-ups are disabled (step 3.3).

## 7. Clean up
Keep the old project for a week or two as a backup. Then **Project Settings → General → Pause** (reversible) or Delete it. Delete `tools/migrate.config.json`, and remove old admins' access in the old project if people leave.

## Troubleshooting
| Symptom | Cause / fix |
|---|---|
| Admin says "Juurdepääs puudub" | The account is not in `cms_admins` of the **new** project — redo step 3.2. |
| Admin shows setup card again | `js/cms-config.js` is empty/wrong, or the page is cached. Hard-refresh. |
| Images broken after moving | Files not uploaded to the same paths, or URLs not rewritten (step 4 Option B.3). |
| Duplicated news/team entries | `cms_meta` wasn't copied, so `data.js` got imported again. Delete the duplicates in the admin; copy `cms_meta`. |
| Script: "cannot read cms_admins" | `schema.sql` was not run in that project, or the key belongs to the other project. |
| Upload fails with a policy error | You are not an admin in that project, or the `legomind-media` bucket/policies are missing (re-run `schema.sql`; it is safe to re-run). |
