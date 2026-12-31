/* Proyectos. Pantallas (.maq): se montan al quedar delante y cuentan sus cifras.
   Carrusel sin fin en perspectiva, con los hilos entrando enredados por la izquierda y saliendo en orden. */
(function () {
  'use strict';
  var d = document, w = window, quieto = w.matchMedia('(prefers-reduced-motion: reduce)').matches, raton = w.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var tope = function (x, a, b) { return Math.max(a, Math.min(b, x)); };

  /* Pantallas */
  function cuenta(n) {
    var fin = parseFloat(n.dataset.n), dec = (n.dataset.n.split('.')[1] || '').length, t0 = performance.now(), yo = n.turno = (n.turno || 0) + 1, f = function (v) { return v.toLocaleString('es-ES', { minimumFractionDigits: dec, maximumFractionDigits: dec }); };
    (function v(t) { if (n.turno !== yo) return; var q = tope((t - t0 - 250) / 1300, 0, 1); n.textContent = f(fin * (1 - Math.pow(1 - q, 4))); if (q < 1) requestAnimationFrame(v); })(t0);
  }
  function enciende(m) { if (!m || quieto) return; m.classList.remove('viva'); void m.offsetWidth; m.classList.add('viva'); m.querySelectorAll('[data-n]').forEach(cuenta); }
  function apaga(m) { if (m) m.classList.remove('viva'); }
  var sola = d.querySelector('.proyecto__img .maq'); if (sola) new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { o.disconnect(); enciende(sola); } }, { threshold: .35 }).observe(sola.parentNode);
  d.querySelectorAll('.otro').forEach(function (a) { var m = a.querySelector('.maq'); a.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') enciende(m); }); a.addEventListener('pointerleave', function () { apaga(m); }); });
  // la pantalla se inclina hacia el cursor
  function inclina(zona, cual) {
    if (!raton || quieto) return;
    zona.addEventListener('pointermove', function (e) { var c = cual(); if (!c) return; var r = zona.getBoundingClientRect(); c.style.setProperty('--ry', (((e.clientX - r.left) / r.width - .5) * 11).toFixed(2) + 'deg'); c.style.setProperty('--rx', ((.5 - (e.clientY - r.top) / r.height) * 7).toFixed(2) + 'deg'); }, { passive: true });
    zona.addEventListener('pointerleave', function () { var c = cual(); if (c) { c.style.setProperty('--ry', '0deg'); c.style.setProperty('--rx', '0deg'); } });
  }
  var pi = d.querySelector('.proyecto__img'); if (pi) inclina(pi, function () { return pi; });

  /* Carrusel */
  var caja = d.getElementById('carro'); if (!caja) return;
  var via = d.getElementById('carro-via'), pie = d.getElementById('carro-pie'), TURNO = 6200;
  var base = [].slice.call(via.children), N = base.length, VUELTAS = 5, i, dx = 0, delante = null;
  for (i = 0; i < N * (VUELTAS - 1); i++) { var c = base[i % N].cloneNode(true); c.setAttribute('aria-hidden', 'true'); if (i < N * 2) via.insertBefore(c, base[0]); else via.append(c); }
  var L = [].slice.call(via.children), ci = N * 2; caja.classList.add('vivo'); caja.style.setProperty('--turno', TURNO + 'ms');
  function boton(t, et, f) { var b = d.createElement('button'); b.type = 'button'; b.innerHTML = t; if (et) b.setAttribute('aria-label', et); b.addEventListener('click', f); return b; }
  var fl = function (r) { return '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="' + (r ? 'M2 7h10M8 3l4 4-4 4' : 'M12 7H2M6 3 2 7l4 4') + '"/></svg>'; };
  var puntos = d.createElement('div'); puntos.className = 'carro__puntos';
  base.forEach(function (b, k) { var t = boton('<span aria-hidden="true"><i>0' + (k + 1) + '</i></span><u aria-hidden="true"></u>', 'Ver ' + b.dataset.n, function () { para(); vuelve(); ci = N * 2 + k; pon(true); }); t.firstChild.append(' ' + b.dataset.n); puntos.append(t); });
  pie.append(boton(fl(0), 'Proyecto anterior', function () { para(); mueve(-1); }), puntos, boton(fl(1), 'Proyecto siguiente', function () { para(); mueve(1); }));
  function pon(anima) {
    var a = L[0].offsetWidth, g = parseFloat(getComputedStyle(via).columnGap) || 0, fr = dx / (a + g); via.classList.toggle('anima', !!anima && !quieto);
    via.style.transform = 'translate3d(' + (caja.clientWidth / 2 - ci * (a + g) - a / 2 + dx) + 'px,0,0)';
    L.forEach(function (l, k) { var on = k === ci, q = tope(k - ci + fr, -1.6, 1.6); l.style.setProperty('--d', q.toFixed(3)); l.style.setProperty('--a', Math.abs(q).toFixed(3)); l.classList.toggle('on', on); l.setAttribute('aria-hidden', String(!on)); l.querySelector('.lam__ver').tabIndex = on ? 0 : -1; });
    [].forEach.call(puntos.children, function (b, k) { if (k === ci % N) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    if (anima && delante !== L[ci]) { if (delante) apaga(delante.querySelector('.maq')); delante = L[ci]; if (ve) enciende(delante.querySelector('.maq')); golpe = 1; reinicia(); }
  }
  function vuelve() { var n = N * 2 + ci % N; if (n === ci) return; via.classList.add('salto'); ci = n; pon(false); void via.offsetWidth; via.classList.remove('salto'); } // salta a la copia del centro sin que se note
  function mueve(s) { vuelve(); ci += s; pon(true); }
  var reloj = 0, ve = false, encima = false, tocado = false, golpe = 0;
  function para() { tocado = true; clearTimeout(reloj); pie.classList.remove('corre'); }
  function reinicia() { clearTimeout(reloj); pie.classList.remove('corre'); if (tocado || quieto || !ve || encima || d.hidden) return; void pie.offsetWidth; pie.classList.add('corre'); reloj = setTimeout(function () { mueve(1); }, TURNO); }
  new IntersectionObserver(function (e) { var antes = ve; ve = e[0].isIntersecting; if (ve && !antes) { delante = L[ci]; enciende(delante.querySelector('.maq')); } reinicia(); if (ve) requestAnimationFrame(fluye); }, { threshold: .3 }).observe(caja);
  caja.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { encima = true; reinicia(); } }); caja.addEventListener('pointerleave', function () { encima = false; reinicia(); }); caja.addEventListener('focusin', para); d.addEventListener('visibilitychange', reinicia);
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
  inclina(caja, function () { return L[ci]; });

  /* Hilos que cruzan por detrás: a la izquierda, enredo; a la derecha, líneas en orden con datos viajando */
  var lz = d.getElementById('carro-flujo'), g = lz.getContext('2d'), W = 0, H = 0, z = 1, hs = [], datos = [], px = -999, py = 0;
  (function () { var s = 9, r = function () { s = s * 16807 % 2147483647; return s / 2147483647; }, n = w.innerWidth < 761 ? 30 : 58, k; for (k = 0; k < n; k++) hs.push({ u: (k + .5) / n, a: r() * 6.28, b: r() * 6.28, c: .7 + r() * .9, e: .6 + r() * 1.3, r: k % 9 === 4, o: .35 + r() * .45 }); for (k = 0; k < n * .5; k++) datos.push({ h: Math.floor(r() * n), x: r(), v: .05 + r() * .09, l: 6 + r() * 16 }); })();
  function mide() { z = Math.min(2, w.devicePixelRatio || 1); W = lz.clientWidth; H = lz.clientHeight; lz.width = W * z; lz.height = H * z; }
  function alto(h, x, t) {
    var q = tope((x / W - .16) / .5, 0, 1); q = q * q * (3 - 2 * q);
    var lio = H * (.5 + Math.sin(x * .0052 * h.c + h.a + t * .28) * .30 + Math.sin(x * .0118 * h.e + h.b - t * .22) * .13), orden = H * (.06 + h.u * .88) + Math.sin(x * .004 + t * .7 + h.u * 3) * 3;
    var y = lio + (orden - lio) * q + Math.sin(x * .012 - t * 9 + h.u * 5) * golpe * 22 * Math.sin(Math.PI * x / W), ex = x - px, ey = y - py; return y + (ey < 0 ? -1 : 1) * Math.exp(-ex * ex / 9000 - ey * ey / 2600) * 20;
  }
  function dibuja(t) {
    if (!W) mide(); g.setTransform(z, 0, 0, z, 0, 0); g.clearRect(0, 0, W, H); var paso = W < 761 ? 16 : 24;
    hs.forEach(function (h) { g.beginPath(); for (var x = -paso; x <= W + paso; x += paso) { var y = alto(h, x, t); if (x < 0) g.moveTo(x, y); else g.lineTo(x, y); } g.strokeStyle = h.r ? '#ff1a00' : '#141414'; g.globalAlpha = h.r ? .85 : h.o; g.lineWidth = h.r ? 1.3 : .9; g.stroke(); });
    datos.forEach(function (p, k) { var x = ((p.x + t * p.v) % 1.1 - .05) * W, h = hs[p.h]; g.globalAlpha = 1; g.strokeStyle = k % 3 ? '#141414' : '#ff1a00'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, alto(h, x, t)); g.lineTo(x + p.l, alto(h, x + p.l, t)); g.stroke(); }); g.globalAlpha = 1;
  }
  function fluye(t) { if (quieto) { dibuja(4); return; } if (!ve) return; golpe *= .955; dibuja(t / 1000); requestAnimationFrame(fluye); }
  if (raton) { caja.addEventListener('pointermove', function (e) { var r = lz.getBoundingClientRect(); px = e.clientX - r.left; py = e.clientY - r.top; }, { passive: true }); caja.addEventListener('pointerleave', function () { px = -999; }); }
  var an = w.innerWidth, re = function () { mide(); pon(false); if (quieto) dibuja(4); };
  w.addEventListener('resize', function () { if (w.innerWidth !== an) { an = w.innerWidth; re(); } }); if (d.fonts && d.fonts.ready) d.fonts.ready.then(re); re();
})();
