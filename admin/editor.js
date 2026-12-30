/* ----- one field style for every section (same look as the page editor) ----- */
const names = { title: 'Pealkiri', body: 'Sisutekst', name: 'Nimi', roles: 'Rollid', t: 'Nimetus', y: 'Aasta / hooaeg', s: 'Tulemus', k: 'Ülarida', d: 'Kirjeldus', img: 'Pilt', imgs: 'Pildid', tag: 'Märksõna', season: 'Hooaja nimi', slug: 'URL-i tunnus', date: 'Kuupäev', scores: 'Punktid', total: 'Kokku', youtube: 'YouTube', instagram: 'Instagram', tiktok: 'TikTok', email: 'E-post', mentor: 'Juhendaja', eyebrow: 'Ülarida', lead: 'Sissejuhatus', cta: 'Nupp', cta2: 'Teine nupp', imgAlt: 'Pildi kirjeldus', alt: 'Pildi kirjeldus', tag2: 'Pildi silt', badge: 'Ülemine silt', season: 'Hooaeg', caption: 'Pildiallkiri', stats: 'Arvude selgitused', all: '„Kõik” nupp', back: 'Tagasi-nupp', recent: 'Hiljutiste pealkiri', scores: 'Punktide pealkiri', sub: 'Alltekst', email: 'E-post', write: 'Kirjuta-nupp', copy: 'Kopeeri-nupp', copied: 'Kopeeritud teade', social: 'Sotsiaalmeedia pealkiri', mentor: 'Juhendaja silt', zoom: 'Suurendamise silt', total: 'Kokku silt', footer: 'Jalus', close: 'Sulge', readMore: 'Loe edasi', nav: 'Menüü', menuOpen: 'Ava menüü', homeAria: 'Avalehe link', mainNav: 'Peamenüü', langAria: 'Keele valik', metaDesc: 'Lehe kirjeldus otsingumootoritele', heroImg: 'Suur pilt', aboutImg: 'Meist pilt', seasons: 'Hooaegu', members: 'Liikmeid', youtubeHandle: 'YouTube’i nimi', instagramHandle: 'Instagrami nimi', tiktokHandle: 'TikToki nimi', tiim: 'Tiim', uudised: 'Uudised', unearthed: 'FLL', voistlused: 'Võistlused', auhinnad: 'Auhinnad', sargid: 'Särgid', kontakt: 'Kontakt', '': 'Kodu', hero: 'Lehe ülaosa', latest: 'Uudiste plokk', yt: 'YouTube’i plokk', notfound: 'Puuduva lehe teade' };
// interface texts, shown on the tab of the page they belong to
const pageTexts = { home: ['hero', 'stats', 'latest', 'yt'], news: ['news', 'readMore'], team: ['team'], competitions: ['comps'], awards: ['awards'], shirts: ['shirts'], about: ['about'], values: ['values'], socials: ['contact'], pages: ['turbo.total'], general: ['nav', 'footer', 'back', 'close', 'notfound', 'metaDesc', 'menuOpen', 'homeAria', 'mainNav', 'langAria'] };
const isText = (v) => typeof v === 'string' || (Array.isArray(v) && v.every(x => typeof x === 'string'));
function join(et, en, ru) {
  if (isText(et)) return { et, en, ru };
  if (Array.isArray(et)) return { raw: [et, en, ru] };
  return Object.fromEntries(Object.keys(et).map(k => [k, join(et[k], en?.[k], ru?.[k])]));
}
function split(node, i) {
  if (node.raw) return node.raw[i];
  if (isLoc(node)) return node[LANGS[i]] ?? node.et;
  return Object.fromEntries(Object.entries(node).map(([k, v]) => [k, split(v, i)]));
}
let ui;
const loadUi = (t) => { ui = join(t.et, t.en, t.ru); };
const uiText = () => 'window.LM_UI = ' + JSON.stringify(Object.fromEntries(LANGS.map((l, i) => [l, split(ui, i)])), null, 2) + ';\n';
function uiField(box, key) {
  const node = box[key];
  if (isLoc(node)) return field(box, key, { type: 'loc', list: Array.isArray(node.et) }, names[key] ?? key);
  return h('div', {}, h('h4', { textContent: names[key] || key }), Object.keys(node).filter(k => !node[k].raw).map(k => uiField(node, k)));
}
function renderTexts() {
  const paths = pageTexts[tab] || [];
  const fields = paths.map(p => { const parts = p.split('.'), last = parts.pop(); return uiField(parts.reduce((o, k) => o[k], ui), last); });
  const box = h('details', { className: 'pb-group', open: !open.has('texts-closed') }, h('summary', {}, h('span', { textContent: 'Lehe tekstid' })), h('div', { className: 'pb-group-body' }, langBar(), fields));
  box.ontoggle = () => box.open ? open.delete('texts-closed') : open.add('texts-closed');
  $('page-texts').replaceChildren(...(fields.length ? [box] : []));
}
const LANGS = ['et', 'en', 'ru'];
let lang = 'et', open = new Set();
const h = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids.flat().filter(Boolean)); return n; };
const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
const isLoc = (v) => isObj(v) && Object.keys(v).length && Object.keys(v).every(k => LANGS.includes(k));

// the shape is merged from all entries, so every entry offers every field
function shapeOf(values) {
  const v = values.filter(x => x !== undefined && x !== null);
  const loc = v.find(isLoc);
  if (loc) return { type: 'loc', list: v.some(x => Array.isArray(x) || (isLoc(x) && Object.values(x).some(Array.isArray))) };
  if (v.some(Array.isArray)) {
    const all = v.flat(1);
    if (all.length && all.every(x => Array.isArray(x) && x.length === 2)) return { type: 'array', of: { type: 'pair', label: shapeOf(all.map(x => x[0])) } };
    return { type: 'array', of: shapeOf(all) };
  }
  if (v.some(isObj)) return { type: 'obj', keys: Object.fromEntries([...new Set(v.flatMap(Object.keys))].map(k => [k, shapeOf(v.map(x => x[k]))])) };
  return { type: typeof (v[0] ?? '') };
}
function blank(sh) {
  if (sh.type === 'loc') return { et: sh.list ? [] : '' };
  if (sh.type === 'array') return [];
  if (sh.type === 'pair') return [blank(sh.label), 0];
  if (sh.type === 'obj') return Object.fromEntries(Object.entries(sh.keys).map(([k, x]) => [k, k === 'date' ? new Date().toISOString().slice(0, 10) : blank(x)]));
  return sh.type === 'number' ? 0 : sh.type === 'boolean' ? false : '';
}
const wrap = (title, ...kids) => h('div', { className: 'pb-field' }, h('span', { className: 'pb-label', textContent: title }), ...kids);

function field(box, key, sh, title) {
  const value = box[key];
  const set = (v) => { box[key] = v; markDirty(); };
  if (sh.type === 'obj') {
    const obj = value || (box[key] = {});
    return h('div', {}, Object.entries(sh.keys).map(([k, x]) => field(obj, k, x, names[k] || k)));
  }
  if (sh.type === 'pair') return h('div', {}, field(value, 0, sh.label, 'Nimetus'), field(value, 1, { type: 'number' }, 'Punktid'));
  if (sh.type === 'array') return listOf(box, key, sh, title);
  if (['img', 'image', 'heroImg', 'aboutImg'].includes(key)) return imageInput(box, key, title);
  if (sh.type === 'loc') {
    const current = () => isLoc(box[key]) ? box[key][lang] : lang === 'et' ? box[key] : undefined;
    const text = (v) => Array.isArray(v) ? v.join('\n') : String(v ?? '').replace(/<span class="grad">(.*?)<\/span>/g, '[[$1]]');
    const markup = (v) => v.replace(/\[\[(.*?)\]\]/g, '<span class="grad">$1</span>');
    const et = isLoc(value) ? value.et : value;
    const control = h(sh.list || text(et).length > 60 ? 'textarea' : 'input', { value: text(current()), placeholder: lang === 'et' ? '' : text(et) });
    if (control.tagName === 'TEXTAREA') control.rows = 5;
    control.oninput = () => {
      const v = sh.list ? control.value.split('\n').map(x => x.trim()).filter(Boolean) : markup(control.value);
      const next = isLoc(box[key]) ? box[key] : { et: box[key] ?? (sh.list ? [] : '') };
      if (lang !== 'et' && !v.length) delete next[lang]; else next[lang] = v;
      set(next);
    };
    return wrap(sh.list ? title + ' (iga punkt eraldi real)' : title, control);
  }
  if (sh.type === 'boolean') { const c = h('input', { type: 'checkbox', checked: !!value }); c.onchange = () => set(c.checked); return wrap(title, c); }
  const control = h(String(value ?? '').length > 60 ? 'textarea' : 'input', { value: value ?? '' });
  if (control.tagName === 'INPUT') control.type = sh.type === 'number' ? 'number' : key === 'date' ? 'date' : 'text';
  control.oninput = () => set(sh.type === 'number' ? Number(control.value) : control.value);
  return wrap(title, control);
}
function imageInput(box, key, title) {
  const thumb = h('img', { className: 'pb-thumb', hidden: !box[key], src: box[key] ? src(box[key]) : '' });
  const url = h('input', { type: 'text', value: box[key] || '', placeholder: 'Failinimi kaustas img/' });
  url.oninput = () => { box[key] = url.value.trim(); thumb.hidden = !box[key]; thumb.src = src(box[key]); markDirty(); };
  const file = h('input', { type: 'file', accept: 'image/*', hidden: true });
  file.onchange = async () => { try { url.value = await saveImage(file.files[0]); url.oninput(); } catch (e) { alert(e.message); } };
  const pick = h('button', { type: 'button', className: 'btn ghost pb-upload', textContent: '⬆ Lae pilt üles', onclick: () => file.click() });
  return h('div', { className: 'pb-field pb-image' }, h('span', { className: 'pb-label', textContent: title }), thumb, h('div', { className: 'pb-image-row' }, url, pick), file);
}
function listOf(box, key, sh, title) {
  const list = Array.isArray(box[key]) ? box[key] : [];
  const images = key === 'imgs';
  const commit = () => { box[key] = list; markDirty(); renderForm(); };
  const btn = (text, onclick) => h('button', { type: 'button', className: 'pb-icon', textContent: text, onclick });
  const swap = (i, j) => { if (j < 0 || j >= list.length) return; [list[i], list[j]] = [list[j], list[i]]; commit(); };
  const rows = list.map((item, i) => h('div', { className: 'pb-list-item' },
    images ? imageInput(list, i, 'Pilt ' + (i + 1)) : field(list, i, sh.of, '#' + (i + 1)),
    h('div', {}, btn('↑', () => swap(i, i - 1)), btn('↓', () => swap(i, i + 1)), btn('✕', () => { if (confirm('Kustutan?')) { list.splice(i, 1); commit(); } }))));
  const id = tab + index + title;
  const group = h('details', { className: 'pb-group', open: open.has(id) }, h('summary', {}, h('span', { textContent: title }), h('b', { textContent: list.length })),
    h('div', { className: 'pb-group-body' }, rows, h('button', { type: 'button', className: 'btn ghost pb-add', textContent: '＋ Lisa', onclick: () => { list.push(blank(sh.of)); open.add(id); commit(); } })));
  group.ontoggle = () => group.open ? open.add(id) : open.delete(id);
  return group;
}
const shape = () => shapeOf(single() ? [data[tab]] : data[tab]);
function langBar() {
  return h('div', { className: 'pb-langbar' }, h('span', { className: 'pb-langlabel', textContent: 'Keel' }),
    LANGS.map(l => h('button', { type: 'button', className: 'pb-lang' + (l === lang ? ' on' : ''), textContent: l.toUpperCase(), onclick: () => { lang = l; renderForm(); } })),
    h('small', { textContent: lang === 'et' ? 'Tekstiväljad muutuvad valitud keele järgi.' : 'Tühjaks jäetud väli kasutab eestikeelset teksti.' }));
}

const $ = (id) => document.getElementById(id);
const src = (v) => /^(https?:|data:)/.test(v) ? v : '../img/' + v;
const titles = { home: 'Avaleht', general: 'Menüü ja üldine', news: 'Uudised', team: 'Tiim', competitions: 'Võistlused', awards: 'Auhinnad', shirts: 'Särgid', pages: 'Lehed / FLL', about: 'Meist', values: 'Väärtused', socials: 'Kontaktid' };
let data = window.LM, tab = 'news', index = -1, dir = null, dirty = false;
const studio = createStudio({ builderMount: $('page-builder'), previewMount: $('page-preview'),
  onChange: () => markDirty(), upload: (f) => saveImage(f), pageSlugs: () => data.pages.map(p => p.slug) });

function markDirty(on = true) { dirty = on; $('state').textContent = on ? '● Salvestamata muudatused' : 'Kõik salvestatud'; }
async function saveImage(file) {
  if (!dir) throw new Error('Vali enne veebilehe kaust.');
  const name = Date.now().toString(36) + '-' + file.name.toLowerCase().replace(/[^a-z0-9._-]+/g, '-');
  const img = await dir.getDirectoryHandle('img');
  const out = await (await img.getFileHandle(name, { create: true })).createWritable();
  await out.write(file); await out.close();
  return name;
}
const label = (r) => { if (typeof r === 'string') return r; if (r.et) return r.et; const v = r.navTitle || r.title || r.name || r.t || r.season || r.h || r.slug || r.y || 'Kirje'; return typeof v === 'object' ? v.et || v.en || 'Kirje' : String(v).replace(/<[^>]*>/g, ''); };
const single = () => !Array.isArray(data[tab]);
loadUi(window.LM_UI);

function renderForm() {
  renderTexts();
  document.querySelector('.content-grid').hidden = tab === 'general';
  const item = single() ? data[tab] : data[tab][index];
  $('record-form').hidden = item === undefined; $('empty-editor').hidden = item !== undefined;
  if (item === undefined) return;
  const isPage = tab === 'pages';
  $('generic-editor').hidden = isPage; $('pages-studio').hidden = !isPage;
  if (isPage) return studio.load(item, item.slug);
  const body = single() ? field(data, tab, shape(), titles[tab]) : field(data[tab], index, shape(), titles[tab]);
  $('visual-editor').replaceChildren(langBar(), body);
}
function renderList() {
  document.querySelector('.content-grid').classList.toggle('pages-mode', tab === 'pages');
  document.querySelectorAll('.tab').forEach(b => b.classList.toggle('active', b.dataset.collection === tab));
  $('collection-title').textContent = titles[tab];
  $('new-record').hidden = single();
  $('item-actions').hidden = single();
  $('record-list').replaceChildren(...(single() ? [] : data[tab]).map((r, i) => Object.assign(document.createElement('button'), {
    type: 'button', className: 'record-item' + (i === index ? ' selected' : ''), textContent: label(r),
    onclick: () => { index = i; renderList(); renderForm(); } })));
}
function move(step) {
  const list = data[tab], to = index + step;
  if (index < 0 || to < 0 || to >= list.length) return;
  [list[index], list[to]] = [list[to], list[index]]; index = to; markDirty(); renderList();
}

function output() {
  data.news.forEach((n, i) => { if (!n.slug) n.slug = 'uudis-' + Date.now().toString(36) + i; });
  const slugs = data.pages.map(p => p.slug);
  const bad = data.pages.find((p, i) => slugs.indexOf(p.slug) !== i || (!p.template && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.slug)) || ['tiim','uudised','voistlused','auhinnad','sargid','kontakt'].includes(p.slug));
  if (bad) throw new Error('Vigane või korduv URL-i tunnus: ' + bad.slug);
  return 'window.LM = ' + JSON.stringify(data, null, 2) + ';\n';
}
const parse = (text) => JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1));
async function write(folder, name, text) { const out = await (await folder.getFileHandle(name, { create: true })).createWritable(); await out.write(text); await out.close(); }

async function connect() {
  try {
    const picked = await window.showDirectoryPicker({ mode: 'readwrite' });
    const js = await picked.getDirectoryHandle('js');
    const loaded = parse(await (await (await js.getFileHandle('data.js')).getFile()).text());
    const texts = parse(await (await (await js.getFileHandle('i18n.js')).getFile()).text());
    if (dirty && !confirm('Salvestamata muudatused lähevad kaduma. Jätkan?')) return;
    dir = picked; data = loaded; loadUi(texts); snapshotTexts(); index = -1; markDirty(false); renderList(); renderForm();
    $('folder').textContent = 'Kaust: ' + dir.name;
  } catch (e) { if (e.name !== 'AbortError') alert('See pole LegoMind kaust (js/data.js puudub või on vigane). ' + e.message); }
}
async function save() {
  try {
    await autoTranslate();
    const text = output();
    const files = { 'data.js': text, 'i18n.js': uiText() };
    if (!dir) {
      alert('HTML-lehtede uuendamiseks vali enne veebilehe kaust.');
      for (const [name, body] of Object.entries(files)) h('a', { href: URL.createObjectURL(new Blob([body], { type: 'text/javascript' })), download: name }).click();
      markDirty(false); return alert('Aseta allalaaditud data.js ja i18n.js kausta js/ (asenda vanad).');
    }
    const js = await dir.getDirectoryHandle('js');
    for (const [name, body] of Object.entries(files)) {
      const previous = await (await (await js.getFileHandle(name)).getFile()).text();
      await write(js, name.replace('.js', '.backup.js'), previous);
      await write(js, name, body);
    }
    for (const [path, html] of Object.entries(buildSite(data, JSON.parse(uiText().slice(15, -2))))) {
      const [sub, name] = path.includes('/') ? path.split('/') : [null, path];
      await write(sub ? await dir.getDirectoryHandle(sub, { create: true }) : dir, name, html);
    }
    markDirty(false);
  } catch (e) { alert('Salvestamine ebaõnnestus: ' + e.message); }
}

document.querySelectorAll('.tab').forEach(b => b.onclick = () => { tab = b.dataset.collection; index = -1; renderList(); renderForm(); });
$('new-record').onclick = () => {
  const item = tab === 'pages' ? { slug: 'uus-leht', navTitle: { et: 'Uus leht' }, title: { et: 'Uus leht' }, cards: {}, sections: {} } : blank(shape());
  if (tab === 'pages') { let n = 1; while (data.pages.some(p => p.slug === item.slug)) item.slug = 'uus-leht-' + ++n; }
  data[tab].push(item); index = data[tab].length - 1; markDirty(); renderList(); renderForm();
};
$('up').onclick = () => move(-1); $('down').onclick = () => move(1);
$('delete-record').onclick = () => { if (index < 0 || !confirm('Kustutan selle kirje?')) return; data[tab].splice(index, 1); index = -1; markDirty(); renderList(); renderForm(); };
$('connect').onclick = connect; $('save').onclick = save;
if (!window.showDirectoryPicker) { $('connect').hidden = true; $('folder').textContent = 'See brauser ei saa faile otse salvestada. Kasuta Chrome’i või Edge’i (piltide lisamiseks vajalik).'; }
document.querySelectorAll('.studio-switch button').forEach(b => b.onclick = () => { document.querySelectorAll('.studio-switch button').forEach(x => x.classList.toggle('on', x === b)); $('pages-studio').classList.toggle('show-preview', b.dataset.pane === 'preview'); studio.relayout(); });
onbeforeunload = (e) => { if (dirty) e.preventDefault(); };
renderList(); renderForm();
