// Turns data + texts into static HTML pages. edit=true keeps click-to-edit markers.
window.buildSite = (data, ui, edit = false) => {
  const out = {}, strip = (s) => s.replace(/\u2063\d+\u2064/g, ''), ov = data.ov || {};
  for (const lang of ['et', 'en', 'ru']) {
    const refs = [];
    const tag = (box, k) => { refs.push([box, k]); return `\u2063${refs.length - 1}\u2064${box[k]}`; };
    const each = (box, k) => Array.isArray(box[k]) ? box[k].map((_, i) => tag(box[k], i)) : tag(box, k);
    const mark = (v, isUi) => {
      if (Array.isArray(v)) return v.map((x, i) => isUi && typeof x === 'string' ? tag(v, i) : mark(x, isUi));
      if (!v || typeof v !== 'object') return v;
      if ('et' in v) return { [lang]: each(v, lang in v ? lang : 'et') };
      return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, isUi && k !== 'locale' && typeof x === 'string' ? tag(v, k) : k === 'ov' ? x : mark(x, isUi)]));
    };
    const D = mark(data), UI = { [lang]: mark(ui[lang], true) };
    const { pages, L, U, I, R } = makePages(D, UI, lang);
    const main = { index: pages.home(), tiim: pages.tiim(), uudised: pages.uudised(), unearthed: pages.unearthed(), voistlused: pages.voistlused(), auhinnad: pages.auhinnad(), sargid: pages.sargid(), kontakt: pages.kontakt(), 'unearthed-kaevur-karl': pages.karl(), 'unearthed-tartu-turbo': pages.turbo(), 404: pages.notfound() };
    data.news.forEach(p => main['uudised-' + p.slug] = pages.post(p.slug));
    const custom = data.pages.filter(p => !p.template && !(p.slug.split('/')[0] in main));
    D.pages.filter(p => custom.some(c => c.slug === strip(p.slug))).forEach(p => main[p.slug] = pages.cmsPage(p));
    const root = (l) => '/' + (l === 'et' ? '' : l + '/');
    const file = (route) => route.replace(/^\/|\/$/g, '').replace(/\//g, '-').replace(/^index$/, '');
    for (const [name, html] of Object.entries(main)) {
      const doc = new DOMParser().parseFromString(LM_TEMPLATE, 'text/html'), q = (s) => doc.querySelector(s), all = (s) => doc.querySelectorAll(s);
      doc.documentElement.lang = lang;
      q('#app').innerHTML = html;
      all('.reveal').forEach(n => n.classList.remove('reveal'));
      all('[data-count]').forEach(n => n.textContent = n.dataset.count);
      all('[data-w]').forEach(n => n.style.width = n.dataset.w + '%');
      const nav = q('#navLinks');
      custom.forEach(p => { const a = doc.createElement('a'); a.href = R(p.slug); a.dataset.route = p.slug; a.textContent = L((D.pages.find(x => strip(x.slug) === p.slug) || {}).navTitle) || p.slug; nav.insertBefore(a, nav.querySelector('.lang-switch')); });
      all('#navLinks a[data-route]').forEach(a => { const r = a.dataset.route; if (r in U.nav) a.textContent = U.nav[r]; a.href = R(r); a.classList.toggle('active', r === (name === 'index' ? '' : name.split('-')[0])); });
      q('#footerTag').textContent = U.footer;
      q('.brand').href = R('');
      q('#footerSocials').innerHTML = [['youtube', 'YouTube'], ['instagram', 'Instagram'], ['tiktok', 'TikTok'], ['email', 'Email']].map(([k, n]) => `<a href="${k === 'email' ? 'mailto:' : ''}${data.socials[k]}" aria-label="${n}">${k === 'email' ? I.mail : I[k]}</a>`).join('');
      const copy = q('#copyEmail'); if (copy) { copy.dataset.mail = data.socials.email; copy.dataset.done = strip(U.contact.copied); }
      q('meta[name="description"]').content = strip(U.metaDesc);
      const h1 = q('#app h1'); if (name !== 'index' && h1) doc.title = strip(h1.textContent) + ' | LegoMind';
      // bind texts to their source
      const walk = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT), texts = [];
      while (walk.nextNode()) texts.push(walk.currentNode);
      texts.forEach(t => {
        const m = t.data.match(/\u2063(\d+)\u2064/), el = t.parentElement, raw = strip(t.data).trim();
        if (!raw || el.closest('script')) return;
        if (m) { if (edit) el.dataset.k = m[1]; }
        else { if (edit) el.dataset.o = raw; const n = ov.text?.[lang]?.[raw]; if (n !== undefined) t.data = n; }
      });
      // overrides: images, links, hidden / colour / size
      all('img[src]').forEach(i => { const o = i.getAttribute('src'); if (edit) i.dataset.src = o; if (ov.img?.[o]) i.setAttribute('src', ov.img[o]); });
      all('a[href]').forEach(a => { const o = strip(a.getAttribute('href')); if (edit) a.dataset.href = o; a.setAttribute('href', ov.href?.[o] || o); });
      const path = (n) => n === doc.body ? 'body' : `${path(n.parentElement)}>${n.tagName.toLowerCase()}:nth-child(${[...n.parentElement.children].indexOf(n) + 1})`;
      if (edit) all('body *').forEach(n => n.dataset.p = path(n));
      Object.entries(ov.style?.[name] || {}).map(([p, css]) => [q(p), css]).forEach(([n, css]) => n && (n.style.cssText += css));
      // links and asset paths
      const up = lang === 'et' ? '' : '../';
      all('a[href]').forEach(a => {
        const h = a.getAttribute('href');
        if (a.dataset.lang) a.setAttribute('href', root(a.dataset.lang) + file(name)), a.classList.toggle('on', a.dataset.lang === lang);
        else if (h.startsWith('#/')) a.setAttribute('href', root(lang) + file(h.slice(2).replace(/^(en|ru)(\/|$)/, '')));
      });
      if (name === '404') doc.head.insertAdjacentHTML('afterbegin', '<base href="/">');
      if (up) all('[src],link[href],[data-zoom]').forEach(n => ['src', 'href', 'data-zoom'].forEach(k => { const v = n.getAttribute(k); if (v && /^(img|css|js)\//.test(v)) n.setAttribute(k, up + v); }));
      const s = '<!DOCTYPE html>\n' + doc.documentElement.outerHTML;
      out[(up ? lang + '/' : '') + name + '.html'] = edit ? { html: strip(s), refs } : strip(s);
    }
  }
  return out;
};
