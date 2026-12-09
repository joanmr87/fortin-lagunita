/* Interacción de la página: nav, menú, apariciones, números, frase de historia, galería y visor. */
(() => {
  document.documentElement.classList.add('js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // Nav: transparente sobre el hero, sólida al bajar; botón flotante de consulta
  const nav = $('[data-nav]'), hero = $('.hero'), fab = $('.fab');
  const onScroll = () => {
    const past = window.scrollY > (hero ? hero.offsetHeight - 90 : 40);
    nav.classList.toggle('is-solid', window.scrollY > 40);
    fab && fab.classList.toggle('is-on', past);
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // Menú del celular
  const toggle = $('[data-toggle]'), menu = $('[data-menu]');
  const setMenu = open => {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    menu.hidden = !open; nav.classList.toggle('is-solid', open || scrollY > 40);
    document.body.style.overflow = open ? 'hidden' : '';
  };
  toggle.addEventListener('click', () => setMenu(menu.hidden));
  menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) setMenu(false); });

  // Link activo según la sección en pantalla
  const links = $$('.nav__links a');
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    links.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  links.forEach(a => { const s = $(a.getAttribute('href')); s && io.observe(s); });

  // Aparición al entrar en pantalla, escalonada dentro de cada grupo
  const groups = new Map();
  $$('.reveal').forEach(el => { const p = el.parentElement; const i = groups.get(p) || 0; el.style.setProperty('--rd', (Math.min(i, 6) * 0.08) + 's'); groups.set(p, i + 1); });
  const rio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); rio.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.reveal').forEach(el => rio.observe(el));

  // Números que cuentan
  const fmt = (n, dec, sep) => { const s = n.toFixed(dec).replace('.', ','); return sep ? s.replace(/\B(?=(\d{3})+(?!\d))/g, sep) : s; };
  const cio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; cio.unobserve(e.target);
    const el = e.target, end = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0), sep = el.dataset.sep || '';
    if (reduce) return;
    const t0 = performance.now(), dur = 1600;
    const step = now => { const k = Math.min(1, (now - t0) / dur), ease = 1 - Math.pow(1 - k, 4); el.textContent = fmt(end * ease, dec, sep); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }), { threshold: .6 });
  $$('[data-count]').forEach(el => cio.observe(el));

  // Frase de historia: palabra por palabra al hacer scroll
  const hl = $('[data-highlight]');
  if (hl) {
    const wrap = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.append(part); return; }
            const s = document.createElement('span'); s.className = 'w'; s.textContent = part; frag.append(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) wrap(n);
      });
    };
    wrap(hl);
    const words = $$('.w', hl);
    const paint = () => {
      const r = hl.getBoundingClientRect(), vh = innerHeight;
      const k = Math.min(1, Math.max(0, (vh * .8 - r.top) / (r.height + vh * .35)));
      const n = Math.round(k * words.length);
      words.forEach((w, i) => w.classList.toggle('on', i < n));
    };
    if (reduce) words.forEach(w => w.classList.add('on'));
    else { addEventListener('scroll', paint, { passive: true }); paint(); }
  }

  // Galería: arrastrar con el mouse, visor al tocar
  const strip = $('[data-strip]');
  if (strip) {
    let down = false, sx = 0, sl = 0, moved = 0;
    strip.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; moved = 0; sx = e.clientX; sl = strip.scrollLeft; });
    addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - sx; moved = Math.max(moved, Math.abs(dx)); if (moved > 6) strip.classList.add('is-drag'); strip.scrollLeft = sl - dx; });
    addEventListener('pointerup', () => { down = false; setTimeout(() => strip.classList.remove('is-drag'), 0); });
    strip.addEventListener('keydown', e => { if (e.key === 'ArrowRight') strip.scrollBy({ left: 360, behavior: 'smooth' }); if (e.key === 'ArrowLeft') strip.scrollBy({ left: -360, behavior: 'smooth' }); });
  }
  const box = $('[data-lightbox]');
  if (box) {
    const img = $('img', box);
    $$('.shot').forEach(b => b.addEventListener('click', () => {
      if (strip && strip.classList.contains('is-drag')) return;
      const i = $('img', b); img.src = b.dataset.full; img.alt = i.alt; box.showModal();
    }));
    box.addEventListener('click', e => { if (e.target === box || e.target.closest('[data-close]')) box.close(); });
  }

  // Brillo que sigue al puntero en los botones
  $$('.btn').forEach(b => b.addEventListener('pointermove', e => {
    const r = b.getBoundingClientRect();
    b.style.setProperty('--mx', (e.clientX - r.left) + 'px'); b.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }));
})();
