(() => {
const $ = (s) => document.querySelector(s), $$ = (s) => document.querySelectorAll(s);
const nav = $('#nav'), links = $('#navLinks'), burger = $('#burger'), lb = $('.lightbox'), tEl = $('.toast');
const menu = (o) => { links.classList.toggle('open', o); nav.classList.toggle('menu-open', o); burger.setAttribute('aria-expanded', o); };
burger.onclick = () => menu(!links.classList.contains('open'));
addEventListener('scroll', () => nav.classList.toggle('scrolled', scrollY > 20), { passive: true });
addEventListener('keydown', (e) => { if (e.key === 'Escape') { menu(false); lb.classList.remove('open'); } });
lb.onclick = (e) => { if (e.target.tagName !== 'IMG') lb.classList.remove('open'); };
$$('[data-zoom]').forEach(b => b.onclick = () => { lb.querySelector('img').src = b.querySelector('img').src; lb.classList.add('open'); });
$$('.filter').forEach(b => b.onclick = () => { $$('.filter').forEach(x => x.classList.toggle('on', x === b)); $$('.tl-item').forEach(i => i.style.display = b.dataset.tag === '*' || i.dataset.tag === b.dataset.tag ? '' : 'none'); });
$$('[data-scroll], .skip-link').forEach(a => a.onclick = (e) => { e.preventDefault(); const t = $(a.getAttribute('href')); t.scrollIntoView({ behavior: 'smooth' }); t.focus({ preventScroll: true }); });
const copy = $('#copyEmail'); if (copy) copy.onclick = async () => { const m = copy.dataset.mail; try { await navigator.clipboard.writeText(m); tEl.textContent = copy.dataset.done; } catch { tEl.textContent = m; } tEl.classList.add('show'); setTimeout(() => tEl.classList.remove('show'), 2200); };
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

})();
