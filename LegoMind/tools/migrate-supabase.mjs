// Copies the LegoMind CMS from one Supabase project to another:
//   cms_records (incl. drafts), cms_collections, cms_meta  +  every file in the "legomind-media" bucket,
//   and rewrites image URLs inside the records so they point at the NEW project.
//
// Usage:   npm i @supabase/supabase-js     (once, in this folder or the project root)
//          copy migrate.config.example.json -> migrate.config.json and fill it in
//          node tools/migrate-supabase.mjs --dry-run     (reads only, changes nothing)
//          node tools/migrate-supabase.mjs               (does the copy)
//          node tools/migrate-supabase.mjs --replace     (wipe NEW cms tables first, then copy)
//
// Only anon/publishable keys + admin e-mail/password are used. No service-role key needed.
// Both admin accounts must already be listed in public.cms_admins of their own project.
import { createClient } from '@supabase/supabase-js';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const BUCKET = 'legomind-media';
const args = new Set(process.argv.slice(2));
const DRY = args.has('--dry-run'), REPLACE = args.has('--replace');
const here = path.dirname(fileURLToPath(import.meta.url));

function fail(msg) { console.error('\n✖ ' + msg + '\n'); process.exit(1); }
const must = (v, name) => { if (!v) fail(`migrate.config.json is missing "${name}"`); return v; };

let cfg;
try { cfg = JSON.parse(await readFile(path.join(here, 'migrate.config.json'), 'utf8')); }
catch (e) { fail('Could not read tools/migrate.config.json — copy migrate.config.example.json and fill it in. (' + e.message + ')'); }
const oldCfg = { url: must(cfg.old?.url, 'old.url').replace(/\/$/, ''), key: must(cfg.old?.anonKey, 'old.anonKey'), email: must(cfg.old?.email, 'old.email'), password: must(cfg.old?.password, 'old.password') };
const newCfg = { url: must(cfg.new?.url, 'new.url').replace(/\/$/, ''), key: must(cfg.new?.anonKey, 'new.anonKey'), email: must(cfg.new?.email, 'new.email'), password: must(cfg.new?.password, 'new.password') };
if (oldCfg.url === newCfg.url) fail('old.url and new.url are the same project.');

async function connect(label, c) {
  const client = createClient(c.url, c.key, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await client.auth.signInWithPassword({ email: c.email, password: c.password });
  if (error) fail(`${label}: login failed (${error.message}).`);
  const { data: admin, error: adminErr } = await client.from('cms_admins').select('user_id').eq('user_id', data.user.id).maybeSingle();
  if (adminErr) fail(`${label}: cannot read cms_admins (${adminErr.message}). Did you run supabase/schema.sql there?`);
  if (!admin) fail(`${label}: ${c.email} is not in public.cms_admins.`);
  console.log(`✔ ${label}: signed in as ${c.email}`);
  return client;
}
const check = (label, { data, error }) => { if (error) fail(`${label}: ${error.message}`); return data; };

async function listFiles(client, prefix = '') {
  const files = [];
  for (let offset = 0; ; offset += 100) {
    const items = check(`list ${prefix || '/'}`, await client.storage.from(BUCKET).list(prefix, { limit: 100, offset, sortBy: { column: 'name', order: 'asc' } }));
    for (const it of items) {
      const p = prefix ? `${prefix}/${it.name}` : it.name;
      if (it.id === null || it.id === undefined) files.push(...await listFiles(client, p)); // folder
      else files.push(p);
    }
    if (items.length < 100) break;
  }
  return files;
}

const oldDb = await connect('OLD project', oldCfg);
const newDb = await connect('NEW project', newCfg);

const records = check('read old cms_records', await oldDb.from('cms_records').select('*').order('collection').order('position'));
const collections = check('read old cms_collections', await oldDb.from('cms_collections').select('*'));
const meta = check('read old cms_meta', await oldDb.from('cms_meta').select('*'));
const files = await listFiles(oldDb);
console.log(`\nOld project holds: ${records.length} records (${records.filter(r => !r.published).length} drafts), ${collections.length} collections, ${meta.length} meta rows, ${files.length} image files.`);

const existing = check('read new cms_records', await newDb.from('cms_records').select('id', { count: 'exact', head: false }));
if (existing.length && !REPLACE) fail(`The NEW project already has ${existing.length} records. Re-run with --replace to wipe them first, or use an empty project.`);
if (DRY) { console.log('\nDry run: nothing was changed.'); process.exit(0); }

if (REPLACE && existing.length) {
  check('clear new cms_records', await newDb.from('cms_records').delete().neq('id', '00000000-0000-0000-0000-000000000000'));
  console.log(`• cleared ${existing.length} existing records in NEW project`);
}

// 1) images, same paths, so URLs only differ by host
let copied = 0;
for (const p of files) {
  const { data: blob, error } = await oldDb.storage.from(BUCKET).download(p);
  if (error) fail(`download ${p}: ${error.message}`);
  const up = await newDb.storage.from(BUCKET).upload(p, blob, { contentType: blob.type || undefined, upsert: true, cacheControl: '3600' });
  if (up.error) fail(`upload ${p}: ${up.error.message}`);
  process.stdout.write(`\r• images copied: ${++copied}/${files.length}`);
}
if (files.length) process.stdout.write('\n');

// 2) records, with image URLs pointed at the new project
const oldBase = `${oldCfg.url}/storage/v1/object/public/${BUCKET}/`, newBase = `${newCfg.url}/storage/v1/object/public/${BUCKET}/`;
const rewrite = (rec) => JSON.parse(JSON.stringify(rec).split(oldBase).join(newBase));
const rows = records.map(r => ({ id: r.id, collection: r.collection, record: rewrite(r.record), position: r.position, published: r.published, created_at: r.created_at, updated_at: r.updated_at }));
for (let i = 0; i < rows.length; i += 100) check('insert records', await newDb.from('cms_records').insert(rows.slice(i, i + 100)));
console.log(`• records copied: ${rows.length}`);

if (collections.length) check('upsert collections', await newDb.from('cms_collections').upsert(collections.map(({ collection, enabled }) => ({ collection, enabled })), { onConflict: 'collection' }));
// meta carries the "initial content seeded" flags — copying it stops the admin from re-importing data.js on top of your data
if (meta.length) check('upsert meta', await newDb.from('cms_meta').upsert(meta.map(({ key, value }) => ({ key, value })), { onConflict: 'key' }));
console.log(`• collections: ${collections.length}, meta rows: ${meta.length}`);

// 3) verify
const after = check('verify', await newDb.from('cms_records').select('id,record'));
const stale = after.filter(r => JSON.stringify(r.record).includes(oldCfg.url)).length;
console.log(`\n✔ NEW project now has ${after.length}/${records.length} records.` + (stale ? `  ⚠ ${stale} record(s) still mention the old project URL — check them.` : ''));
console.log('Next: put the NEW url + anon key into js/cms-config.js and redeploy.');
