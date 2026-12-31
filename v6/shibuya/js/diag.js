/* Autodiagnóstico: ocho situaciones y un mapa de cuatro zonas que se va llenando según lo que se contesta.
   Todo ocurre en el navegador. El resultado solo se añade a la reserva si la persona pulsa ese botón. */
(function () {
  'use strict';
  var d = document, w = window, raiz = d.getElementById('diag'); if (!raiz) return;
  var D = JSON.parse(d.getElementById('diag-datos').textContent), P = D.preguntas, H = D.hilos, T = D.textos, ID = Object.keys(H), R = raiz.dataset.raiz, HN = 'h' + raiz.dataset.h, resp = [], quieto = w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s) { return raiz.querySelector(s); }, cuerpo = d.getElementById('diag-cuerpo'), num = $('.diag__n'), tit = $('.diag__t'), barra = $('.diag__barra').children, zonas = raiz.querySelectorAll('.diag__mapa li'), pasos = raiz.querySelectorAll('.diag__lista button');
  function el(t, c, x) { var e = d.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function boton(c, x, f) { var b = el('button', c, x); b.type = 'button'; b.addEventListener('click', f); return b; }
  function puntos() { var s = {}; ID.forEach(function (k) { s[k] = 0; }); resp.forEach(function (v, i) { s[P[i].h] += v; }); return s; }
  function nivel(n) { return n > 3 ? T.alto : n > 1 ? 'Se nota' : 'En orden'; }
  function cuantas() { return resp.filter(function (v) { return v != null; }).length; }

  // cabecera, barra de avance, lista de situaciones y mapa: lo que rodea a la pregunta
  function marco(i) {
    var fin = i === P.length, s = puntos();
    num.textContent = fin ? 'Resultado' : 'Situación ' + (i + 1) + ' / ' + P.length; tit.textContent = fin ? '' : P[i].t; raiz.classList.toggle('fin', fin);
    [].forEach.call(barra, function (b, k) { b.className = k === i ? 'va' : resp[k] != null ? 'ya' : ''; });
    [].forEach.call(pasos, function (b, k) { b.disabled = k > cuantas(); if (k === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
    [].forEach.call(zonas, function (l) { var n = s[l.dataset.h]; l.style.setProperty('--v', n / 6); l.lastChild.textContent = fin ? nivel(n) : ''; l.classList.toggle('mal', n > 3); });
  }
  function cambia(nodos, enfoca) {
    cuerpo.textContent = ''; nodos.forEach(function (n) { cuerpo.append(n); });
    if (!quieto && cuerpo.animate && enfoca) cuerpo.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: 'ease' });
    if (!enfoca) return; cuerpo.focus({ preventScroll: true });
    var y = raiz.querySelector('.diag__caja').getBoundingClientRect().top; // en pantallas pequeñas, que la pregunta nueva no quede por encima
    if (y < 0) { y += w.scrollY - 84; if (w.__lenis) w.__lenis.scrollTo(y, { duration: .8 }); else w.scrollTo({ top: y, behavior: quieto ? 'auto' : 'smooth' }); }
  }

  function pregunta(i, enfoca) {
    var p = P[i], ops = el('div', 'diag__ops'), n = [el('span', 'diag__gran', i + 1), el(HN, '', p.p), ops], a = boton('diag__atras', 'Anterior', function () { pregunta(i - 1, true); }); n[0].setAttribute('aria-hidden', 'true');
    p.o.forEach(function (t, v) {
      var b = boton('', '', function () {
        [].forEach.call(ops.children, function (x) { x.disabled = true; x.removeAttribute('aria-pressed'); }); b.setAttribute('aria-pressed', 'true'); resp[i] = v; marco(i);
        setTimeout(function () { if (cuantas() < P.length) pregunta(i + 1, true); else resultado(); }, quieto ? 0 : 380);
      }), l = el('i', '', 'ABCD'[v]); l.setAttribute('aria-hidden', 'true'); b.append(l, el('span', '', t)); if (resp[i] === v) b.setAttribute('aria-pressed', 'true'); ops.append(b);
    });
    a.disabled = !i; n.push(a); marco(i); cambia(n, enfoca);
  }

  function resultado() {
    var s = puntos(), max = Math.max.apply(null, ID.map(function (k) { return s[k]; })), top = ID.filter(function (k) { return s[k] === max; }), n = [], h, txt;
    if (max < 2) { h = T.sin; txt = 'En estas ocho situaciones tu empresa va ordenada. Si aun así hay algo que te quita el sueño, este cuestionario no lo ha recogido.'; top = []; }
    else if (top.length > 2) { h = T.varios; txt = 'Cuando todo pasa a la vez suele haber una cosa de la que cuelgan las demás. Encontrarla es la primera fase de nuestro método.'; top = []; }
    else { h = top.map(function (k) { return H[k].nombre; }).join('. Y además: ').replace(/: (.)/, function (m, x) { return ': ' + x.toLowerCase(); }); txt = H[top[0]].lee; }
    n.push(el(HN, 'diag__res', h), el('p', 'diag__lee', txt));
    top.forEach(function (k) { var p = el('p', 'diag__mira'); p.append(el('strong', '', top.length > 1 ? H[k].corto + '. ' : 'Por dónde empezar. '), H[k].mira + ' '); var a = el('a', '', 'Leer: ' + H[k].titulo); a.href = R + 'blog/' + H[k].guia + '/'; p.append(a); n.push(p); });
    var pie = el('div', 'diag__pie'), b = el('a', 'boton'), nota = 'Resultado del autodiagnóstico: ' + ID.map(function (k) { return H[k].corto + ' ' + s[k] + '/6'; }).join(', ') + '.\n'; b.href = R + '#reserva'; b.append(el('span', '', 'Reservar con este resultado'));
    b.addEventListener('click', function (e) {
      var m = d.querySelector('#reserva textarea[name=mensaje]');
      if (m) { m.value = nota + m.value.replace(/^Resultado del autodiagnóstico: .*\n/, ''); if (!R) { e.preventDefault(); var z = d.getElementById('reserva'); if (w.__lenis) w.__lenis.scrollTo(z, { duration: 1.3 }); else z.scrollIntoView({ behavior: quieto ? 'auto' : 'smooth' }); } }
      else try { sessionStorage.setItem('nudo', nota); } catch (x) { /* sin almacenamiento, se reserva igual */ }
    });
    pie.append(b, boton('diag__atras', 'Empezar de nuevo', function () { resp = []; pregunta(0, true); })); n.push(pie, el('p', 'diag__nota', 'Es una lectura de ocho respuestas, no una auditoría.')); marco(P.length); cambia(n, true);
  }
  [].forEach.call(pasos, function (b, k) { b.addEventListener('click', function () { pregunta(k, true); }); });
  pregunta(0, false);
})();
