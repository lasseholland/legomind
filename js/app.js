(() => {
  const D = window.LM;
  const app = document.getElementById('app');
  const IMG = (f) => (typeof f === 'string' && /^https?:\/\//i.test(f)) ? f : `img/${f}`;

  /* ---------- icons ---------- */
  const I = {
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>',
    ext: '<svg class="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M8 7h9v9"/></svg>',
    youtube: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8ZM9.7 15.1V8.9l5.8 3.1-5.8 3.1Z"/></svg>',
    instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>',
    tiktok: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16.6 2h-3.3v13.4a2.9 2.9 0 1 1-2.9-2.9c.3 0 .6 0 .9.1V9.2a6.3 6.3 0 1 0 5.3 6.2V8.6a7.7 7.7 0 0 0 4.4 1.4V6.7a4.4 4.4 0 0 1-4.4-4.4Z"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
    copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>',
    v: [
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.1V17h6v-.2c0-.8.4-1.6 1-2.1A7 7 0 0 0 12 2Z"/></svg>',
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17 9 11l4 4 8-8M14 7h7v7"/></svg>',
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M21.5 20a6.5 6.5 0 0 0-4-6"/></svg>',
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="5" cy="12" r="2.5"/><circle cx="19" cy="5" r="2.5"/><circle cx="19" cy="19" r="2.5"/><path d="m7.2 10.8 9.6-4.6M7.2 13.2l9.6 4.6"/></svg>'
    ]
  };

  /* ---------- i18n ---------- */
  const LANGS = ['et', 'en', 'ru'];
  let lang = 'et';
  let U = window.LM_UI.et;
  const L = (v) => (v && typeof v === 'object' && !Array.isArray(v)) ? (v[lang] ?? v.et) : v;
  const P = () => (lang === 'et' ? '#/' : `#/${lang}/`);           // route prefix
  const R = (path) => P() + (path || '');                          // build route href
  const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const fmtDate = (iso) => new Intl.DateTimeFormat(U.locale, { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(iso + 'T12:00:00'));
  const pad = (n) => String(n).padStart(2, '0');
  const isCut = (f) => f.endsWith('.png');

  const head = (eyebrow, title, lead) => `
    <header class="page-head reveal">
      <span class="eyebrow">${eyebrow}</span>
      <h1>${title}</h1>
      ${lead ? `<p>${lead}</p>` : ''}
    </header>`;

  const scoreBlock = (title, rows, total) => {
    const max = Math.max(...rows.map(r => r[1]));
    return `<div class="card scores hud reveal">
      <h4>${title}</h4>
      ${rows.map(([l, v]) => `<div class="bar-row ${v === max ? 'max' : ''}"><span class="lbl">${L(l)}</span><span class="bar"><i data-w="${(v / max) * 100}"></i></span><span class="val">${v}p</span></div>`).join('')}
      ${total ? `<div class="total"><span class="mono">${U.turbo.total}</span><b data-count="${total}">0</b></div>` : ''}
    </div>`;
  };

  const postCard = (p, featured) => `
    <a href="${R('uudised/' + p.slug)}" class="card hover post ${featured ? 'featured hud' : ''} reveal">
      <div class="post-img"><img src="${IMG(p.img)}" alt="${esc(L(p.title))}" loading="lazy"></div>
      <div class="post-body">
        <span class="mono">${fmtDate(p.date)}</span>
        <h3>${L(p.title)}</h3>
        <p>${L(p.body)[0]}</p>
        <span class="link-arrow">${U.readMore} ${I.arrow}</span>
      </div>
    </a>`;

  // CMS record if published, otherwise the built-in default
  const subpage = (slug) => (D.pages || []).find(p => p && p.slug === slug) || {};

  /* ---------- pages ---------- */
  const pages = {
    home() {
      return `
      <section class="hero">
        <div class="wrap hero-grid">
          <div>
            <span class="status reveal"><span class="dot"></span><span class="mono">${U.hero.badge}</span></span>
            <h1 class="reveal">Lego<span class="accent">Mind</span></h1>
            <p class="hero-lead reveal">${U.hero.lead}</p>
            <div class="hero-actions reveal">
              <a href="#about" class="btn btn-primary" data-scroll>${U.hero.cta} ${I.arrow}</a>
              <a href="${R('tiim')}" class="btn btn-ghost">${U.hero.cta2}</a>
            </div>
          </div>
          <div class="hero-visual reveal">
            <div class="hero-frame">
              <div class="scanline"></div>
              <img src="${IMG(D.home.heroImg)}" alt="${U.hero.imgAlt}">
              <div class="hero-tag">
                <span class="mono">${U.hero.season}</span>
                <span class="mono">${U.hero.tag2}</span>
              </div>
            </div>
            <div class="hero-orbit"><img src="${IMG('347280c7.png')}" alt="LegoMind logo"></div>
          </div>
        </div>
      </section>

      <section class="wrap">
        <div class="stats reveal">
          <div class="stat"><div class="stat-num" data-count="${D.home.seasons}">0</div><span class="mono">${U.stats[0]}</span></div>
          <div class="stat"><div class="stat-num"><span data-count="${D.home.members}">0</span><sup>+1</sup></div><span class="mono">${U.stats[1]}</span></div>
          <div class="stat"><div class="stat-num" data-count="${D.awards.length}">0</div><span class="mono">${U.stats[2]}</span></div>
          <div class="stat"><div class="stat-num" data-count="2020">0</div><span class="mono">${U.stats[3]}</span></div>
        </div>
      </section>

      <section class="section" id="about">
        <div class="wrap about-grid">
          <figure class="about-photo reveal" style="margin:0">
            <img src="${IMG(D.home.aboutImg)}" alt="${U.about.imgAlt}" loading="lazy">
            <figcaption class="mono">${U.about.caption}</figcaption>
          </figure>
          <div>
            <span class="eyebrow reveal">${U.about.eyebrow}</span>
            <h2 class="reveal" style="font-size:var(--text-2xl);font-weight:800;margin-top:14px">${U.about.title}</h2>
            <div class="about-list">
              ${D.about.map((a, i) => `
                <div class="card about-item reveal">
                  <span class="idx">${pad(i + 1)}</span>
                  <div><h3>${L(a.k)}</h3><p>${L(a.t)}</p></div>
                </div>`).join('')}
            </div>
          </div>
        </div>
      </section>

      <section class="wrap">
        <div class="section-head reveal"><div><span class="eyebrow">${U.values.eyebrow}</span><h2>${U.values.title}</h2></div></div>
        <div class="values">
          ${D.values.map((v, i) => `<div class="card hover hud value reveal"><div class="ico">${I.v[i]}</div><span class="mono">${pad(i + 1)}</span><h3>${L(v)}</h3></div>`).join('')}
        </div>
      </section>

      <section class="section wrap">
        <div class="section-head reveal">
          <div><span class="eyebrow">${U.latest.eyebrow}</span><h2>${U.latest.title}</h2></div>
          <a href="${R('uudised')}" class="link-arrow">${U.latest.all} ${I.arrow}</a>
        </div>
        <div class="news-grid">${D.news.slice(0, 3).map(p => postCard(p)).join('')}</div>
      </section>

      <section class="wrap" style="padding-bottom:110px">
        <div class="card hud yt reveal">
          <div class="yt-ico">${I.youtube}</div>
          <div><span class="mono">${U.yt.eyebrow}</span><h3>${U.yt.title}</h3><p>${U.yt.sub}</p></div>
          <a href="${D.socials.youtube}" target="_blank" rel="noopener" class="btn btn-primary">${U.yt.cta} ${I.arrow}</a>
        </div>
      </section>`;
    },

    tiim() {
      return `<section class="page wrap">
        ${head(U.team.eyebrow, U.team.title, U.team.lead)}
        <div class="team-grid">
          ${D.team.map((m, i) => `
            <article class="card hover member ${m.mentor ? 'mentor' : ''} reveal">
              <div class="member-img">
                <span class="member-id mono">${m.mentor ? U.team.mentor : 'ID_' + pad(i + 1)}</span>
                <img src="${IMG(m.img)}" alt="${esc(L(m.name))}" loading="lazy">
                <h3 class="member-name">${L(m.name)}</h3>
              </div>
              <div class="member-body">${L(m.roles).map((r, j) => `<span class="chip ${j === 0 ? 'lead' : ''}">${r}</span>`).join('')}</div>
            </article>`).join('')}
        </div>
      </section>`;
    },

    uudised() {
      const [first, ...rest] = D.news;
      return `<section class="page wrap">
        ${head(U.news.eyebrow, U.news.title, U.news.lead)}
        <div class="news-grid">
          ${postCard(first, true)}
          ${rest.map(p => postCard(p)).join('')}
        </div>
      </section>`;
    },

    post(slug) {
      const i = D.news.findIndex(p => p.slug === slug);
      if (i < 0) return pages.notfound();
      const p = D.news[i];
      const others = D.news.filter(x => x.slug !== slug).slice(0, 3);
      return `<section class="page wrap">
        <article class="article">
          <a href="${R('uudised')}" class="back reveal">${I.back} ${U.news.back}</a>
          <div style="margin-top:28px" class="reveal"><span class="eyebrow">${fmtDate(p.date)} · Lego Mind</span></div>
          <h1 class="reveal">${L(p.title)}</h1>
          <div class="article-hero reveal"><img src="${IMG(p.img)}" alt="${esc(L(p.title))}"></div>
          <div class="article-body reveal">${L(p.body).map(t => `<p>${t}</p>`).join('')}</div>
          ${p.scores ? scoreBlock(U.news.scores, p.scores) : ''}
          <div class="more-posts reveal">
            <h3>${U.news.recent}</h3>
            <div class="more-list">${others.map(o => `<a href="${R('uudised/' + o.slug)}"><span>${L(o.title)}</span><span class="mono">${fmtDate(o.date)}</span></a>`).join('')}</div>
          </div>
        </article>
      </section>`;
    },

    unearthed() {
      const record = (D.pages || []).find(p => p.slug === 'unearthed');
      if (record) return pages.cmsPage(record, true);
      const T = U.unearthed;
      return `<section class="page wrap">${head(T.eyebrow, T.title, T.lead)}<div class="choose">
        <a href="${R('unearthed/kaevur-karl')}" class="card hover hud choice light reveal"><div class="choice-img"><img src="${IMG('64d0afa2.png')}" alt="${T.karlAlt}"></div><div class="choice-body"><span class="mono">${T.karlTag}</span><h2>Kaevur-Karl</h2><p>${T.karlDesc}</p><span class="link-arrow">${T.karlCta} ${I.arrow}</span></div></a>
        <a href="${R('unearthed/tartu-turbo')}" class="card hover hud choice reveal"><div class="choice-img"><img src="${IMG('e5db9a81.jpg')}" alt="${T.turboAlt}"></div><div class="choice-body"><span class="mono">${T.turboTag}</span><h2>Tartu Turbo</h2><p>${T.turboDesc}</p><span class="link-arrow">${T.turboCta} ${I.arrow}</span></div></a>
      </div></section>`;
    },

    cmsPage(record, isUnearthed = false) {
      const cards = Object.values(record.cards || {}).filter(card => card && card.title);
      const sections = Object.values(record.sections || {}).filter(section => section && (section.heading || section.text || section.image));
      return `<section class="page wrap">${head(L(record.eyebrow), L(record.title), L(record.lead))}
        ${record.image ? `<div class="media-frame cms-page-hero"><img src="${IMG(record.image)}" alt=""></div>` : ''}
        ${cards.length ? `<div class="choose">${cards.map(card => `<a href="${R(String(card.href || '#').replace(/^\//,''))}" class="card hover hud choice reveal"><div class="choice-img"><img src="${IMG(card.image || '')}" alt="${esc(L(card.title) || '')}"></div><div class="choice-body"><span class="mono">${L(card.tag) || ''}</span><h2>${L(card.title) || ''}</h2><p>${L(card.description) || ''}</p><span class="link-arrow">${L(card.cta) || U.readMore} ${I.arrow}</span></div></a>`).join('')}</div>` : ''}
        ${sections.map(section => `<section class="section cms-page-section"><div class="section-head"><div>${section.eyebrow ? `<span class="eyebrow">${L(section.eyebrow)}</span>` : ''}<h2>${L(section.heading) || ''}</h2></div></div>${section.image ? `<div class="media-frame"><img src="${IMG(section.image)}" alt=""></div>` : ''}${section.text ? `<div class="article-body">${(Array.isArray(L(section.text)) ? L(section.text) : [L(section.text)]).map(paragraph => `<p>${paragraph}</p>`).join('')}</div>` : ''}${section.bullets ? `<ul>${(Array.isArray(L(section.bullets)) ? L(section.bullets) : [L(section.bullets)]).map(item => `<li>${item}</li>`).join('')}</ul>` : ''}</section>`).join('')}
      </section>`;
    },

    karl() {
      const r = subpage('unearthed/kaevur-karl');
      const list = (v) => [].concat(L(v) || []);
      return `<section class="page wrap">
        <a href="${R('unearthed')}" class="back reveal">${I.back} FLL Unearthed</a>
        <div style="margin-top:28px">${head(L(r.eyebrow), L(r.title), L(r.lead))}</div>

        <div class="split">
          <div class="media-frame reveal"><img src="${IMG(r.image || '64d0afa2.png')}" alt="${esc(L(r.alt) || '')}"></div>
          <div>
            <div class="card block reveal">
              <span class="eyebrow">${L(r.problemEyebrow) || ''}</span>
              <h3 style="margin-top:12px">${L(r.problemTitle) || ''}</h3>
              <div class="problems">${list(r.problems).map(p => `<div class="problem"><i></i>${p}</div>`).join('')}</div>
            </div>
            <div class="card block hud reveal">
              <span class="eyebrow">${L(r.solutionEyebrow) || ''}</span>
              <h3 style="margin-top:12px">${L(r.solutionTitle) || ''}</h3>
              <div class="steps">${list(r.solution).map(s => `<div class="step"><span>${s}</span></div>`).join('')}</div>
            </div>
          </div>
        </div>

        <div class="section" style="padding-bottom:0">
          <div class="section-head reveal"><div><span class="eyebrow">${L(r.expertsEyebrow) || ''}</span><h2>${L(r.expertsTitle) || ''}</h2></div></div>
          <div class="quotes">${Object.values(r.quotes || {}).map(q => `<figure class="card hud quote reveal" style="margin:0"><blockquote>${L(q.q) || ''}</blockquote><cite>${L(q.a) || ''}<span>${L(q.r) || ''}</span></cite></figure>`).join('')}</div>
        </div>
      </section>`;
    },

    turbo() {
      const r = subpage('unearthed/tartu-turbo');
      const runs = Object.values(r.runs || {}).map(x => [x.label, Number(x.points) || 0]);
      return `<section class="page wrap">
        <a href="${R('unearthed')}" class="back reveal">${I.back} FLL Unearthed</a>
        <div style="margin-top:28px">${head(L(r.eyebrow), L(r.title), L(r.lead))}</div>
        <div class="split">
          <div class="media-frame reveal" style="background:var(--bg-2)"><img src="${IMG(r.image || 'e5db9a81.jpg')}" alt="${esc(L(r.alt) || '')}"></div>
          <div>
            <div class="card block hud reveal">
              <span class="eyebrow">${L(r.buildEyebrow) || ''}</span>
              <h3 style="margin-top:12px">${L(r.buildTitle) || ''}</h3>
              <p>${L(r.build) || ''}</p>
              <div class="spec-list">
                ${Object.values(r.specs || {}).map(x => `<div class="spec"><b>${L(x.value) || ''}</b><span class="mono">${L(x.label) || ''}</span></div>`).join('')}
              </div>
            </div>
            <div class="card block reveal">
              <span class="eyebrow">${L(r.programEyebrow) || ''}</span>
              <h3 style="margin-top:12px">${L(r.programTitle) || ''}</h3>
              <p>${L(r.program) || ''}</p>
            </div>
            ${runs.length ? scoreBlock(L(r.runsTitle) || '', runs, Number(r.total) || 0) : ''}
          </div>
        </div>
      </section>`;
    },

    voistlused() {
      const tags = ['*', ...new Set(D.competitions.map(c => c.tag))];
      return `<section class="page wrap">
        ${head(U.comps.eyebrow, U.comps.title, U.comps.lead)}
        <div class="filters reveal" data-filter="comp">
          ${tags.map((t, i) => `<button class="filter ${i === 0 ? 'on' : ''}" data-tag="${t}">${t === '*' ? U.comps.all : t}<span class="n">${t === '*' ? D.competitions.length : D.competitions.filter(c => c.tag === t).length}</span></button>`).join('')}
        </div>
        <div class="timeline" id="timeline">
          ${D.competitions.map(c => `
            <div class="card hover tl-item reveal" data-tag="${c.tag}">
              <div class="tl-img"><img src="${IMG(c.img)}" alt="${esc(L(c.t))}" loading="lazy"></div>
              <div><h3>${L(c.t)}</h3><span class="chip tag">${c.tag}</span></div>
              <span class="tl-year">${c.y}</span>
            </div>`).join('')}
        </div>
      </section>`;
    },

    auhinnad() {
      return `<section class="page wrap">
        ${head(U.awards.eyebrow, U.awards.title, U.awards.lead)}
        <div class="award-grid">
          ${D.awards.map((a, i) => `
            <article class="card hover award reveal">
              <div class="award-img ${isCut(a.img) ? 'cut' : ''}">
                <span class="award-rank">#${pad(i + 1)}</span>
                <img src="${IMG(a.img)}" alt="${esc(L(a.t))} — ${U.awards.alt}" loading="lazy">
              </div>
              <div class="award-body">
                <span class="mono">${a.y}</span>
                <h3>${L(a.t)}</h3>
                ${a.s ? `<span class="award-place">${L(a.s)}</span>` : ''}
              </div>
            </article>`).join('')}
        </div>
      </section>`;
    },

    sargid() {
      return `<section class="page wrap">
        ${head(U.shirts.eyebrow, U.shirts.title, U.shirts.lead)}
        <div>
          ${D.shirts.map(s => `
            <div class="shirt-season reveal">
              <div class="shirt-meta"><div class="y">${s.y}</div><div class="s">${s.season}</div></div>
              <div class="shirt-row">${s.imgs.map(f => `<button class="shirt" data-zoom="${IMG(f)}" aria-label="${U.shirts.zoom}: ${s.season}"><img src="${IMG(f)}" alt="${s.season} — ${U.shirts.alt}" loading="lazy"></button>`).join('')}</div>
            </div>`).join('')}
        </div>
      </section>`;
    },

    kontakt() {
      const S = D.socials, C = U.contact;
      const soc = [
        ['YouTube', S.youtubeHandle, S.youtube, I.youtube],
        ['Instagram', S.instagramHandle, S.instagram, I.instagram],
        ['TikTok', S.tiktokHandle, S.tiktok, I.tiktok]
      ];
      return `<section class="page wrap">
        ${head(C.eyebrow, C.title, C.lead)}
        <div class="contact-grid">
          <div class="card hud contact-main reveal">
            <div><span class="eyebrow">${C.email}</span></div>
            <a href="mailto:${S.email}" class="email">${S.email}</a>
            <div class="copy-row">
              <a href="mailto:${S.email}" class="btn btn-primary">${I.mail} ${C.write}</a>
              <button class="btn btn-ghost" id="copyEmail">${I.copy} ${C.copy}</button>
            </div>
          </div>
          <div>
            <span class="eyebrow reveal" style="margin-bottom:16px">${C.social}</span>
            <div class="social-list">
              ${soc.map(([n, h, u, ic]) => `<a href="${u}" target="_blank" rel="noopener" class="card hover social reveal"><span class="s-ico">${ic}</span><span><h3>${n}</h3><span class="mono">${h}</span></span>${I.ext}</a>`).join('')}
            </div>
          </div>
        </div>
      </section>`;
    },

    notfound() {
      return `<section class="page wrap">${head('404', U.notfound.title, U.notfound.lead)}<a href="${R('')}" class="btn btn-primary">${U.notfound.cta} ${I.arrow}</a></section>`;
    }
  };

  /* ---------- router ---------- */
  const ROUTES = ['', 'tiim', 'uudised', 'unearthed', 'voistlused', 'auhinnad', 'sargid', 'kontakt'];
  const navEl = document.getElementById('navLinks');
  const switchEls = document.querySelectorAll('[data-langswitch]');
  const builtInRoutes = ['', 'tiim', 'uudised', 'unearthed', 'voistlused', 'auhinnad', 'sargid', 'kontakt'];
  function customPages() { return (D.pages || []).filter(page => page && page.slug && !builtInRoutes.includes(page.slug) && /^[a-z0-9-]+$/.test(page.slug)); }
  function refreshCustomNav() {
    navEl.querySelectorAll('[data-custom-page]').forEach(node => node.remove());
    const anchor = navEl.querySelector('.lang-switch');
    customPages().forEach(page => {
      const link = document.createElement('a');
      link.dataset.route = page.slug; link.dataset.customPage = 'true';
      link.href = R(page.slug); link.textContent = L(page.navTitle) || L(page.title) || page.slug;
      navEl.insertBefore(link, anchor || null);
    });
  }

  function labelNav() {
    navEl.querySelectorAll('a[data-route]').forEach(a => {
      const rec = (D.pages || []).find(page => page && page.slug === a.dataset.route);
      const custom = rec && (L(rec.navTitle) || (!builtInRoutes.includes(rec.slug) && L(rec.title)));
      a.textContent = custom || U.nav[a.dataset.route] || a.dataset.route;
      a.setAttribute('href', R(a.dataset.route));
    });
  }

  function setLang(l) {
    if (l === lang && document.documentElement.dataset.i18n) return;
    lang = l; U = window.LM_UI[l];
    document.documentElement.lang = l;
    document.documentElement.dataset.i18n = '1';
    document.querySelector('meta[name="description"]').setAttribute('content', U.metaDesc);
    document.querySelector('.brand').setAttribute('aria-label', U.homeAria);
    document.querySelector('.brand').setAttribute('href', R(''));
    navEl.setAttribute('aria-label', U.mainNav);
    document.getElementById('burger').setAttribute('aria-label', U.menuOpen);
    document.getElementById('footerTag').textContent = U.footer;
    lb.querySelector('button').setAttribute('aria-label', U.close);
    labelNav();
    switchEls.forEach(s => s.setAttribute('aria-label', U.langAria));
    backBtn.setAttribute('aria-label', U.back); backBtn.title = U.back;
    refreshCustomNav();
  }

  const backBtn = document.getElementById('navBack');
  let depth = 0, lastPath = null;   // in-app navigation depth (no history API probing)
  backBtn.addEventListener('click', () => {
    if (depth > 0) { history.back(); return; }
    const parts = curPath.split('/');
    location.hash = R(parts.length > 1 ? parts[0] : '');
  });
  addEventListener('popstate', () => { depth = Math.max(0, depth - 1); });

  let curPath = '';
  const PREVIEW = window.parent !== window && /[?&]lmpreview=1/.test(location.search);
  if (PREVIEW) document.documentElement.classList.add('lm-preview');
  function render() {
    let raw = (location.hash || '#/').replace(/^#\/?/, '');
    if (raw && !raw.includes('/') && !ROUTES.includes(raw) && !LANGS.includes(raw) && !customPages().some(page => page.slug === raw)) {
      // in-page anchor like #about
      const el = document.getElementById(raw);
      if (el) { el.scrollIntoView({ behavior: 'smooth' }); return; }
    }
    let parts = raw.split('/').filter(Boolean);
    let l = 'et';
    if (LANGS.includes(parts[0]) && parts[0] !== 'et') { l = parts.shift(); }
    else if (parts[0] === 'et') parts.shift();
    setLang(l);
    const [root = '', sub] = parts;
    curPath = parts.join('/');
    if (lastPath !== null && lastPath !== curPath) depth++;
    lastPath = curPath;
    backBtn.hidden = curPath === '';

    let html, title;
    if (root === 'uudised' && sub) { html = pages.post(sub); const p = D.news.find(x => x.slug === sub); title = p ? L(p.title) : U.notfound.title; }
    else if (root === 'unearthed' && sub === 'kaevur-karl') { html = pages.karl(); title = 'Kaevur-Karl'; }
    else if (root === 'unearthed' && sub === 'tartu-turbo') { html = pages.turbo(); title = 'Tartu Turbo'; }
    else if (!sub && ROUTES.includes(root)) { html = root === '' ? pages.home() : pages[root](); title = U.nav[root]; }
    else if (!sub && customPages().some(page => page.slug === root)) { const page = customPages().find(item => item.slug === root); html = pages.cmsPage(page); title = L(page.navTitle) || L(page.title) || page.slug; }
    else { html = pages.notfound(); title = U.notfound.title; }

    app.innerHTML = `<div class="page-enter">${html}</div>`;
    document.title = `${title} | LegoMind`;
    navEl.querySelectorAll('a[data-route]').forEach(a => {
      const active = a.dataset.route === root;
      a.classList.toggle('active', active);
      if (active) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    switchEls.forEach(s => s.querySelectorAll('a').forEach(a => {
      const t = a.dataset.lang;
      a.setAttribute('href', (t === 'et' ? '#/' : `#/${t}/`) + curPath);
      a.classList.toggle('on', t === lang);
      a.setAttribute('aria-current', t === lang ? 'true' : 'false');
    }));
    closeMenu();
    if (!PREVIEW) window.scrollTo({ top: 0, behavior: 'instant' });
    hydrate();
  }

  /* ---------- interactions ---------- */
  let io;
  function hydrate() {
    io && io.disconnect();
    io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        const el = e.target;
        el.classList.add('in');
        el.querySelectorAll('[data-w]').forEach(b => b.style.width = b.dataset.w + '%');
        el.querySelectorAll('[data-count]').forEach(countUp);
        if (el.dataset.count) countUp(el);
        io.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    document.querySelectorAll('.reveal').forEach((el, i) => {
      el.style.transitionDelay = `${Math.min((i % 6) * 60, 300)}ms`;
      io.observe(el);
    });

    document.querySelectorAll('[data-scroll]').forEach(a => a.addEventListener('click', (ev) => {
      ev.preventDefault();
      document.querySelector(a.getAttribute('href'))?.scrollIntoView({ behavior: 'smooth' });
    }));

    const filt = document.querySelector('[data-filter="comp"]');
    if (filt) filt.addEventListener('click', (ev) => {
      const b = ev.target.closest('.filter'); if (!b) return;
      filt.querySelectorAll('.filter').forEach(x => x.classList.toggle('on', x === b));
      const t = b.dataset.tag;
      document.querySelectorAll('#timeline .tl-item').forEach(it => {
        const show = t === '*' || it.dataset.tag === t;
        it.style.display = show ? '' : 'none';
        if (show) it.classList.add('in');
      });
    });

    document.querySelectorAll('[data-zoom]').forEach(b => b.addEventListener('click', () => openLightbox(b.dataset.zoom, b.querySelector('img').alt)));

    const copy = document.getElementById('copyEmail');
    if (copy) copy.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(D.socials.email); toast(U.contact.copied); }
      catch { toast(D.socials.email); }
    });
  }

  function countUp(el) {
    if (el.dataset.done) return; el.dataset.done = 1;
    const end = +el.dataset.count;
    const start = end > 1000 ? end - 30 : 0;
    const dur = 1400; const t0 = performance.now();
    const step = (t) => {
      const p = Math.min((t - t0) / dur, 1);
      const e = 1 - Math.pow(1 - p, 4);
      el.textContent = Math.round(start + (end - start) * e);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  // lightbox
  const lb = document.createElement('div');
  lb.className = 'lightbox';
  lb.innerHTML = '<button type="button" aria-label="Sulge">×</button><img alt="">';
  let lightboxReturnFocus = null;
  document.body.appendChild(lb);
  function closeLightbox() {
    if (!lb.classList.contains('open')) return;
    lb.classList.remove('open');
    document.body.classList.remove('lightbox-open');
    lightboxReturnFocus?.focus?.();
  }
  function openLightbox(src, alt) {
    lightboxReturnFocus = document.activeElement;
    lb.querySelector('img').src = src;
    lb.querySelector('img').alt = alt;
    lb.classList.add('open');
    document.body.classList.add('lightbox-open');
    lb.querySelector('button').focus();
  }
  lb.addEventListener('click', (e) => { if (e.target !== lb.querySelector('img')) closeLightbox(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'Tab' && lb.classList.contains('open')) {
      e.preventDefault(); lb.querySelector('button').focus();
    }
  });

  // toast
  const tEl = document.createElement('div'); tEl.className = 'toast'; document.body.appendChild(tEl);
  let tT; function toast(msg) { tEl.textContent = msg; tEl.classList.add('show'); clearTimeout(tT); tT = setTimeout(() => tEl.classList.remove('show'), 2200); }

  // nav
  const nav = document.getElementById('nav');
  const burger = document.getElementById('burger');
  const links = document.getElementById('navLinks');
  function setMenu(open) {
    links.classList.toggle('open', open); nav.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', String(open));
  }
  function closeMenu() { setMenu(false); }
  burger.addEventListener('click', () => setMenu(!links.classList.contains('open')));
  document.addEventListener('pointerdown', (e) => { if (links.classList.contains('open') && !nav.contains(e.target)) closeMenu(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && links.classList.contains('open')) { closeMenu(); burger.focus(); } });
  addEventListener('resize', () => { if (innerWidth > 1180) closeMenu(); });
  window.addEventListener('scroll', () => nav.classList.toggle('scrolled', scrollY > 20), { passive: true });

  // footer socials
  document.getElementById('footerSocials').innerHTML = [
    [D.socials.youtube, I.youtube, 'YouTube'], [D.socials.instagram, I.instagram, 'Instagram'],
    [D.socials.tiktok, I.tiktok, 'TikTok'], ['mailto:' + D.socials.email, I.mail, 'Email']
  ].map(([u, ic, n]) => `<a href="${u}" ${u.startsWith('http') ? 'target="_blank" rel="noopener"' : ''} aria-label="${n}">${ic}</a>`).join('');

  /* ---------- neural network background ---------- */
  const cv = document.getElementById('neural');
  const ctx = cv.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W, H, nodes = [], mouse = { x: -9999, y: -9999 }, dpr = Math.min(devicePixelRatio || 1, 2);
  function resize() {
    W = cv.width = innerWidth * dpr; H = cv.height = innerHeight * dpr;
    cv.style.width = innerWidth + 'px'; cv.style.height = innerHeight + 'px';
    const n = Math.round(Math.min(90, (innerWidth * innerHeight) / 16000));
    nodes = Array.from({ length: n }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - .5) * .25 * dpr, vy: (Math.random() - .5) * .25 * dpr,
      r: (Math.random() * 1.4 + .6) * dpr
    }));
  }
  let animationFrame = 0;
  function tick() {
    animationFrame = 0;
    ctx.clearRect(0, 0, W, H);
    const link = 140 * dpr, mR = 200 * dpr;
    for (const p of nodes) {
      if (!reduce) { p.x += p.vx; p.y += p.vy; }
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;
    }
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j]; const dx = a.x - b.x, dy = a.y - b.y; const d = Math.hypot(dx, dy);
        if (d < link) {
          ctx.strokeStyle = `rgba(90,180,255,${(1 - d / link) * 0.18})`;
          ctx.lineWidth = dpr * .7; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
      const md = Math.hypot(a.x - mouse.x, a.y - mouse.y);
      if (md < mR) {
        ctx.strokeStyle = `rgba(76,194,255,${(1 - md / mR) * 0.45})`;
        ctx.lineWidth = dpr; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
      }
      ctx.fillStyle = md < mR ? 'rgba(130,215,255,.95)' : 'rgba(110,180,255,.5)';
      ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2); ctx.fill();
    }
    if (!reduce && !document.hidden) animationFrame = requestAnimationFrame(tick);
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && animationFrame) { cancelAnimationFrame(animationFrame); animationFrame = 0; }
    else if (!document.hidden && !reduce && !animationFrame) animationFrame = requestAnimationFrame(tick);
  });
  addEventListener('resize', resize);
  addEventListener('pointermove', (e) => { mouse.x = e.clientX * dpr; mouse.y = e.clientY * dpr; }, { passive: true });
  addEventListener('pointerleave', () => { mouse.x = mouse.y = -9999; });
  resize(); tick();

  addEventListener('hashchange', render);
  render();

  /* ---------- admin live preview (only active inside the admin iframe, same origin) ---------- */
  if (PREVIEW) {
    addEventListener('message', (e) => {
      if ((location.protocol !== 'file:' && e.origin !== location.origin) || e.source !== window.parent) return;
      const m = e.data || {};
      if (m.type === 'lm-preview-menu') { setMenu(!!m.open); return; }
      if (m.type !== 'lm-preview' || !m.page) return;
      D.pages = (D.pages || []).filter(p => p && p.slug !== m.originalSlug && p.slug !== m.page.slug);
      D.pages.push(m.page);
      labelNavAndCustom();
      const target = (m.lang && m.lang !== 'et' ? `#/${m.lang}/` : '#/') + m.page.slug;
      if (location.hash === target) render(); else location.hash = target;
    });
    function labelNavAndCustom() { refreshCustomNav(); labelNav(); }
    window.parent.postMessage({ type: 'lm-preview-ready' }, location.protocol === 'file:' ? '*' : location.origin);
  }
})();
