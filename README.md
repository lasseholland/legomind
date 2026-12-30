# LegoMind website

## Muutmine / Editing
1. Unzip, then open `admin/index.html` in **Chrome or Edge** (double-click). No install, login or database.
2. Press **Vali veebilehe kaust** and pick this folder.
3. Edit, then press **Salvesta**. **Kliki ja muuda** lets you click any element to change it. Saving also rebuilds all HTML pages (don't edit them by hand). Content goes to `js/data.js` (previous version: `js/data.backup.js`), new images to `img/`.
4. Links are clean URLs for Cloudflare Pages, so test with `npx serve` (not double-click), then upload the whole folder to your host (e.g. Cloudflare Pages).

The `admin` folder can be left out of the upload.

Saving translates new or changed Estonian text to EN/RU (MyMemory, sends the team e-mail for a higher daily limit). Clear an EN/RU field to have it translated again.
