# LegoMind website + Admin CMS

This folder contains the original LegoMind static website and its new private admin console.

## Run locally

Open this folder in VS Code and use the Live Server extension, then visit:
- Public site: `http://127.0.0.1:5500/`
- Admin panel: `http://127.0.0.1:5500/admin/`

A local web server is recommended because the CMS uses JavaScript modules.

## Admin setup

Read **ADMIN_SETUP_ET.md** and run **supabase/schema.sql** in your own Supabase project. Then configure `js/cms-config.js`, create user accounts, and promote each administrator in `public.cms_admins` as described in the guide.

The admin panel is not ready for login until a Supabase project has been configured and at least one account has been granted administrator access. No passwords or secret service-role keys are included in this project.

## Collections

The CMS manages news, team members, competitions, awards and shirts. The first administrator login imports the existing site content into the database once. Published CMS content is then loaded by the public website; unpublished records remain visible only to authorized administrators.

## Security

The CMS uses Supabase Auth and Row Level Security. Never put a Supabase service-role key in browser code. Only the anon/publishable key belongs in `js/cms-config.js`.

## Visual page editor
**Lehed / FLL** in the admin has a block-based page builder with a live mobile/tablet/desktop preview (see the end of `ADMIN_SETUP_ET.md`).

## Moving to another Supabase project
See `MIGRATE_SUPABASE.md` (includes a copy script in `tools/`). The connection is now configured in one place: `js/cms-config.js` (used by both the site and `/admin/`).
