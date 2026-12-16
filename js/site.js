/* oriolhuguet.com · movimiento al hacer scroll. Sin dependencias.
   Sin JS todo el contenido se ve: las clases de animación solo existen con <html class="js">. */
(() => {
  const root = document.documentElement;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Aparición de secciones con fundido y subida
  const rv = document.querySelectorAll('[data-rv]');
  if (still || !('IntersectionObserver' in window)) rv.forEach(e => e.classList.add('in'));
  else {
    const io = new IntersectionObserver(es => es.forEach(x => {
      if (x.isIntersecting || x.boundingClientRect.top < 0) { x.target.classList.add('in'); io.unobserve(x.target); }
    }), { rootMargin: '0px 0px -10% 0px' });
    rv.forEach(e => io.observe(e));
  }

  // Contadores
  const fmt = n => n.toLocaleString('es-ES');
  const count = el => {
    const to = +el.dataset.to, pre = el.dataset.pre || '';
    if (still) { el.textContent = pre + fmt(to); return; }
    const t0 = performance.now(), dur = 1200;
    const step = t => {
      const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = pre + fmt(Math.round(to * e));
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const cs = document.querySelectorAll('[data-to]');
  if ('IntersectionObserver' in window) {
    const ic = new IntersectionObserver(es => es.forEach(x => {
      if (x.isIntersecting) { count(x.target); ic.unobserve(x.target); }
    }), { threshold: .6 });
    cs.forEach(e => ic.observe(e));
  }

  // Bloque sticky del problema: se ilumina la frase que está en el centro
  const lines = document.querySelectorAll('.o-problem-list li');
  if (lines.length && 'IntersectionObserver' in window) {
    const il = new IntersectionObserver(es => es.forEach(x => x.target.classList.toggle('on', x.isIntersecting)),
      { rootMargin: '-42% 0px -42% 0px' });
    lines.forEach(l => il.observe(l));
  }

  // Cabecera que se esconde al bajar y vuelve al subir; parallax suave de la foto del hero
  const h = document.querySelector('.o-h'), photo = document.querySelector('.o-hero-photo img');
  let last = scrollY, tick = 0;
  addEventListener('scroll', () => {
    if (tick) return;
    tick = requestAnimationFrame(() => {
      tick = 0;
      const y = scrollY;
      if (h && !h.querySelector('.o-mm[open]')) h.classList.toggle('is-hidden', y > 300 && y > last);
      last = y;
    });
  }, { passive: true });

  // Menú móvil: se cierra al elegir un enlace o con Escape
  const mm = document.querySelector('.o-mm');
  if (mm) {
    mm.addEventListener('click', e => { if (e.target.closest('a')) mm.open = false; });
    addEventListener('keydown', e => { if (e.key === 'Escape' && mm.open) { mm.open = false; mm.querySelector('summary').focus(); } });
  }

  // Formulario de contacto: prepara el email con los datos (sin servidor)
  const f = document.querySelector('[data-contact]');
  if (f) {
    const q = new URLSearchParams(location.search).get('tipo'), sel = f.querySelector('#c-need');
    const map = { charla: 'Charla o formación', club: 'Sesión práctica para mi club', consultoria: 'Consultoría de IA' };
    if (q && map[q] && sel) sel.value = map[q];
    const m = f.querySelector('.o-form-msg'), btn = f.querySelector('[type=submit]');
    if (m && new URLSearchParams(location.search).has('enviado')) m.textContent = 'Mensaje enviado. Te respondo en cuanto pueda.';
    f.addEventListener('submit', async e => {
      e.preventDefault();
      if (!f.reportValidity()) return;
      const d = Object.fromEntries(new FormData(f));
      if (d._honey) return;
      const subject = `[Web] ${d.necesidad} · ${d.organizacion}`;
      const mailto = () => {
        const body = [`Nombre: ${d.nombre}`, `Email: ${d.email}`, `Organización: ${d.organizacion} (${d.tipo})`,
          `Qué necesito: ${d.necesidad}`, `Fecha aproximada: ${d.fecha || '—'}`, '', d.mensaje].join('\n');
        location.href = `mailto:byoriolhuguet@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        if (m) m.textContent = 'No se ha podido enviar desde la web. Se ha abierto tu correo con el mensaje preparado.';
      };
      if (btn) btn.disabled = true;
      if (m) m.textContent = 'Enviando…';
      try {
        const r = await fetch('https://formsubmit.co/ajax/byoriolhuguet@gmail.com', {
          method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ _subject: subject, _template: 'table', _replyto: d.email, Nombre: d.nombre, Email: d.email,
            Organización: d.organizacion, Tipo: d.tipo, Necesidad: d.necesidad, Fecha: d.fecha || '—', Mensaje: d.mensaje, Página: location.pathname })
        });
        const j = await r.json().catch(() => ({}));
        if (!r.ok || String(j.success) === 'false') throw 0;
        f.reset();
        if (m) m.textContent = '¡Gracias! Mensaje enviado. Te respondo en cuanto pueda.';
      } catch (_) { mailto(); }
      finally { if (btn) btn.disabled = false; }
    });
  }

  // Cursor: un punto que sigue al ratón y una estela difuminada que llega con retraso
  if (!still && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const root = document.documentElement;
    const dot = document.createElement('div'), glow = document.createElement('div');
    dot.className = 'o-cur'; glow.className = 'o-cur-glow';
    dot.setAttribute('aria-hidden', 'true'); glow.setAttribute('aria-hidden', 'true');
    document.body.append(glow, dot); root.classList.add('has-cursor');
    let mx = -200, my = -200, gx = mx, gy = my, run = 0;
    const loop = () => {
      gx += (mx - gx) * .12; gy += (my - gy) * .12;
      dot.style.transform = `translate3d(${mx}px,${my}px,0)`;
      glow.style.transform = `translate3d(${gx}px,${gy}px,0)`;
      run = Math.abs(mx - gx) + Math.abs(my - gy) > .3 ? requestAnimationFrame(loop) : 0;
    };
    addEventListener('pointermove', e => {
      if (e.pointerType === 'touch') return;
      mx = e.clientX; my = e.clientY; root.classList.add('is-cur');
      const t = e.target instanceof Element ? e.target : null;
      root.classList.toggle('is-hover', !!(t && t.closest('a,button,summary,label,[tabindex]')));
      root.classList.toggle('on-dark', !!(t && t.closest('.o-work,.o-end,.o-nl,.o-foot,.o-quote,.o-problem-end,.o-proof-box,.o-acc-i.on,.nl-pop-card,.o-pj-media')));
      if (!run) run = requestAnimationFrame(loop);
    }, { passive: true });
    addEventListener('mouseout', e => { if (!e.relatedTarget) root.classList.remove('is-cur'); });
  }

  // Botones: el texto rueda hacia arriba al pasar el ratón (relleno curvo en CSS)
  document.querySelectorAll('.o-btn').forEach(b => {
    const t = [...b.childNodes].find(n => n.nodeType === 3 && n.textContent.trim());
    if (!t) return;
    const txt = t.textContent.trim(), r = document.createElement('span');
    r.className = 'o-roll';
    r.innerHTML = '<span></span><span aria-hidden="true"></span>';
    r.firstChild.textContent = txt; r.lastChild.textContent = txt;
    t.replaceWith(r, ' ');
  });

  // Tarjetas de servicios: se despliegan poco a poco siguiendo el scroll y se quedan abiertas
  const acc = [...document.querySelectorAll('[data-acc] .o-acc-i')];
  if (acc.length && !still) {
    const st = acc.map(el => ({ el, body: el.querySelector('.o-acc-b'), p: 0 }));
    const measure = () => st.forEach(c => c.el.style.setProperty('--bh', (c.body.firstElementChild.scrollHeight + 24) + 'px'));
    const ease = t => t * t * (3 - 2 * t);
    let rq = 0;
    const update = () => {
      rq = 0;
      const vh = innerHeight;
      st.forEach(c => {
        if (c.p >= 1) return;
        const top = c.el.getBoundingClientRect().top;
        const raw = Math.min(1, Math.max(0, (vh * .92 - top) / (vh * .5)));
        const p = Math.max(c.p, ease(raw));
        if (p !== c.p) { c.p = p; c.el.style.setProperty('--p', p.toFixed(3)); c.el.classList.toggle('on', p > .5); c.el.classList.toggle('full', p > .995); }
      });
    };
    measure(); update();
    addEventListener('load', () => { measure(); update(); });
    addEventListener('scroll', () => { if (!rq) rq = requestAnimationFrame(update); }, { passive: true });
    addEventListener('resize', () => { measure(); update(); });
  } else acc.forEach(a => a.classList.add('on'));

})();
