window.createStudio = (() => {
// Visual page builder + live device preview for the "pages" collection.
// The builder edits the same JSON the public site already renders (cards + sections),
// and the preview loads the real site in an iframe and streams the unsaved draft into it.

const LANGS = ['et', 'en', 'ru'];
const LANG_NAMES = { et: 'Eesti', en: 'English', ru: 'Русский' };
const RESERVED_SLUGS = ['tiim', 'uudised', 'voistlused', 'auhinnad', 'sargid', 'kontakt', ''];
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ROUTE_HINTS = ['unearthed', 'unearthed/kaevur-karl', 'unearthed/tartu-turbo', 'tiim', 'uudised', 'voistlused', 'auhinnad', 'sargid', 'kontakt'];
const DEVICES = {
  mobile: { label: 'Mobiil', w: 390, h: 844, bezel: 11, radius: 46 },
  tablet: { label: 'Tahvel', w: 768, h: 1024, bezel: 12, radius: 28 },
  desktop: { label: 'Arvuti', w: 1280, h: 800, bezel: 6, radius: 12 }
};
const ORIGIN = location.protocol === 'file:' ? '*' : location.origin;

/* ---------- tiny DOM helper ---------- */
function el(tag, attrs = {}, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === null || v === undefined || v === false) continue;
    if (k === 'class') n.className = v;
    else if (k === 'text') n.textContent = v;
    else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
    else if (['value', 'hidden', 'checked', 'disabled', 'open'].includes(k)) n[k] = v;
    else n.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat(Infinity)) if (kid !== null && kid !== undefined && kid !== false) n.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
  return n;
}
const imgSrc = (v) => (/^(https?:|data:|\/)/i.test(v) ? v : `../img/${v}`);
const stripMarkup = (s) => String(s || '').replace(/<[^>]*>/g, '').replace(/\[\[|\]\]/g, '');
// Friendly colour markers: [[text]] <-> <span class="grad">text</span>
const toDisplay = (s) => String(s || '').replace(/<span class="grad">/g, '[[').replace(/<\/span>/g, ']]');
const fromDisplay = (s) => String(s || '').replace(/\[\[/g, '<span class="grad">').replace(/\]\]/g, '</span>');

/* ---------- live preview (iframe of the real site) ---------- */
function createPreview(mount) {
  let device = 'mobile', ready = false, latest = null, timer = 0, menuOpen = false, started = false;
  const frame = el('iframe', { title: 'Lehe eelvaade' });
  const screen = el('div', { class: 'pv-screen' }, frame);
  const deviceEl = el('div', { class: 'pv-device' }, el('i', { class: 'pv-notch' }), screen);
  const scaler = el('div', { class: 'pv-scaler' }, deviceEl);
  const stage = el('div', { class: 'pv-stage' }, scaler);
  const sizeLabel = el('span', { class: 'pv-size' });
  const menuBtn = el('button', { type: 'button', class: 'pv-btn pv-menu', text: '☰ Menüü', 'aria-pressed': 'false', onclick: () => { menuOpen = !menuOpen; syncMenuBtn(); post({ type: 'lm-preview-menu', open: menuOpen }); } });
  const devBtns = Object.entries(DEVICES).map(([key, d]) => el('button', { type: 'button', class: 'pv-btn' + (key === device ? ' on' : ''), 'data-dev': key, text: d.label, onclick: () => { device = key; devBtns.forEach(b => b.classList.toggle('on', b.dataset.dev === key)); layout(); } }));
  mount.replaceChildren(
    el('div', { class: 'pv-bar' }, el('div', { class: 'pv-seg' }, devBtns), sizeLabel),
    stage,
    el('p', { class: 'pv-note', text: 'Eelvaade näitab salvestamata mustandit päris veebilehe koodiga. Mobiilivaates saab kontrollida ka menüüd.' })
  );

  function syncMenuBtn() { menuBtn.classList.toggle('on', menuOpen); menuBtn.setAttribute('aria-pressed', String(menuOpen)); }
  function post(msg) { if (ready && frame.contentWindow) frame.contentWindow.postMessage(msg, ORIGIN); }
  function flush() { if (!latest) return; post({ type: 'lm-preview', ...latest }); if (menuOpen) post({ type: 'lm-preview-menu', open: true }); }
  function layout() {
    const d = DEVICES[device], avail = stage.clientWidth;
    if (!avail) return;
    const totalW = d.w + d.bezel * 2, totalH = d.h + d.bezel * 2;
    const maxH = Math.max(380, innerHeight - 190);
    const s = Math.min(1, (avail - 4) / totalW, maxH / totalH);
    scaler.style.width = Math.round(totalW * s) + 'px';
    scaler.style.height = Math.round(totalH * s) + 'px';
    deviceEl.style.cssText = `width:${d.w}px;height:${d.h}px;border-width:${d.bezel}px;border-radius:${d.radius}px;transform:scale(${s})`;
    deviceEl.dataset.device = device;
    screen.style.borderRadius = Math.max(4, d.radius - d.bezel) + 'px';
    sizeLabel.textContent = `${d.w}×${d.h} · ${Math.round(s * 100)}%`;
  }
  addEventListener('message', (e) => {
    if (e.source !== frame.contentWindow || (ORIGIN !== '*' && e.origin !== ORIGIN)) return;
    if (e.data && e.data.type === 'lm-preview-ready') { ready = true; flush(); }
  });
  if (window.ResizeObserver) new ResizeObserver(layout).observe(stage);
  addEventListener('resize', layout);

  return {
    update({ page, originalSlug, lang }) {
      clearTimeout(timer);
      timer = setTimeout(() => {
        const draft = { ...data, pages: [...data.pages.filter(p => p.slug !== originalSlug && p.slug !== page.slug), page] };
        const site = buildSite(draft, JSON.parse(uiText().slice(15, -2)));
        const path = (lang === 'et' ? '' : lang + '/') + page.slug.replace(/\//g, '-') + '.html';
        const base = new URL('../' + (lang === 'et' ? '' : lang + '/'), location.href).href;
        if (site[path]) frame.srcdoc = site[path].replace('<head>', `<head><base href="${base}">`);
      }, 250);
      layout();
    },
    layout
  };
}

/* ---------- builder ---------- */
function createStudio({ builderMount, previewMount, onChange, upload, pageSlugs }) {
  const preview = createPreview(previewMount);
  let data = null, lang = 'et', originalSlug = '';
  const openKeys = new Set(['settings', 'head', 'cards', 'sections']);

  /* localized value helpers (value is {et,en,ru}; legacy plain strings are treated as Estonian) */
  const isLoc = (v) => v && typeof v === 'object' && !Array.isArray(v);
  function getText(obj, key) { const v = obj[key]; if (typeof v === 'string') return lang === 'et' ? v : ''; return isLoc(v) && typeof v[lang] === 'string' ? v[lang] : ''; }
  function etText(obj, key) { const v = obj[key]; if (typeof v === 'string') return v; return isLoc(v) && typeof v.et === 'string' ? v.et : ''; }
  function setText(obj, key, val) {
    let v = obj[key];
    if (typeof v === 'string') v = { et: v }; else if (!isLoc(v)) v = {};
    if (val === '' && lang !== 'et') delete v[lang]; else v[lang] = val; // empty translation falls back to Estonian
    obj[key] = v;
  }
  function getList(obj, key) {
    const v = obj[key];
    if (Array.isArray(v)) return lang === 'et' ? v : [];
    if (typeof v === 'string') return lang === 'et' ? [v] : [];
    if (isLoc(v)) return Array.isArray(v[lang]) ? v[lang] : (typeof v[lang] === 'string' ? [v[lang]] : []);
    return [];
  }
  function etList(obj, key) { const save = lang; lang = 'et'; const r = getList(obj, key); lang = save; return r; }
  function setList(obj, key, arr) {
    let v = obj[key];
    if (Array.isArray(v)) v = { et: v }; else if (typeof v === 'string') v = { et: [v] }; else if (!isLoc(v)) v = {};
    if (!arr.length && lang !== 'et') delete v[lang]; else v[lang] = arr;
    obj[key] = v;
  }

  function changed() { onChange(data); pushPreview(); }
  function pushPreview() {
    const page = JSON.parse(JSON.stringify(data));
    const slug = String(page.slug || '');
    if (!page.template && (!SLUG_RE.test(slug) || RESERVED_SLUGS.includes(slug))) page.slug = 'draft-preview';
    preview.update({ page, originalSlug, lang });
  }

  /* ----- field builders ----- */
  const field = (label, control, hint) => el('label', { class: 'pb-field' }, el('span', { class: 'pb-label', text: label }), control, hint ? el('small', { class: 'pb-hint', text: hint }) : null);

  function textField(obj, key, label, { multiline = false, rows = 3, hint, onInput, colour = false } = {}) {
    const control = el(multiline ? 'textarea' : 'input', multiline ? { rows } : { type: 'text' });
    const get = () => colour ? toDisplay(getText(obj, key)) : getText(obj, key);
    control.value = get();
    if (lang !== 'et') control.placeholder = (colour ? toDisplay(etText(obj, key)) : etText(obj, key)) || '';
    control.addEventListener('input', () => { setText(obj, key, colour ? fromDisplay(control.value) : control.value); onInput && onInput(); changed(); });
    const wrapped = field(label, control, hint);
    if (colour) {
      wrapped.append(el('button', {
        type: 'button', class: 'pb-mini', text: '✦ Värvi valitud tekst', onclick: (e) => {
          e.preventDefault();
          const a = control.selectionStart, b = control.selectionEnd;
          if (a === b) { alert('Vali esmalt tekst, mida soovid värvida.'); return; }
          control.value = control.value.slice(0, a) + '[[' + control.value.slice(a, b) + ']]' + control.value.slice(b);
          control.dispatchEvent(new Event('input'));
        }
      }));
    }
    return wrapped;
  }

  function listField(obj, key, label, { rows = 5, hint, placeholder } = {}) {
    const control = el('textarea', { rows });
    control.value = getList(obj, key).join('\n');
    control.placeholder = lang !== 'et' ? etList(obj, key).join('\n') : (placeholder || '');
    control.addEventListener('input', () => { setList(obj, key, control.value.split('\n').map(s => s.trim()).filter(Boolean)); changed(); });
    return field(label, control, hint);
  }

  function plainField(obj, key, label, { hint, list, onInput, placeholder } = {}) {
    const control = el('input', { type: 'text', value: obj[key] || '', placeholder: placeholder || '' });
    if (list) control.setAttribute('list', list);
    control.addEventListener('input', () => { obj[key] = control.value.trim(); onInput && onInput(control); changed(); });
    return field(label, control, hint);
  }

  function imageField(obj, key, label) {
    const thumb = el('img', { class: 'pb-thumb', alt: '' });
    const url = el('input', { type: 'text', placeholder: 'Pildi URL või failinimi (nt 64d0afa2.png)', value: obj[key] || '' });
    const status = el('small', { class: 'pb-hint' });
    const file = el('input', { type: 'file', accept: 'image/png,image/jpeg,image/webp,image/gif', hidden: true });
    const clear = el('button', { type: 'button', class: 'pb-mini', text: 'Eemalda pilt', onclick: () => { obj[key] = ''; url.value = ''; refresh(); changed(); } });
    const pick = el('button', { type: 'button', class: 'btn ghost pb-upload', text: '⬆ Lae pilt üles', onclick: () => file.click() });
    function refresh() { const v = obj[key] || ''; thumb.hidden = !v; if (v) thumb.src = imgSrc(v); clear.hidden = !v; }
    url.addEventListener('input', () => { obj[key] = url.value.trim(); refresh(); changed(); });
    file.addEventListener('change', async () => {
      const f = file.files && file.files[0]; if (!f) return;
      status.textContent = 'Laen pilti üles…';
      try { obj[key] = await upload(f); url.value = obj[key]; status.textContent = 'Pilt lisatud. Ära unusta salvestada.'; refresh(); changed(); }
      catch (err) { status.textContent = 'Üleslaadimine ebaõnnestus: ' + err.message; }
      file.value = '';
    });
    refresh();
    return el('div', { class: 'pb-field pb-image' }, el('span', { class: 'pb-label', text: label }), thumb, el('div', { class: 'pb-image-row' }, url, pick), clear, file, status);
  }

  /* ----- structure helpers ----- */
  function ensureMap(prop, prefix) {
    let obj = data[prop];
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) obj = Array.isArray(obj) ? Object.fromEntries(obj.map((v, i) => [prefix + (i + 1), v])) : {};
    // integer-like keys would be re-sorted by JS; rename them so manual ordering sticks
    if (Object.keys(obj).some(k => /^\d+$/.test(k))) obj = Object.fromEntries(Object.entries(obj).map(([k, v]) => [/^\d+$/.test(k) ? prefix + k : k, v]));
    data[prop] = obj; return obj;
  }
  const nextKey = (obj, prefix) => { let n = Object.keys(obj).length + 1; while (obj[prefix + n]) n++; return prefix + n; };
  function rebuild(prop, entries) { data[prop] = Object.fromEntries(entries); }
  const refresh = () => { render(); changed(); };

  function group(key, title, count, ...children) {
    const d = el('details', { class: 'pb-group', open: openKeys.has(key) },
      el('summary', {}, el('span', { text: title }), count === null ? null : el('b', { text: String(count) })),
      el('div', { class: 'pb-group-body' }, children));
    d.addEventListener('toggle', () => { d.open ? openKeys.add(key) : openKeys.delete(key); });
    return d;
  }

  function block({ prop, prefix, key, index, total, summaryText, thumbOf, body }) {
    const openKey = `${prop}:${key}`;
    const titleEl = el('span', { class: 'pb-block-title', text: summaryText() });
    const thumb = el('img', { class: 'pb-block-thumb', alt: '' });
    const setThumb = () => { const v = thumbOf && thumbOf(); thumb.hidden = !v; if (v) thumb.src = imgSrc(v); };
    setThumb();
    const act = (label, title, fn, disabled) => el('button', { type: 'button', class: 'pb-icon', text: label, title, 'aria-label': title, disabled, onclick: (e) => { e.preventDefault(); e.stopPropagation(); fn(); } });
    const move = (to) => { const entries = Object.entries(data[prop]); const [it] = entries.splice(index, 1); entries.splice(to, 0, it); rebuild(prop, entries); openKeys.add(openKey); refresh(); };
    const dup = () => {
      const entries = Object.entries(data[prop]); const nk = nextKey(data[prop], prefix);
      entries.splice(index + 1, 0, [nk, JSON.parse(JSON.stringify(data[prop][key]))]); rebuild(prop, entries); openKeys.add(`${prop}:${nk}`); refresh();
    };
    const del = () => { if (!confirm('Kas kustutada see plokk?')) return; const entries = Object.entries(data[prop]).filter(([k]) => k !== key); rebuild(prop, entries); openKeys.delete(openKey); refresh(); };
    const d = el('details', { class: 'pb-block', open: openKeys.has(openKey) },
      el('summary', {}, thumb, titleEl, el('span', { class: 'pb-actions' },
        act('↑', 'Liiguta üles', () => move(index - 1), index === 0), act('↓', 'Liiguta alla', () => move(index + 1), index === total - 1),
        act('⧉', 'Tee koopia', dup), act('✕', 'Kustuta', del))),
      el('div', { class: 'pb-block-body' }, body(() => { titleEl.textContent = summaryText(); setThumb(); })));
    d.addEventListener('toggle', () => { d.open ? openKeys.add(openKey) : openKeys.delete(openKey); });
    return d;
  }

  const cardBlank = () => ({ title: { et: 'Uus kaart' }, tag: { et: '' }, description: { et: 'Lühike kirjeldus.' }, cta: { et: 'Loe edasi' }, image: '', href: '' });
  const sectionBlank = () => ({ heading: { et: 'Uus alapealkiri' }, text: { et: ['Kirjuta siia tekst.'] }, image: '', bullets: { et: [] } });

  function langBar() {
    return el('div', { class: 'pb-langbar', role: 'group', 'aria-label': 'Redigeeritav keel' },
      el('span', { class: 'pb-langlabel', text: 'Keel' }),
      LANGS.map(l => el('button', { type: 'button', class: 'pb-lang' + (l === lang ? ' on' : ''), title: LANG_NAMES[l], text: l.toUpperCase(), onclick: () => { lang = l; render(); pushPreview(); } })),
      el('small', { text: lang === 'et' ? 'Tekstiväljad muutuvad valitud keele järgi.' : 'Tühjaks jäetud väli kasutab eestikeelset teksti.' }));
  }

  /* ----- editor for the fixed-layout Kaevur-Karl / Tartu Turbo subpages ----- */
  function renderSubpage() {
    const text = (obj, key, label, o) => textField(obj, key, label, o);
    const area = (obj, key, label) => textField(obj, key, label, { multiline: true, rows: 4 });
    const items = (prop, prefix, title, blank, nameKey, body) => {
      const map = ensureMap(prop, prefix), entries = Object.entries(map);
      return group(prop, title, entries.length,
        entries.map(([key, item], index) => block({
          prop, prefix, key, index, total: entries.length,
          summaryText: () => getText(item, nameKey) || etText(item, nameKey) || title,
          body: (upd) => body(item, upd)
        })),
        el('button', { type: 'button', class: 'btn ghost pb-add', text: '＋ Lisa', onclick: () => { const k = nextKey(map, prefix); map[k] = blank(); openKeys.add(`${prop}:${k}`); openKeys.add(prop); refresh(); } }));
    };
    const head = group('head', 'Lehe päis', null,
      text(data, 'eyebrow', 'Ülarida'), text(data, 'title', 'Pealkiri', { colour: true, hint: 'Värviline osa: [[tekst]].' }),
      area(data, 'lead', 'Sissejuhatus'), imageField(data, 'image', 'Pilt'), text(data, 'alt', 'Pildi kirjeldus'));
    const heading = (p) => [text(data, p + 'Eyebrow', 'Ülarida'), text(data, p + 'Title', 'Alapealkiri')];
    const parts = data.template === 'karl' ? [
      group('problem', 'Probleem', null, heading('problem'), listField(data, 'problems', 'Probleemid', { hint: 'Iga rida on eraldi punkt.' })),
      group('solution', 'Lahendus', null, heading('solution'), listField(data, 'solution', 'Sammud', { hint: 'Iga rida on eraldi samm.' })),
      group('experts', 'Ekspertide päis', null, heading('experts')),
      items('quotes', 'quote', 'Tsitaadid', () => ({ q: { et: 'Tsitaat' }, a: { et: 'Nimi' }, r: { et: 'Amet' } }), 'a',
        (item, upd) => [area(item, 'q', 'Tsitaat'), text(item, 'a', 'Nimi', { onInput: upd }), text(item, 'r', 'Amet')])
    ] : [
      group('build', 'Ehitus', null, heading('build'), area(data, 'build', 'Tekst')),
      items('specs', 'spec', 'Näitajad', () => ({ value: { et: '1' }, label: { et: 'NÄITAJA' } }), 'label',
        (item, upd) => [text(item, 'value', 'Väärtus'), text(item, 'label', 'Selgitus', { onInput: upd })]),
      group('program', 'Programm', null, heading('program'), area(data, 'program', 'Tekst')),
      group('total', 'Punktid kokku', null, text(data, 'runsTitle', 'Tabeli pealkiri'), plainField(data, 'total', 'Kogusumma')),
      items('runs', 'run', 'Väljasõidud', () => ({ label: { et: 'Väljasõit' }, points: 0 }), 'label',
        (item, upd) => [text(item, 'label', 'Nimetus', { onInput: upd }), plainField(item, 'points', 'Punktid')])
    ];
    builderMount.replaceChildren(langBar(), el('p', { class: 'pb-explain', text: `Aadress: …/#/${data.slug}` }), head, ...parts);
  }

  /* ----- main render ----- */
  function render() {
    if (!data) return;
    if (data.template === 'karl' || data.template === 'turbo') return renderSubpage();
    const cards = ensureMap('cards', 'card'), sections = ensureMap('sections', 'section');
    const slugList = el('datalist', { id: 'pb-routes' }, [...new Set([...ROUTE_HINTS, ...pageSlugs()])].map(v => el('option', { value: v })));

    const slugHint = () => `Aadress: …/#/${data.slug || '…'}`;
    const slugField = plainField(data, 'slug', 'URL-i tunnus', {
      hint: slugHint(), placeholder: 'nt meie-projekt',
      onInput: (c) => {
        const bad = c.value && (!SLUG_RE.test(c.value) || RESERVED_SLUGS.includes(c.value));
        c.classList.toggle('invalid', !!bad);
        const h = c.closest('.pb-field').querySelector('.pb-hint');
        h.textContent = bad ? 'Ainult väiketähed, numbrid ja sidekriipsud; ei tohi kattuda põhimenüüga.' : slugHint();
      }
    });

    const settings = group('settings', 'Lehe seaded', null,
      textField(data, 'navTitle', 'Menüü nimi'), slugField, imageField(data, 'image', 'Lehe pealkirjapilt (valikuline)'));
    const head = group('head', 'Lehe päis', null,
      textField(data, 'eyebrow', 'Ülarida (väike tekst pealkirja kohal)'),
      textField(data, 'title', 'Pealkiri', { multiline: true, rows: 2, colour: true, hint: 'Värviline osa: kirjuta tekst topelt-nurksulgudesse, nt [[värviline]].' }),
      textField(data, 'lead', 'Sissejuhatus', { multiline: true, rows: 3 }));

    const cardEntries = Object.entries(cards);
    const cardsGroup = group('cards', 'Kaardid', cardEntries.length,
      el('p', { class: 'pb-explain', text: 'Suured pildiga lingikaardid lehe päise all (nt Kaevur-Karl ja Tartu Turbo).' }),
      cardEntries.map(([key, card], index) => block({
        prop: 'cards', prefix: 'card', key, index, total: cardEntries.length,
        summaryText: () => stripMarkup(getText(card, 'title') || etText(card, 'title')) || 'Nimetu kaart', thumbOf: () => card.image,
        body: (upd) => [
          textField(card, 'title', 'Pealkiri', { onInput: upd }), textField(card, 'tag', 'Silt (väike tekst kaardil)'),
          textField(card, 'description', 'Kirjeldus', { multiline: true, rows: 3 }), textField(card, 'cta', 'Nupu tekst'),
          plainField(card, 'href', 'Lingi sihtkoht', { list: 'pb-routes', placeholder: 'nt unearthed/kaevur-karl', hint: 'Sisemine leht ilma #/ märgita. Vali soovitustest või kirjuta ise.' }),
          imageField(card, 'image', 'Kaardi pilt')
        ]
      })),
      el('button', { type: 'button', class: 'btn ghost pb-add', text: '＋ Lisa kaart', onclick: () => { const k = nextKey(cards, 'card'); cards[k] = cardBlank(); openKeys.add('cards:' + k); openKeys.add('cards'); refresh(); } }));

    const secEntries = Object.entries(sections);
    const sectionsGroup = group('sections', 'Sisusektsioonid', secEntries.length,
      el('p', { class: 'pb-explain', text: 'Alapealkirjaga tekstiplokid kaartide all. Igal sektsioonil võib olla pilt, tekst ja punktid.' }),
      secEntries.map(([key, sec], index) => block({
        prop: 'sections', prefix: 'section', key, index, total: secEntries.length,
        summaryText: () => stripMarkup(getText(sec, 'heading') || etText(sec, 'heading')) || 'Nimetu sektsioon', thumbOf: () => sec.image,
        body: (upd) => [
          textField(sec, 'heading', 'Alapealkiri', { onInput: upd }), textField(sec, 'eyebrow', 'Ülarida (valikuline)'),
          imageField(sec, 'image', 'Pilt'),
          listField(sec, 'text', 'Tekst', { rows: 6, hint: 'Iga rida on eraldi lõik.' }),
          listField(sec, 'bullets', 'Punktid (valikuline)', { rows: 4, hint: 'Iga rida on eraldi täpp.' })
        ]
      })),
      el('button', { type: 'button', class: 'btn ghost pb-add', text: '＋ Lisa sektsioon', onclick: () => { const k = nextKey(sections, 'section'); sections[k] = sectionBlank(); openKeys.add('sections:' + k); openKeys.add('sections'); refresh(); } }));

    builderMount.replaceChildren(langBar(), settings, head, cardsGroup, sectionsGroup, slugList);
  }

  return {
    // Load a record into the builder (data is edited in place).
    load(pageData, savedSlug) {
      data = pageData; originalSlug = savedSlug || '';
      render(); pushPreview();
    },
    relayout() { preview.layout(); }
  };
}

return createStudio;
})();
