// Click any element on any page to edit it. Uses the same data, save button and image upload.
(() => {
  const box = h('div', { hidden: true, style: 'position:fixed;inset:76px 0 0;z-index:20;display:grid;grid-template-columns:1fr 320px;background:#070b13' });
  const pick = h('select'), frame = h('iframe', { style: 'width:100%;height:100%;border:0' }), panel = h('div', { style: 'padding:16px;overflow:auto' });
  box.append(frame, h('div', { style: 'overflow:auto;padding:12px' }, pick, panel)); document.body.append(box);
  let refs, texts = () => JSON.parse(uiText().slice(15, -2)), live;
  function show() {
    live = texts(); const site = buildSite(data, live, true);
    const cur = pick.value || 'index.html';
    pick.replaceChildren(...Object.keys(site).map(k => h('option', { value: k, textContent: k })));
    pick.value = site[cur] ? cur : 'index.html';
    refs = site[pick.value].refs;
    const base = new URL('../' + (pick.value.includes('/') ? pick.value : ''), location.href).href;
    frame.srcdoc = site[pick.value].html.replace('<head>', `<head><base href="${base}">`).replace(/<script[^>]*site\.js"><\/script>/, '');
  }
  frame.onload = () => frame.contentDocument?.addEventListener('click', (e) => { e.preventDefault(); edit(e.target.closest('[data-p]')); }, true);
  const commit = () => { markDirty(); show(); };
  const input = (title, value, fn) => { const c = h('textarea', { value, rows: 3 }); c.onchange = () => { fn(c.value); commit(); }; return wrap(title, c); };
  const set = (group, key, val) => { const o = (data.ov ||= {}); (o[group] ||= {})[key] = val; if (!val) delete o[group][key]; };
  function edit(el) {
    if (!el) return;
    const lang = pick.value.startsWith('en/') ? 'en' : pick.value.startsWith('ru/') ? 'ru' : 'et', page = pick.value.split('/').pop().slice(0, -5);
    const items = [h('h4', { textContent: '<' + el.tagName.toLowerCase() + '>' })];
    const t = el.closest('[data-k]');
    if (t) {
      const [o, k] = refs[t.dataset.k];
      // UI texts live in a copy: write them back into the editor's ui tree
      const find = (n, l, path) => n === o ? path : n && typeof n === 'object' ? Object.entries(n).reduce((r, [key, v]) => r || find(v, l, [...path, key]), null) : null;
      const uiPath = find(live[lang], lang, []);
      items.push(input('Tekst', o[k], (v) => {
        if (!uiPath) { o[k] = v; return; }
        o[k] = v; loadUi(live);
      }));
      // translation missing: create it instead of overwriting Estonian
      if (!uiPath && k === 'et' && lang !== 'et') items.at(-1).querySelector('textarea').onchange = (ev) => { o[lang] = ev.target.value; commit(); };
    } else if (el.dataset.o) items.push(input('Tekst', data.ov?.text?.[lang]?.[el.dataset.o] ?? el.dataset.o, (v) => { const o = (data.ov ||= {}); ((o.text ||= {})[lang] ||= {})[el.dataset.o] = v; }));
    const img = el.dataset.src ? el : el.querySelector(':scope > img');
    if (img) {
      const file = h('input', { type: 'file', accept: 'image/*' });
      file.onchange = async () => { try { set('img', img.dataset.src, 'img/' + await saveImage(file.files[0])); commit(); } catch (err) { alert(err.message); } };
      items.push(wrap('Uus pilt', file));
    }
    const a = el.closest('a[data-href]');
    if (a) items.push(input('Link', data.ov?.href?.[a.dataset.href] || a.dataset.href, (v) => set('href', a.dataset.href, v)));
    items.push(input('Stiil (CSS), nt color:#fc0; font-size:2rem; display:none', data.ov?.style?.[page]?.[el.dataset.p] || '', (v) => { const o = (data.ov ||= {}); ((o.style ||= {})[page] ||= {})[el.dataset.p] = v ? v.replace(/;?$/, ';') : ''; }));
    if (el.parentElement.dataset.p) items.push(h('button', { type: 'button', className: 'btn ghost', textContent: '↑ Vali ümbritsev element', onclick: () => edit(el.parentElement) }));
    panel.replaceChildren(...items);
  }
  pick.onchange = () => { panel.replaceChildren(); show(); };
  $('visual').onclick = () => { box.hidden = !box.hidden; box.style.display = box.hidden ? 'none' : 'grid'; if (!box.hidden) show(); else renderForm(); };
  box.style.display = 'none';
})();
