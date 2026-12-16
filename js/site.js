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
      if (photo && !still && y < innerHeight * 1.2) photo.style.transform = `translate3d(0,${(y * .06).toFixed(1)}px,0)`;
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
    f.addEventListener('submit', e => {
      e.preventDefault();
      if (!f.reportValidity()) return;
      const d = Object.fromEntries(new FormData(f));
      const subject = `[Web] ${d.necesidad} · ${d.organizacion}`;
      const body = [`Nombre: ${d.nombre}`, `Email: ${d.email}`, `Organización: ${d.organizacion} (${d.tipo})`,
        `Qué necesito: ${d.necesidad}`, `Fecha aproximada: ${d.fecha || '—'}`, '', d.mensaje].join('\n');
      location.href = `mailto:byoriolhuguet@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      const m = f.querySelector('.o-form-msg');
      if (m) m.textContent = 'Se ha abierto tu correo con el mensaje preparado. Solo falta darle a enviar.';
    });
  }
})();
