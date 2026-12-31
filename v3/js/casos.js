/* Proyectos: carrusel sin fin. Se arrastra, se mueve con flechas y se para en cuanto alguien lo toca. */
(function () {
  'use strict';
  var d = document, w = window, caja = d.getElementById('carro'); if (!caja) return;
  var via = d.getElementById('carro-via'), pie = d.getElementById('carro-pie'), quieto = w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var base = [].slice.call(via.children), N = base.length, VUELTAS = 5, i, dx = 0;
  for (i = 0; i < N * (VUELTAS - 1); i++) { var c = base[i % N].cloneNode(true); c.setAttribute('aria-hidden', 'true'); if (i < N * 2) via.insertBefore(c, base[0]); else via.append(c); }
  var L = [].slice.call(via.children), ci = N * 2; caja.classList.add('vivo');
  function boton(t, et, f) { var b = d.createElement('button'); b.type = 'button'; b.innerHTML = t; b.setAttribute('aria-label', et); b.addEventListener('click', f); return b; }
  var fl = function (r) { return '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="' + (r ? 'M2 7h10M8 3l4 4-4 4' : 'M12 7H2M6 3 2 7l4 4') + '"/></svg>'; };
  var puntos = d.createElement('div'); puntos.className = 'carro__puntos'; base.forEach(function (b, k) { puntos.append(boton('', 'Ver ' + b.dataset.n, function () { para(); vuelve(); ci = N * 2 + k; pon(true); })); });
  pie.append(boton(fl(0), 'Proyecto anterior', function () { para(); mueve(-1); }), puntos, boton(fl(1), 'Proyecto siguiente', function () { para(); mueve(1); }));
  function pon(anima) {
    var a = L[0].offsetWidth, g = parseFloat(getComputedStyle(via).columnGap) || 0; via.classList.toggle('anima', !!anima && !quieto);
    via.style.transform = 'translate3d(' + (caja.clientWidth / 2 - ci * (a + g) - a / 2 + dx) + 'px,0,0)';
    L.forEach(function (l, k) { var on = k === ci; l.classList.toggle('on', on); l.setAttribute('aria-hidden', String(!on)); l.querySelector('.lam__ver').tabIndex = on ? 0 : -1; });
    [].forEach.call(puntos.children, function (b, k) { if (k === ci % N) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
  }
  function vuelve() { var c = N * 2 + ci % N; if (c === ci) return; via.classList.add('salto'); ci = c; pon(false); void via.offsetWidth; via.classList.remove('salto'); } // salta a la copia del centro sin que se note
  function mueve(s) { vuelve(); ci += s; pon(true); }
  var reloj = 0, ve = false, encima = false, tocado = false; function para() { tocado = true; clearInterval(reloj); }
  if (!quieto) { new IntersectionObserver(function (e) { ve = e[0].isIntersecting; }, { threshold: .4 }).observe(caja); reloj = setInterval(function () { if (ve && !encima && !tocado && !d.hidden) mueve(1); }, 4600); }
  caja.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') encima = true; }); caja.addEventListener('pointerleave', function () { encima = false; }); caja.addEventListener('focusin', para);
  caja.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') { para(); mueve(1); } if (e.key === 'ArrowLeft') { para(); mueve(-1); } });
  // arrastre con ratón o dedo; un toque sobre una lámina de los lados la trae al centro
  var x0 = null, y0 = 0, movido = false;
  via.addEventListener('dragstart', function (e) { e.preventDefault(); });
  via.addEventListener('pointerdown', function (e) { if (e.button) return; x0 = e.clientX; y0 = e.clientY; movido = false; });
  w.addEventListener('pointermove', function (e) {
    if (x0 === null) return; var m = e.clientX - x0; if (!movido) { if (Math.abs(e.clientY - y0) > 8 && Math.abs(e.clientY - y0) > Math.abs(m)) { x0 = null; return; } if (Math.abs(m) < 8) return; movido = true; para(); vuelve(); via.classList.add('mano'); }
    dx = m; pon(false);
  }, { passive: true });
  function suelta() { if (x0 === null) return; x0 = null; via.classList.remove('mano'); if (!movido) return; var a = L[0].offsetWidth, s = dx < -a * .12 ? 1 : dx > a * .12 ? -1 : 0; dx = 0; ci += s; pon(true); }
  w.addEventListener('pointerup', suelta); w.addEventListener('pointercancel', suelta);
  via.addEventListener('click', function (e) { if (movido) { e.preventDefault(); movido = false; return; } var l = e.target.closest('.lam'); if (l && !l.classList.contains('on')) { e.preventDefault(); para(); ci = L.indexOf(l); pon(true); } });
  w.addEventListener('resize', function () { pon(false); }); if (d.fonts && d.fonts.ready) d.fonts.ready.then(function () { pon(false); }); pon(false);
})();
