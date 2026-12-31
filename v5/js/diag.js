/* Autodiagnóstico: ocho situaciones y cuatro hilos que se enredan según lo que se contesta.
   Todo ocurre en el navegador. El resultado solo se añade a la reserva si la persona pulsa ese botón. */
(function () {
  'use strict';
  var d = document, w = window, raiz = d.getElementById('diag'); if (!raiz) return;
  var D = JSON.parse(d.getElementById('diag-datos').textContent), P = D.preguntas, H = D.hilos, ID = Object.keys(H), caja = d.getElementById('diag-caja'), R = raiz.dataset.raiz, resp = [], quieto = w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function el(t, c, x) { var e = d.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function puntos() { var s = {}; ID.forEach(function (k) { s[k] = 0; }); resp.forEach(function (v, i) { s[P[i].h] += v; }); return s; }
  var nivel = function (n) { return n > 3 ? 'Aquí hay nudo' : n > 1 ? 'Se nota' : 'En orden'; };
  function cambia(nodos, enfoca) { caja.textContent = ''; nodos.forEach(function (n) { caja.append(n); }); if (!quieto && caja.animate) caja.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.19, 1, .22, 1)' }); if (enfoca) caja.focus({ preventScroll: true }); }
  function mapa(fin) { var s = puntos(); [].forEach.call(raiz.querySelectorAll('.diag__mapa li'), function (l) { var n = s[l.dataset.h]; l.lastChild.textContent = fin ? nivel(n) : ''; l.classList.toggle('mal', fin && n > 3); }); ID.forEach(function (k, i) { meta[i] = s[k] / 6; }); ver(); }

  function pregunta(enfoca) {
    var i = resp.length, p = P[i], c = el('p', 'diag__paso'), ops = el('div', 'diag__ops'), h = el('h' + raiz.dataset.h, '', p.p); c.append(el('span', '', p.t), el('span', '', (i + 1) + ' de ' + P.length));
    p.o.forEach(function (t, v) { var b = el('button', '', t); b.type = 'button'; b.addEventListener('click', function () { b.setAttribute('aria-pressed', 'true'); resp.push(v); mapa(false); setTimeout(function () { if (resp.length < P.length) pregunta(true); else resultado(); }, quieto ? 0 : 420); [].forEach.call(ops.children, function (x) { x.disabled = true; }); }); ops.append(b); });
    var n = [c, h, ops]; if (i) { var a = el('button', 'diag__atras', 'Volver a la anterior'); a.type = 'button'; a.addEventListener('click', function () { resp.pop(); mapa(false); pregunta(true); }); n.push(a); }
    caja.style.setProperty('--va', i / P.length); cambia(n, enfoca);
  }
  function resultado() {
    var s = puntos(), max = Math.max.apply(null, ID.map(function (k) { return s[k]; })), top = ID.filter(function (k) { return s[k] === max; }), n = [], c = el('p', 'diag__paso'), h, txt;
    caja.style.setProperty('--va', 1); mapa(true); c.append(el('span', '', 'Tu resultado')); n.push(c);
    if (max < 2) { h = 'No se ve un nudo claro'; txt = 'En estas ocho situaciones tu empresa va ordenada. Si aun así hay algo que te quita el sueño, este cuestionario no lo ha recogido.'; top = []; }
    else if (top.length > 2) { h = 'Hay varios hilos enredados a la vez'; txt = 'Cuando todo tira al mismo tiempo suele haber un hilo del que cuelgan los demás. Encontrarlo es la primera fase de nuestro método.'; top = []; }
    else { h = top.map(function (k) { return H[k].nombre; }).join('. Y además: ').replace(/: (.)/, function (m, x) { return ': ' + x.toLowerCase(); }); txt = H[top[0]].lee; }
    n.push(el('h' + raiz.dataset.h, '', h), el('p', 'diag__lee', txt));
    top.forEach(function (k) { var p = el('p', 'diag__mira'); p.append(el('strong', '', top.length > 1 ? H[k].corto + '. ' : 'Por dónde empezar. '), H[k].mira + ' '); var a = el('a', '', 'Leer: ' + H[k].titulo); a.href = R + 'blog/' + H[k].guia + '/'; p.append(a); n.push(p); });
    var pie = el('div', 'diag__pie'), b = el('a', 'boton'), otra = el('button', 'diag__atras', 'Empezar de nuevo'); b.href = R + '#reserva'; b.append(el('span', '', 'Reservar con este resultado'));
    var nota = 'Resultado del autodiagnóstico: ' + ID.map(function (k) { return H[k].corto + ' ' + s[k] + '/6'; }).join(', ') + '.\n';
    b.addEventListener('click', function (e) { var m = d.querySelector('#reserva textarea[name=mensaje]'); if (m) { if (m.value.indexOf('Resultado del auto') < 0) m.value = nota + m.value; if (!R) { e.preventDefault(); d.getElementById('reserva').scrollIntoView({ behavior: quieto ? 'auto' : 'smooth' }); } } else try { sessionStorage.setItem('nudo', nota); } catch (x) { /* sin almacenamiento, se reserva igual */ } });
    otra.type = 'button'; otra.addEventListener('click', function () { resp = []; mapa(false); pregunta(true); }); pie.append(b, otra); n.push(pie, el('p', 'diag__nota', 'Es una lectura de ocho respuestas, no una auditoría.')); cambia(n, true);
  }

  /* Los cuatro hilos: rectos si todo va en orden, con nudo si no */
  var lz = raiz.querySelector('canvas'), g = lz.getContext('2d'), W = 0, A = 0, z = 1, N = 9, meta = [0, 0, 0, 0], va = [0, 0, 0, 0], az = [], corre = false, visible = false;
  (function () { var s = 7; for (var i = 0; i < N * 4 * 4; i++) { s = s * 16807 % 2147483647; az.push(s / 2147483647); } })();
  function mide() { z = Math.min(2, w.devicePixelRatio || 1); W = lz.clientWidth; A = lz.clientHeight; lz.width = W * z; lz.height = A * z; }
  function pinta(t) {
    if (!W) mide(); g.setTransform(z, 0, 0, z, 0, 0); g.clearRect(0, 0, W, A); var f = A / 4, m = Math.max.apply(null, va);
    for (var k = 0; k < 4; k++) for (var i = 0; i < N; i++) {
      var q = (k * N + i) * 4, v = va[k], y0 = f * (k + .72), cx = W * (.60 + (az[k * 4] - .5) * .12), an = W * (.07 + .10 * v), r = f * .40 * v; g.beginPath();
      for (var s = 0; s <= 1.0001; s += 1 / 150) {
        var x = s * W, e = Math.exp(-Math.pow((x - cx) / an, 2)), a = (x - cx) / an * (3.5 + az[q] * 5) + az[q + 1] * 6.28 + t * .12;
        var X = x + e * r * 1.5 * Math.sin(a), Y = y0 + (i - N / 2) * 2.6 * (1 - e * v * .4) + e * r * Math.cos(a * (.7 + az[q + 2] * .6) + az[q + 3] * 6.28); if (s) g.lineTo(X, Y); else g.moveTo(X, Y);
      }
      var rojo = v > .34 && v > m - .02 && i % 3 === 1; g.strokeStyle = rojo ? '#ff1a00' : '#141414'; g.globalAlpha = rojo ? 1 : .72; g.lineWidth = rojo ? 1.4 : .9; g.stroke();
    }
  }
  function bucle(t) { var mueve = false; for (var k = 0; k < 4; k++) { va[k] += (meta[k] - va[k]) * .06; if (va[k] > .02) mueve = true; } pinta(t / 1000); if (visible && (mueve || meta.some(function (x, k) { return Math.abs(x - va[k]) > .002; }))) requestAnimationFrame(bucle); else corre = false; }
  function ver() { if (quieto) { va = meta.slice(); pinta(1); } else if (!corre && visible) { corre = true; requestAnimationFrame(bucle); } }
  new IntersectionObserver(function (e) { visible = e[0].isIntersecting; if (visible) ver(); }).observe(lz); w.addEventListener('resize', function () { mide(); pinta(1); }); mide(); pinta(1); pregunta(false);
})();
