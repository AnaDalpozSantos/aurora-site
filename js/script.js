/* ==========================================================================
   AURORA — Digital Studio · script.js
   Seções: 0 Config · 1 Utilitários · 2 Abertura · 3 Efeitos (aurora, cursor,
   magnético, tilt, marquee, scroll) · 4 Portfólio (filtros, prévias)
   ========================================================================== */
(() => {
  'use strict';

  /* ======================================================================
     0. CONFIGURAÇÃO — o que você vai editar com mais frequência
     ====================================================================== */

  // WhatsApp: DDI (55) + DDD + número, só dígitos. Ex.: '5544999999999'
  const WHATSAPP_NUMERO = '5544998100450';
  const WHATSAPP_MENSAGEM_PADRAO = 'Olá! Vim pelo site da AURORA e quero conversar sobre um projeto.';

  /* Os links das demos (visão do cliente + painel admin) ficam direto no
     index.html, dentro de cada card do portfólio — veja o comentário
     "COMO ADICIONAR UM NOVO PROJETO" lá. */

  /* ======================================================================
     1. UTILITÁRIOS
     ====================================================================== */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const prefersReduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

  const waLink = (msg) => `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(msg || WHATSAPP_MENSAGEM_PADRAO)}`;

  function setupWhatsApp() {
    $$('[data-wa]').forEach((a) => {
      a.href = waLink(a.dataset.waMsg);
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
    });
  }

  /* Divide um texto em palavras que "sobem" (mantém tags internas, como <em>) */
  function splitWords(root, cls = 'w', inner = 'wi') {
    let i = 0;
    const walk = (node) => {
      Array.from(node.childNodes).forEach((ch) => {
        if (ch.nodeType === 3) {
          const frag = document.createDocumentFragment();
          ch.textContent.split(/(\s+)/).forEach((tok) => {
            if (!tok) return;
            if (/^\s+$/.test(tok)) { frag.appendChild(document.createTextNode(' ')); return; }
            const w = document.createElement('span');
            w.className = cls;
            const wi = document.createElement('span');
            wi.className = inner;
            wi.style.setProperty('--i', i++);
            wi.textContent = tok;
            w.appendChild(wi);
            frag.appendChild(w);
          });
          ch.replaceWith(frag);
        } else if (ch.nodeType === 1) walk(ch);
      });
    };
    walk(root);
    return i;
  }

  /* ======================================================================
     2. ABERTURA + REVELAÇÃO AO ROLAR
     ====================================================================== */
  function reveals() {
    const els = $$('.reveal');
    els.forEach((el) => { if (el.dataset.delay) el.style.setProperty('--d', el.dataset.delay + 'ms'); });
    if (prefersReduced || !('IntersectionObserver' in window)) { els.forEach((el) => el.classList.add('in')); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const el = en.target;
        el.classList.add('in');
        io.unobserve(el);
        setTimeout(() => el.classList.add('settled'), 1500 + (parseInt(el.dataset.delay, 10) || 0));
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    els.forEach((el) => io.observe(el));
  }

  function preloader(onDone) {
    const pre = $('#preloader');
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      document.body.classList.add('is-loaded');
      if (pre) { pre.classList.add('done'); setTimeout(() => pre.remove(), 1400); }
      reveals();
      onDone && onDone();
    };
    if (prefersReduced || !pre) { finish(); return; }
    const minTime = new Promise((r) => setTimeout(r, 1500));
    const loaded = new Promise((r) => (document.readyState === 'complete' ? r() : addEventListener('load', r, { once: true })));
    Promise.all([minTime, loaded]).then(finish);
    setTimeout(finish, 4500); // trava de segurança
  }

  /* ======================================================================
     3. EFEITOS
     ====================================================================== */

  /* ---- 3.1 Aurora: fitas de seda em canvas que reagem ao mouse ---- */
  const PALETTE_LIGHT = {
    glow: ['rgba(217,201,179,.55)', 'rgba(217,201,179,0)'],
    ribbons: [
      { y: .30, amp: .07, freq: .9, speed: 1.0, phase: 0, thick: .22, c0: 'rgba(217,201,179,.75)', c1: 'rgba(217,201,179,0)', line: 'rgba(139,111,86,.38)' },
      { y: .47, amp: .09, freq: .7, speed: -.8, phase: 2, thick: .26, c0: 'rgba(139,111,86,.26)', c1: 'rgba(139,111,86,0)', line: 'rgba(139,111,86,.5)' },
      { y: .63, amp: .08, freq: 1.1, speed: .7, phase: 4, thick: .24, c0: 'rgba(91,107,78,.25)', c1: 'rgba(91,107,78,0)', line: 'rgba(91,107,78,.42)' },
      { y: .80, amp: .06, freq: .8, speed: -.5, phase: 1, thick: .2, c0: 'rgba(217,201,179,.65)', c1: 'rgba(217,201,179,0)', line: 'rgba(70,56,45,.22)' }
    ]
  };
  const PALETTE_DARK = {
    glow: ['rgba(139,111,86,.38)', 'rgba(139,111,86,0)'],
    ribbons: [
      { y: .30, amp: .09, freq: .8, speed: 1.0, phase: 0, thick: .28, c0: 'rgba(91,107,78,.45)', c1: 'rgba(91,107,78,0)', line: 'rgba(157,176,138,.35)' },
      { y: .50, amp: .1, freq: .6, speed: -.7, phase: 2, thick: .3, c0: 'rgba(139,111,86,.4)', c1: 'rgba(139,111,86,0)', line: 'rgba(196,162,127,.4)' },
      { y: .70, amp: .08, freq: 1.0, speed: .6, phase: 4, thick: .26, c0: 'rgba(217,201,179,.16)', c1: 'rgba(217,201,179,0)', line: 'rgba(217,201,179,.3)' }
    ]
  };

  function aurora(canvas, palette) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const host = canvas.parentElement;
    let w = 0, h = 0, t = 0, visible = true, raf = 0;
    const m = { x: .5, y: .5, tx: .5, ty: .5, v: 0 };

    const resize = () => {
      const r = host.getBoundingClientRect();
      const dpr = Math.min(devicePixelRatio || 1, 2);
      w = r.width; h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const g = ctx.createRadialGradient(m.x * w, m.y * h, 0, m.x * w, m.y * h, Math.max(w, h) * .38);
      g.addColorStop(0, palette.glow[0]);
      g.addColorStop(1, palette.glow[1]);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      palette.ribbons.forEach((r, i) => {
        const base = h * r.y;
        const amp = h * r.amp * (1 + m.v * 2.2);
        const top = [], bot = [];
        for (let x = -20; x <= w + 20; x += 12) {
          const nx = x / w;
          const pull = Math.exp(-Math.pow((nx - m.x) * 2.4, 2)) * (m.y - .5) * h * .22;
          const y = base
            + Math.sin(nx * r.freq * 6.283 + t * r.speed + r.phase) * amp
            + Math.sin(nx * r.freq * 14.4 - t * r.speed * .6 + r.phase * 2) * amp * .45
            + pull;
          const th = h * r.thick * (.75 + .25 * Math.sin(nx * 5 + t * .8 + i));
          top.push([x, y]);
          bot.push([x, y + th]);
        }
        const grad = ctx.createLinearGradient(0, base - amp, 0, base + amp + h * r.thick);
        grad.addColorStop(0, r.c0);
        grad.addColorStop(1, r.c1);
        ctx.beginPath();
        top.forEach(([x, y], k) => (k ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
        for (let k = bot.length - 1; k >= 0; k--) ctx.lineTo(bot[k][0], bot[k][1]);
        ctx.closePath();
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.beginPath();
        top.forEach(([x, y], k) => (k ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
        ctx.strokeStyle = r.line;
        ctx.lineWidth = 1.2;
        ctx.stroke();
      });
    };

    const frame = () => {
      raf = 0;
      if (!visible) return;
      m.x = lerp(m.x, m.tx, .05);
      m.y = lerp(m.y, m.ty, .05);
      const speed = Math.abs(m.tx - m.x) + Math.abs(m.ty - m.y);
      m.v = lerp(m.v, Math.min(speed * 7, 1.2), .08);
      t += .0045 + m.v * .018;
      draw();
      raf = requestAnimationFrame(frame);
    };
    const start = () => { if (!raf && visible) raf = requestAnimationFrame(frame); };

    resize();
    addEventListener('resize', () => { resize(); if (prefersReduced) draw(); });
    if (prefersReduced) { draw(); return; }
    host.addEventListener('pointermove', (e) => {
      const r = host.getBoundingClientRect();
      m.tx = clamp((e.clientX - r.left) / r.width, 0, 1);
      m.ty = clamp((e.clientY - r.top) / r.height, 0, 1);
    }, { passive: true });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) start(); }, { threshold: 0 }).observe(host);
    }
    start();
  }

  /* ---- 3.2 Cursor personalizado ---- */
  function cursor() {
    if (!finePointer || prefersReduced) return;
    const dot = $('#cursor-dot'), ring = $('#cursor-ring'), label = $('#cursor-label');
    if (!dot || !ring) return;
    document.body.classList.add('has-cursor', 'cursor-off');
    let x = -100, y = -100, rx = -100, ry = -100;

    addEventListener('pointermove', (e) => {
      x = e.clientX; y = e.clientY;
      dot.style.transform = `translate3d(${x}px,${y}px,0)`;
      if (rx < 0) { rx = x; ry = y; }
    }, { passive: true });

    const loop = () => {
      rx = lerp(rx, x, .17);
      ry = lerp(ry, y, .17);
      ring.style.transform = `translate3d(${rx}px,${ry}px,0)`;
      requestAnimationFrame(loop);
    };
    loop();

    document.addEventListener('pointerover', (e) => {
      const t = e.target;
      if (!(t instanceof Element)) return;
      document.body.classList.remove('cursor-off');
      const lab = t.closest('[data-cursor]');
      const link = t.closest('a, button, [role="button"]');
      if (lab) label.textContent = lab.dataset.cursor;
      ring.classList.toggle('is-label', !!lab);
      ring.classList.toggle('is-link', !lab && !!link);
      document.body.classList.toggle('cursor-off', !!t.closest('input, textarea, select, iframe'));
    });
    document.documentElement.addEventListener('mouseleave', () => document.body.classList.add('cursor-off'));
    document.documentElement.addEventListener('mouseenter', () => document.body.classList.remove('cursor-off'));
  }

  /* ---- 3.3 Botões magnéticos ---- */
  function magnetic() {
    if (!finePointer || prefersReduced) return;
    $$('.magnetic').forEach((el) => {
      const k = parseFloat(el.dataset.strength || '.32');
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        el.style.transform = `translate3d(${dx * k}px,${dy * k}px,0)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }

  /* ---- 3.4 Cards 3D com brilho que segue o mouse + spotlight ---- */
  function tiltAndSpot() {
    if (!finePointer) return;
    $$('[data-tilt]').forEach((el) => {
      const max = el.classList.contains('featured') ? 3 : 6;
      let raf = 0;
      el.addEventListener('pointermove', (e) => {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          const r = el.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width;
          const py = (e.clientY - r.top) / r.height;
          el.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
          el.style.setProperty('--my', (py * 100).toFixed(1) + '%');
          if (!prefersReduced) el.style.transform = `perspective(1100px) rotateX(${((.5 - py) * max * 2).toFixed(2)}deg) rotateY(${((px - .5) * max * 2).toFixed(2)}deg) translateY(-6px)`;
        });
      });
      el.addEventListener('pointerleave', () => { cancelAnimationFrame(raf); el.style.transform = ''; });
    });
    $$('[data-spot]').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        el.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
  }

  /* ---- 3.5 Faixa em movimento (acelera com a rolagem) ---- */
  function marquee() {
    const track = $('#marquee-track');
    if (!track) return;
    const base = track.innerHTML;
    const setW = track.offsetWidth || 1;
    let guard = 0;
    while (track.offsetWidth < innerWidth + setW * 2 && guard++ < 8) track.innerHTML += base;
    let x = 0, vel = 0, last = scrollY;
    const loop = () => {
      const dy = scrollY - last;
      last = scrollY;
      vel = lerp(vel, dy, .1);
      x -= .7 + vel * .55;
      if (x <= -setW) x += setW;
      if (x > 0) x -= setW;
      track.style.transform = `translate3d(${x}px,0,0)`;
      requestAnimationFrame(loop);
    };
    if (!prefersReduced) loop();
  }

  /* ---- 3.6 Efeitos ligados à rolagem ---- */
  function scrollFx() {
    const header = $('#header'), bar = $('#progress'), waBtn = $('.wa-float');
    const pf = $('#portfolio'), pfWord = $('#pf-word');
    const scrubEl = $('#about-scrub');
    let words = [];
    if (scrubEl) {
      splitWords(scrubEl, 'sw-wrap', 'sw');
      words = $$('.sw', scrubEl);
    }
    let ticking = false;
    const update = () => {
      ticking = false;
      const y = scrollY;
      const max = document.documentElement.scrollHeight - innerHeight;
      if (bar) bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
      header && header.classList.toggle('scrolled', y > 24);
      waBtn && waBtn.classList.toggle('show', y > innerHeight * .7);
      if (pfWord && pf && !prefersReduced) {
        const r = pf.getBoundingClientRect();
        const p = clamp((innerHeight - r.top) / (innerHeight + r.height), 0, 1);
        pfWord.style.transform = `translate3d(${(8 - p * 34).toFixed(2)}%,0,0)`;
      }
      if (words.length) {
        const r = scrubEl.getBoundingClientRect();
        const p = clamp((innerHeight * .88 - r.top) / (r.height + innerHeight * .3), 0, 1);
        const n = Math.round(p * words.length);
        words.forEach((wd, i) => wd.classList.toggle('on', i < n || prefersReduced));
      }
    };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    addEventListener('resize', update);
    update();
  }

  function navigation() {
    const toggle = $('#menu-toggle');
    const setOpen = (open) => {
      document.body.classList.toggle('nav-open', open);
      document.documentElement.classList.toggle('lock', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    };
    toggle && toggle.addEventListener('click', () => setOpen(!document.body.classList.contains('nav-open')));
    $$('#nav-menu a').forEach((a) => a.addEventListener('click', () => setOpen(false)));

    const links = $$('.nav-link');
    if (!('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        links.forEach((l) => l.classList.toggle('active', l.getAttribute('href') === '#' + en.target.id));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['inicio', 'portfolio', 'solucoes', 'sobre', 'contato'].forEach((id) => { const s = document.getElementById(id); s && io.observe(s); });
  }

  /* ---- 3.7 Composição flutuante do hero (parallax + estrela no arco) ---- */
  function heroStage() {
    const hero = $('#inicio'), stage = $('#hero-stage');
    if (!hero || !stage) return;
    const floats = $$('.float', stage);
    const path = $('#arc-path'), star = $('#arc-star');
    const ticket = $('#f-ticket'), status = $('#t-status');
    const labels = ['Novo pedido', 'Em preparo', 'Pronto ✓'];
    let step = 0;
    setInterval(() => {
      step = (step + 1) % 3;
      ticket.dataset.step = step;
      status.textContent = labels[step];
    }, 2600);

    let tx = 0, ty = 0, cx = 0, cy = 0, visible = true;
    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width - .5;
      ty = (e.clientY - r.top) / r.height - .5;
    }, { passive: true });
    hero.addEventListener('pointerleave', () => { tx = 0; ty = 0; });
    if ('IntersectionObserver' in window) new IntersectionObserver(([en]) => { visible = en.isIntersecting; }, { threshold: 0 }).observe(hero);

    const len = path ? path.getTotalLength() : 0;
    const loop = (time) => {
      if (visible && !prefersReduced) {
        cx = lerp(cx, tx, .06);
        cy = lerp(cy, ty, .06);
        floats.forEach((f) => {
          const d = parseFloat(f.dataset.depth || '1');
          f.style.translate = `${(-cx * d * 28).toFixed(2)}px ${(-cy * d * 24 - scrollY * d * .035).toFixed(2)}px`;
        });
        if (path && star) {
          const k = Math.sin(time * .00045) * .5 + .5;
          const pt = path.getPointAtLength(k * len);
          const s = .85 + .3 * Math.sin(time * .004);
          star.setAttribute('transform', `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)}) scale(${s.toFixed(2)})`);
        }
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
    if (prefersReduced && path && star) { const pt = path.getPointAtLength(len * .72); star.setAttribute('transform', `translate(${pt.x} ${pt.y})`); }
  }

  /* ======================================================================
     4. PORTFÓLIO — prévias animadas + filtros
     ====================================================================== */
  function previews() {
    if (prefersReduced) return;

    $$('.pv-history').forEach((hist) => {
      const rows = $$('.pv-order', hist);
      if (!rows.length) return;
      hist.classList.add('anim');
      let n = 0;
      const tick = () => {
        if (n < rows.length) rows[n++].classList.add('on');
        else { n = 0; rows.forEach((r) => r.classList.remove('on')); }
      };
      tick();
      setInterval(tick, 1100);
    });

    $$('.pv-system').forEach((sys, i) => {
      let s = i % 4;
      sys.dataset.step = s;
      setInterval(() => { s = (s + 1) % 4; sys.dataset.step = s; }, 2300);
    });

    $$('.pv-menu, .pv-baskets').forEach((el, i) => {
      let t = i % 3;
      el.dataset.tab = t;
      setInterval(() => { t = (t + 1) % 3; el.dataset.tab = t; }, 2600);
    });
  }

  function filters() {
    const btns = $$('.filter-btn');
    const grid = $('#pf-grid');
    if (!grid) return;
    const cards = $$('.project-card', grid);

    // Aceita uma ou mais categorias separadas por espaço em data-category
    const matchCategory = (card, f) => {
      if (f === 'all') return true;
      const cats = (card.dataset.category || '').trim().split(/\s+/);
      return cats.includes(f);
    };

    // Ajusta a grade automaticamente para nunca sobrar buraco (1, 2, 3, 4, 5+ cards)
    const updateLayout = (f) => {
      const shown = cards.filter((c) => !c.classList.contains('slot') && matchCategory(c, f));
      const hasFeat = shown.some((c) => c.classList.contains('featured'));
      const rest = shown.filter((c) => !c.classList.contains('featured'));

      cards.forEach((c) => c.classList.remove('auto-wide'));
      grid.classList.remove('solo', 'duo', 'trio', 'rest-3');

      if (shown.length === 1) {
        grid.classList.add('solo');
      } else if (shown.length === 2) {
        grid.classList.add('duo');
      } else if (shown.length === 3 && !hasFeat) {
        grid.classList.add('trio');
      } else if (hasFeat && rest.length === 3) {
        grid.classList.add('rest-3');
      } else if (hasFeat && rest.length > 1 && rest.length % 2 === 1) {
        rest[rest.length - 1].classList.add('auto-wide');
      } else if (!hasFeat && shown.length > 3 && shown.length % 2 === 1) {
        shown[shown.length - 1].classList.add('auto-wide');
      }
    };

    btns.forEach((b) => b.addEventListener('click', () => {
      btns.forEach((x) => { x.classList.toggle('active', x === b); x.setAttribute('aria-pressed', String(x === b)); });
      const f = b.dataset.filter;
      cards.forEach((c) => {
        const show = matchCategory(c, f);
        if (show) {
          c.hidden = false;
          requestAnimationFrame(() => requestAnimationFrame(() => c.classList.remove('is-out')));
        } else {
          c.classList.add('is-out');
          setTimeout(() => { if (c.classList.contains('is-out')) c.hidden = true; }, 380);
        }
      });
      updateLayout(f);
    }));

    updateLayout('all');
  }

  /* ======================================================================
     INICIALIZAÇÃO
     ====================================================================== */
  function init() {
    setupWhatsApp();
    const yr = $('#year');
    if (yr) yr.textContent = new Date().getFullYear();

    const title = $('#hero-title');
    if (title) splitWords(title);

    cursor();
    navigation();
    scrollFx();
    aurora($('#aurora-hero'), PALETTE_LIGHT);
    aurora($('#aurora-contact'), PALETTE_DARK);
    heroStage();
    magnetic();
    tiltAndSpot();
    previews();
    filters();
    const mq = () => marquee();
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(mq);

    preloader();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
