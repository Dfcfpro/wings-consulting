/* Botones: al pasar por encima, los hilos salen del cursor y lo rellenan; las letras giran y el botón se deja arrastrar un poco.
   Vale para cualquier .boton. En los botones pequeños (GOTA) el color se abre desde donde entra el cursor. */
(function () {
  'use strict';
  var d = document, w = window, GOTA = '.chat__op, .agenda__dias button, .agenda__horas button, .agenda__cab button, .carro__pie > button, .redes a, .calc__b';
  var quieto = w.matchMedia('(prefers-reduced-motion: reduce)').matches, raton = w.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (quieto) return; d.documentElement.classList.add('hilado');
  var tope = function (x, a, b) { return Math.max(a, Math.min(b, x)); }, suave = function (x) { x = tope(x, 0, 1); return x * x * (3 - 2 * x); };

  // cada letra lleva debajo una copia; el lector de pantalla recibe el texto entero
  function letras(s) {
    if (s.classList.contains('rueda')) return; var t = s.textContent, k = 0; s.classList.add('rueda'); s.textContent = '';
    var o = d.createElement('span'), v = d.createElement('span'); o.className = 'oculto'; o.textContent = t; v.setAttribute('aria-hidden', 'true');
    t.split(' ').forEach(function (p, i) { if (i) v.append(' '); var n = d.createElement('i'); p.split('').forEach(function (c) { var b = d.createElement('b'); b.textContent = c; b.setAttribute('data-c', c); b.style.setProperty('--k', k++); n.append(b); }); v.append(n); }); s.append(o, v);
  }
  d.querySelectorAll('.boton > span:first-child, .cta > span').forEach(letras);

  var E = new WeakMap();
  function estado(b) {
    var o = E.get(b); if (o) return o; var c = d.createElement('canvas'); c.className = 'boton__hilos'; c.setAttribute('aria-hidden', 'true'); b.prepend(c);
    o = { b: b, c: c, g: c.getContext('2d'), p: 0, va: 0, x0: 0, y0: 0, mx: -999, my: 0, corre: false, mv: 0, az: [] }; for (var i = 0; i < 60; i++) o.az.push(Math.random()); E.set(b, o); return o;
  }
  function pinta(o, t) {
    var g = o.g, W = o.W, H = o.H, n = Math.max(8, Math.round(H / 4.2)), paso = H / n; g.setTransform(o.z, 0, 0, o.z, 0, 0); g.clearRect(0, 0, W, H); g.strokeStyle = o.color; g.lineCap = 'round';
    for (var i = 0; i < n; i++) {
      var y = (i + .5) * paso, dl = Math.abs(y - o.y0) / H * .34 + o.az[i] * .26, q = suave(o.p * 1.6 - dl); if (q <= 0) continue;
      var a = o.x0 * (1 - q) - 3, b = o.x0 + (W + 3 - o.x0) * q, grueso = suave((q - .45) / .55), amp = (1 - q) * paso * 2.4 + .3;
      g.lineWidth = 1 + (paso * 1.55 - 1) * grueso; g.beginPath();
      for (var x = a; ; x = Math.min(b, x + 9)) { var dx = x - o.mx, dy = y - o.my, f = Math.exp(-dx * dx / 1500 - dy * dy / 170), Y = y + Math.sin(x * .04 + i * 1.7 + t * 6) * amp + (dy < 0 ? -1 : 1) * f * paso * .8 * o.mv; if (x === a) g.moveTo(x, Y); else g.lineTo(x, Y); if (x >= b) break; }
      g.stroke();
    }
  }
  function bucle(o) {
    var antes = performance.now(); o.corre = true;
    requestAnimationFrame(function v(t) {
      var dt = Math.min(.05, (t - antes) / 1000); antes = t; o.p = tope(o.p + (o.va ? dt / .62 : -dt / .42), 0, 1); o.mv *= .9; pinta(o, t / 1000);
      if (o.va ? o.p < 1 || o.mv > .02 : o.p > 0) /* los hilos se apartan solo mientras el ratón se mueve; quietos, se cierran y no gastan */ requestAnimationFrame(v); else o.corre = false;
    });
  }
  function entra(b, x, y) {
    var o = estado(b), r = b.getBoundingClientRect(); o.W = b.offsetWidth; o.H = b.offsetHeight; o.z = Math.min(2, w.devicePixelRatio || 1); o.c.width = o.W * o.z; o.c.height = o.H * o.z; o.color = getComputedStyle(b).getPropertyValue('--bf').trim() || '#141414';
    o.x0 = x == null ? 0 : tope(x - r.left, 0, o.W); o.y0 = y == null ? o.H / 2 : tope(y - r.top, 0, o.H); o.va = 1; b.classList.add('encima'); if (!o.corre) bucle(o);
  }
  function sale(b, x) { var o = E.get(b); b.classList.remove('encima'); b.style.setProperty('--tx', '0px'); b.style.setProperty('--ty', '0px'); if (!o) return; if (x != null) o.x0 = tope(x - b.getBoundingClientRect().left, 0, o.W); o.mx = -999; o.va = 0; if (!o.corre && o.p) bucle(o); }
  function gota(b, e) { var r = b.getBoundingClientRect(); b.style.setProperty('--gx', (e.clientX - r.left).toFixed(0) + 'px'); b.style.setProperty('--gy', (e.clientY - r.top).toFixed(0) + 'px'); }
  var de = function (e, s) { return e.target.closest ? e.target.closest(s) : null; };
  if (raton) {
    d.addEventListener('pointerover', function (e) { var b = de(e, '.boton'); if (b && !b.contains(e.relatedTarget)) entra(b, e.clientX, e.clientY); b = de(e, GOTA); if (b && !b.contains(e.relatedTarget)) gota(b, e); });
    d.addEventListener('pointerout', function (e) { var b = de(e, '.boton'); if (b && !b.contains(e.relatedTarget)) sale(b, e.clientX); b = de(e, GOTA); if (b && !b.contains(e.relatedTarget)) gota(b, e); });
    d.addEventListener('pointermove', function (e) {
      var b = de(e, '.boton'), o = b && E.get(b); if (!o) return; var r = b.getBoundingClientRect(); o.mx = e.clientX - r.left; o.my = e.clientY - r.top; o.mv = 1; if (!o.corre && o.va) bucle(o);
      b.style.setProperty('--tx', ((o.mx / r.width - .5) * 14).toFixed(1) + 'px'); b.style.setProperty('--ty', ((o.my / r.height - .5) * 10).toFixed(1) + 'px');
    }, { passive: true });
  }
  // con el teclado, lo mismo desde la izquierda
  d.addEventListener('focusin', function (e) { var b = de(e, '.boton'); if (b && b.matches(':focus-visible')) entra(b); });
  d.addEventListener('focusout', function (e) { var b = de(e, '.boton'); if (b && !b.matches(':hover')) sale(b); });
})();
